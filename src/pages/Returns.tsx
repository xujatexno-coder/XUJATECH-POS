import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion } from "motion/react";
import { RotateCcw, Package, Search, AlertCircle, CheckCircle2, Clock, Plus, X } from "lucide-react";

const Returns = () => {
  const [returns, setReturns] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    productId: "",
    quantity: 1,
    totalSum: 0,
    reason: ""
  });

  useEffect(() => {
    Promise.all([api.returns.list(), api.products.list()])
      .then(([returnsData, productsData]) => {
        setReturns(returnsData);
        setProducts(productsData);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.returns.create({
        ...formData,
        quantity: Number(formData.quantity),
        totalSum: Number(formData.totalSum)
      });
      setShowModal(false);
      api.returns.list().then(setReturns);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const formatUZS = (amount: number) => {
    return new Intl.NumberFormat("uz-UZ", { style: "currency", currency: "UZS" }).format(amount);
  };

  if (loading) return <div className="animate-pulse space-y-4">
    {[1,2,3].map(i => <div key={i} className="h-24 bg-neutral-200 rounded-2xl"></div>)}
  </div>;

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Returns Management</h1>
          <p className="text-neutral-500 mt-1">Process and track product returns and refunds.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all"
        >
          <RotateCcw size={20} />
          <span>New Return</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm">
          <p className="text-sm font-semibold text-neutral-500 mb-2">Total Returned</p>
          <p className="text-2xl font-bold text-neutral-900">{returns.length} Orders</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm">
          <p className="text-sm font-semibold text-neutral-500 mb-2">Total Refund Value</p>
          <p className="text-2xl font-bold text-indigo-600">{formatUZS(returns.reduce((sum, r) => sum + r.totalSum, 0))}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm">
          <p className="text-sm font-semibold text-neutral-500 mb-2">Pending Approval</p>
          <p className="text-2xl font-bold text-amber-600">{returns.filter(r => r.status === "PENDING").length} Items</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-neutral-50 text-neutral-500 text-xs font-bold uppercase tracking-wider">
              <th className="px-6 py-4">Product</th>
              <th className="px-6 py-4">Quantity</th>
              <th className="px-6 py-4">Refund Amount</th>
              <th className="px-6 py-4">Reason</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-50">
            {returns.map((ret) => (
              <tr key={ret.id} className="hover:bg-neutral-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-500">
                      <Package size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-neutral-900">{ret.product?.name}</p>
                      <p className="text-xs text-neutral-500">{ret.product?.brand}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-bold text-neutral-900">{ret.quantity}</td>
                <td className="px-6 py-4 text-sm font-bold text-red-600">{formatUZS(ret.totalSum)}</td>
                <td className="px-6 py-4 text-sm text-neutral-600 italic">"{ret.reason}"</td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold",
                    ret.status === "PENDING" ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"
                  )}>
                    {ret.status === "PENDING" ? <Clock size={12} /> : <CheckCircle2 size={12} />}
                    {ret.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-xs text-neutral-400">
                  {new Date(ret.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {returns.length === 0 && (
          <div className="p-12 text-center text-neutral-400 italic">
            No returns recorded yet.
          </div>
        )}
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
              <h2 className="text-2xl font-bold">Process Return</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Select Product</label>
                <select
                  required
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="">Choose a product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-2">Quantity</label>
                  <input type="number" required min="1" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-2">Refund Sum (UZS)</label>
                  <input type="number" required value={formData.totalSum} onChange={(e) => setFormData({ ...formData, totalSum: Number(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Reason for Return</label>
                <textarea
                  required
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500 resize-none"
                  placeholder="e.g. Damaged during delivery, wrong model..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-100 transition-all mt-4"
              >
                Approve Return
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export default Returns;
