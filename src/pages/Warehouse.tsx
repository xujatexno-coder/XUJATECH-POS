import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion } from "motion/react";
import { 
  Warehouse as WarehouseIcon, 
  AlertTriangle, 
  Package, 
  DollarSign, 
  Search,
  ArrowRight
} from "lucide-react";

const Warehouse = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    api.products.list()
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const formatUZS = (amount: number) => {
    return new Intl.NumberFormat("uz-UZ", { style: "currency", currency: "UZS" }).format(amount);
  };

  const totalValue = products.reduce((sum, p) => sum + (p.costPrice * p.stockQuantity), 0);
  const lowStockItems = products.filter(p => p.stockQuantity <= p.lowStockAlertLevel);
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1,2,3].map(i => <div key={i} className="h-32 bg-neutral-200 rounded-3xl"></div>)}
    </div>
    <div className="h-96 bg-neutral-200 rounded-3xl"></div>
  </div>;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Warehouse Inventory</h1>
        <p className="text-neutral-500 mt-1">Monitor stock levels and warehouse valuation.</p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
              <Package size={24} />
            </div>
            <p className="text-sm font-semibold text-neutral-500">Total Items</p>
          </div>
          <p className="text-2xl font-bold text-neutral-900">{products.reduce((sum, p) => sum + p.stockQuantity, 0)} Units</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <DollarSign size={24} />
            </div>
            <p className="text-sm font-semibold text-neutral-500">Inventory Value (Cost)</p>
          </div>
          <p className="text-2xl font-bold text-neutral-900">{formatUZS(totalValue)}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-2xl">
              <AlertTriangle size={24} />
            </div>
            <p className="text-sm font-semibold text-neutral-500">Low Stock Alerts</p>
          </div>
          <p className="text-2xl font-bold text-neutral-900">{lowStockItems.length} Products</p>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-neutral-50 flex items-center justify-between">
          <h3 className="text-lg font-bold">Inventory List</h3>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input
              type="text"
              placeholder="Search inventory..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-neutral-50 text-neutral-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Branch</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Value (Cost)</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-500">
                        <Package size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-neutral-900">{product.name}</p>
                        <p className="text-xs text-neutral-500">{product.brand} • {product.model}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-mono text-neutral-500">{product.sku}</td>
                  <td className="px-6 py-4 text-sm text-neutral-700">{product.branch?.name}</td>
                  <td className="px-6 py-4 text-sm font-bold text-neutral-900">{product.stockQuantity}</td>
                  <td className="px-6 py-4 text-sm font-medium text-neutral-900">{formatUZS(product.costPrice * product.stockQuantity)}</td>
                  <td className="px-6 py-4">
                    {product.stockQuantity <= product.lowStockAlertLevel ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-bold">
                        <AlertTriangle size={12} />
                        Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-bold">
                        In Stock
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredProducts.length === 0 && (
            <div className="p-12 text-center text-neutral-400 italic">
              No products found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Warehouse;
