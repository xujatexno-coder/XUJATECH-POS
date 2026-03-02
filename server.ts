import express from "express";
import { createServer as createViteServer } from "vite";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { z } from "zod";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();
const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "default_secret";

app.use(express.json());

// --- Middleware ---

const authenticate = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Unauthorized" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

const isOwner = (req: any, res: any, next: any) => {
  if (req.user.role !== "OWNER") {
    return res.status(403).json({ error: "Forbidden: Owner only" });
  }
  next();
};

// --- Auth Routes ---

app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await prisma.user.findUnique({ where: { username } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET);
  res.json({ token, user: { id: user.id, username: user.username, role: user.role, name: user.name } });
});

app.post("/api/auth/register", authenticate, isOwner, async (req: any, res) => {
  const { username, password, name, role, branchId } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: { username, password: hashedPassword, name, role, branchId },
    });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: "Username already exists" });
  }
});

app.get("/api/auth/me", authenticate, async (req: any, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { branch: true },
  });
  res.json(user);
});

// --- Branch Routes ---

app.get("/api/branches", authenticate, isOwner, async (req: any, res) => {
  const branches = await prisma.branch.findMany({
    include: {
      _count: { select: { sales: true, products: true } },
    },
  });
  res.json(branches);
});

app.post("/api/branches", authenticate, isOwner, async (req: any, res) => {
  const { name, location } = req.body;
  const branch = await prisma.branch.create({ data: { name, location } });
  res.json(branch);
});

// --- Product Routes ---

app.get("/api/products", authenticate, async (req: any, res) => {
  const { branchId } = req.query;
  const where = branchId ? { branchId: branchId as string } : {};
  const products = await prisma.product.findMany({
    where,
    include: { branch: true },
  });
  res.json(products);
});

app.post("/api/products", authenticate, async (req: any, res) => {
  const data = req.body;
  const product = await prisma.product.create({ data });
  res.json(product);
});

app.put("/api/products/:id", authenticate, async (req: any, res) => {
  const { id } = req.params;
  const data = req.body;
  const product = await prisma.product.update({ where: { id }, data });
  res.json(product);
});

// --- Sale Routes ---

app.post("/api/sales", authenticate, async (req: any, res) => {
  const { items, isCredit, paidAmount, branchId, delivery } = req.body;

  const totalAmount = items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);

  const sale = await prisma.$transaction(async (tx) => {
    const newSale = await tx.sale.create({
      data: {
        totalAmount,
        isCredit,
        paidAmount,
        cashierId: req.user.id,
        branchId,
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
    });

    // Update stock
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stockQuantity: { decrement: item.quantity } },
      });
    }

    if (delivery) {
      await tx.delivery.create({
        data: {
          saleId: newSale.id,
          ...delivery,
          salespersonName: req.user.name,
        },
      });
    }

    if (isCredit) {
      await tx.debt.create({
        data: {
          type: "INDIVIDUAL",
          debtorName: delivery?.customerName || "Customer",
          phoneNumbers: delivery?.customerPhone || "",
          amountUZS: totalAmount - paidAmount,
          saleId: newSale.id,
          term: "30 days", // Default
        },
      });
    }

    return newSale;
  });

  res.json(sale);
});

app.get("/api/sales", authenticate, async (req: any, res) => {
  const { branchId } = req.query;
  const where = branchId ? { branchId: branchId as string } : {};
  const sales = await prisma.sale.findMany({
    where,
    include: { cashier: true, branch: true, items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(sales);
});

// --- Delivery Routes ---

app.get("/api/deliveries", authenticate, async (req: any, res) => {
  const deliveries = await prisma.delivery.findMany({
    include: { sale: { include: { branch: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(deliveries);
});

app.patch("/api/deliveries/:id", authenticate, async (req: any, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const delivery = await prisma.delivery.update({ where: { id }, data: { status } });
  res.json(delivery);
});

// --- Return Routes ---

app.post("/api/returns", authenticate, async (req: any, res) => {
  const { productId, quantity, totalSum, reason } = req.body;
  const ret = await prisma.$transaction(async (tx) => {
    const newReturn = await tx.return.create({
      data: { productId, quantity, totalSum, reason },
    });
    // Add back to stock
    await tx.product.update({
      where: { id: productId },
      data: { stockQuantity: { increment: quantity } },
    });
    return newReturn;
  });
  res.json(ret);
});

app.get("/api/returns", authenticate, async (req: any, res) => {
  const returns = await prisma.return.findMany({
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(returns);
});

// --- Debt Routes ---

app.get("/api/debts", authenticate, async (req: any, res) => {
  const debts = await prisma.debt.findMany({
    include: { payments: true, sale: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(debts);
});

app.post("/api/debts/:id/payments", authenticate, async (req: any, res) => {
  const { id } = req.params;
  const { amount } = req.body;
  const payment = await prisma.debtPayment.create({
    data: { debtId: id, amount },
  });
  res.json(payment);
});

// --- Statistics Routes ---

app.get("/api/stats", authenticate, isOwner, async (req: any, res) => {
  const totalSales = await prisma.sale.aggregate({ _sum: { totalAmount: true } });
  const creditSales = await prisma.sale.aggregate({
    where: { isCredit: true },
    _sum: { totalAmount: true, paidAmount: true },
  });
  const paidDebts = await prisma.debtPayment.aggregate({ _sum: { amount: true } });

  const cashiers = await prisma.user.findMany({
    where: { role: "SALESPERSON" },
    include: { _count: { select: { sales: true } } },
  });

  const branchStats = await prisma.branch.findMany({
    include: {
      _count: { select: { sales: true } },
      sales: { select: { totalAmount: true } },
    },
  });

  const formattedBranchStats = branchStats.map(b => ({
    id: b.id,
    name: b.name,
    totalSales: b.sales.reduce((sum, s) => sum + s.totalAmount, 0),
    saleCount: b._count.sales
  }));

  res.json({
    totalSum: totalSales._sum.totalAmount || 0,
    creditAmount: (creditSales._sum.totalAmount || 0) - (creditSales._sum.paidAmount || 0),
    paidDebts: paidDebts._sum.amount || 0,
    cashiers,
    branchStats: formattedBranchStats
  });
});

// --- Vite Integration & Seed ---

async function startServer() {
  // Seed initial owner if none exists
  const ownerCount = await prisma.user.count({ where: { role: "OWNER" } });
  if (ownerCount === 0) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await prisma.user.create({
      data: {
        username: "admin",
        password: hashedPassword,
        name: "Store Owner",
        role: "OWNER",
      },
    });
    console.log("Initial owner created: admin / admin123");
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
