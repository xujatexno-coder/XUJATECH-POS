import React, { useState, useEffect } from "react";
import { api } from "./api";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Cashiers from "./pages/Cashiers";
import Branches from "./pages/Branches";
import Warehouse from "./pages/Warehouse";
import Products from "./pages/Products";
import Delivery from "./pages/Delivery";
import Returns from "./pages/Returns";
import DebtBook from "./pages/DebtBook";
import Sales from "./pages/Sales";
import Login from "./pages/Login";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("statistics");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      api.auth.me()
        .then(setUser)
        .catch(() => {
          localStorage.removeItem("token");
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogin = (data: any) => {
    localStorage.setItem("token", data.token);
    setUser(data.user);
    if (data.user.role === "SALESPERSON") {
      setActiveTab("warehouse");
    } else {
      setActiveTab("statistics");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-neutral-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout 
      user={user} 
      onLogout={handleLogout} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
    >
      {activeTab === "statistics" && <Dashboard />}
      {activeTab === "sales" && <Sales />}
      {activeTab === "cashiers" && <Cashiers />}
      {activeTab === "branches" && <Branches />}
      {activeTab === "warehouse" && <Warehouse />}
      {activeTab === "products" && <Products />}
      {activeTab === "delivery" && <Delivery />}
      {activeTab === "returns" && <Returns />}
      {activeTab === "debts" && <DebtBook />}
    </Layout>
  );
}
