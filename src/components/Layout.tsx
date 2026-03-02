import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Users, 
  MapPin, 
  Warehouse, 
  Package, 
  Truck, 
  RotateCcw, 
  BookOpen, 
  LogOut,
  Menu,
  X,
  ShoppingCart
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
  user: any;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, activeTab, setActiveTab }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems = [
    { id: "statistics", label: "Statistics", icon: LayoutDashboard, roles: ["OWNER"] },
    { id: "sales", label: "New Sale", icon: ShoppingCart, roles: ["OWNER", "SALESPERSON"] },
    { id: "cashiers", label: "Cashiers", icon: Users, roles: ["OWNER"] },
    { id: "branches", label: "Branches", icon: MapPin, roles: ["OWNER"] },
    { id: "warehouse", label: "Warehouse", icon: Warehouse, roles: ["OWNER", "SALESPERSON"] },
    { id: "products", label: "Products", icon: Package, roles: ["OWNER", "SALESPERSON"] },
    { id: "delivery", label: "Delivery", icon: Truck, roles: ["OWNER", "SALESPERSON"] },
    { id: "returns", label: "Returns", icon: RotateCcw, roles: ["OWNER", "SALESPERSON"] },
    { id: "debts", label: "Debt Book", icon: BookOpen, roles: ["OWNER", "SALESPERSON"] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <div className="flex h-screen bg-neutral-50 text-neutral-900 font-sans">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-r border-neutral-200 flex flex-col h-full overflow-hidden"
      >
        <div className="p-6 flex items-center justify-between border-b border-neutral-100">
          {isSidebarOpen && (
            <span className="text-xl font-bold tracking-tight text-indigo-600">ElectroStore Pro</span>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {filteredMenu.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200",
                activeTab === item.id 
                  ? "bg-indigo-50 text-indigo-600 shadow-sm" 
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              )}
            >
              <item.icon size={22} className={activeTab === item.id ? "text-indigo-600" : ""} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-neutral-100">
          <div className={cn("flex items-center gap-3 p-3 rounded-xl", isSidebarOpen ? "bg-neutral-50" : "")}>
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
              {user.name[0]}
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user.name}</p>
                <p className="text-xs text-neutral-500 truncate uppercase tracking-wider font-bold">{user.role}</p>
              </div>
            )}
            {isSidebarOpen && (
              <button 
                onClick={onLogout}
                className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
