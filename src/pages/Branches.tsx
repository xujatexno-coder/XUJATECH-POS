import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion } from "motion/react";
import { Plus, MapPin, Store, TrendingUp, Package, Trash2, Edit, X } from "lucide-react";

const Branches = () => {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    location: ""
  });

  useEffect(() => {
    api.branches.list()
      .then(setBranches)
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.branches.create(formData);
      setShowModal(false);
      setFormData({ name: "", location: "" });
      api.branches.list().then(setBranches);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const formatUZS = (amount: number) => {
    return new Intl.NumberFormat("uz-UZ", { style: "currency", currency: "UZS" }).format(amount);
  };

  if (loading) return <div className="animate-pulse space-y-4">
    {[1,2].map(i => <div key={i} className="h-40 bg-neutral-200 rounded-3xl"></div>)}
  </div>;

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Branch Management</h1>
          <p className="text-neutral-500 mt-1">View and manage your store locations and their performance.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all"
        >
          <Plus size={20} />
          <span>Add Branch</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {branches.map((branch, i) => (
          <motion.div
            key={branch.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden group"
          >
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Store size={28} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-neutral-900">{branch.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-neutral-400">
                      <MapPin size={14} />
                      <span>{branch.location}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-2 text-neutral-400 hover:text-indigo-600 transition-colors"><Edit size={18} /></button>
                  <button className="p-2 text-neutral-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-neutral-50 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 text-neutral-500 text-xs font-bold uppercase tracking-wider mb-1">
                    <TrendingUp size={14} />
                    <span>Total Sales</span>
                  </div>
                  <p className="text-lg font-bold text-neutral-900">
                    {formatUZS(branch.sales?.reduce((sum: number, s: any) => sum + s.totalAmount, 0) || 0)}
                  </p>
                </div>
                <div className="bg-neutral-50 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 text-neutral-500 text-xs font-bold uppercase tracking-wider mb-1">
                    <Package size={14} />
                    <span>Inventory</span>
                  </div>
                  <p className="text-lg font-bold text-neutral-900">{branch._count.products} Products</p>
                </div>
              </div>
            </div>
            
            <div className="bg-neutral-50 px-8 py-4 border-t border-neutral-100 flex items-center justify-between">
              <span className="text-sm text-neutral-500 font-medium">{branch._count.users} Staff Members</span>
              <button className="text-sm font-bold text-indigo-600 hover:underline">View Details</button>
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
              <h2 className="text-2xl font-bold">Add New Branch</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Branch Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none"
                  placeholder="Main Showroom"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Location / Address</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none"
                  placeholder="Tashkent, Uzbekistan"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-100 transition-all mt-4"
              >
                Create Branch
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Branches;
