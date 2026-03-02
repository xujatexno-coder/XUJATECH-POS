import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion } from "motion/react";
import { Plus, UserPlus, Mail, Phone, Shield, Trash2, Edit } from "lucide-react";

const Cashiers = () => {
  const [cashiers, setCashiers] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    name: "",
    role: "SALESPERSON",
    branchId: ""
  });

  useEffect(() => {
    Promise.all([api.stats.get(), api.branches.list()])
      .then(([statsData, branchesData]) => {
        setCashiers(statsData.cashiers);
        setBranches(branchesData);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.auth.register(formData);
      setShowModal(false);
      setFormData({ username: "", password: "", name: "", role: "SALESPERSON", branchId: "" });
      // Refresh
      const stats = await api.stats.get();
      setCashiers(stats.cashiers);
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="animate-pulse space-y-4">
    {[1,2,3].map(i => <div key={i} className="h-20 bg-neutral-200 rounded-2xl"></div>)}
  </div>;

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Cashier Management</h1>
          <p className="text-neutral-500 mt-1">Manage your sales staff and their permissions.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all"
        >
          <UserPlus size={20} />
          <span>Add Cashier</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cashiers.map((cashier, i) => (
          <motion.div
            key={cashier.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xl">
                {cashier.name[0]}
              </div>
              <div>
                <h3 className="font-bold text-lg text-neutral-900">{cashier.name}</h3>
                <div className="flex items-center gap-1 text-xs text-neutral-400 font-bold uppercase tracking-wider">
                  <Shield size={12} />
                  <span>{cashier.role}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-sm text-neutral-500">
                <Mail size={16} />
                <span>{cashier.username}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-neutral-500">
                <Phone size={16} />
                <span>{cashier.phone || "No phone provided"}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-neutral-50">
              <div className="text-sm">
                <span className="text-neutral-400">Total Sales: </span>
                <span className="font-bold text-indigo-600">{cashier._count.sales}</span>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2 text-neutral-400 hover:text-indigo-600 transition-colors"><Edit size={18} /></button>
                <button className="p-2 text-neutral-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">Add New Cashier</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Username</label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none"
                  placeholder="johndoe"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Password</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Assign to Branch</label>
                <select
                  required
                  value={formData.branchId}
                  onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none bg-white"
                >
                  <option value="">Select a branch</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-100 transition-all mt-4"
              >
                Create Account
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const X = ({ size, className }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

export default Cashiers;
