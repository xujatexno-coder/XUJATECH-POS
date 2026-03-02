import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion } from "motion/react";
import { 
  BookOpen, 
  Search, 
  DollarSign, 
  Calendar, 
  User, 
  Phone, 
  History, 
  Plus, 
  X,
  CreditCard,
  ArrowRight
} from "lucide-react";

const DebtBook = () => {
  const [debts, setDebts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState(0);

  const EXCHANGE_RATE = 12800; // 1 USD = 12800 UZS

  useEffect(() => {
    api.debts.list()
      .then(setDebts)
      .finally(() => setLoading(false));
  }, []);

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showPaymentModal) return;
    try {
      await api.debts.addPayment(showPaymentModal, paymentAmount);
      setShowPaymentModal(null);
      setPaymentAmount(0);
      api.debts.list().then(setDebts);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const formatUZS = (amount: number) => {
    return new Intl.NumberFormat("uz-UZ", { style: "currency", currency: "UZS" }).format(amount);
  };

  const formatUSD = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
  };

  const filteredDebts = debts.filter(d => 
    d.debtorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.phoneNumbers.includes(searchTerm)
  );

  if (loading) return <div className="animate-pulse space-y-4">
    {[1,2,3].map(i => <div key={i} className="h-32 bg-neutral-200 rounded-2xl"></div>)}
  </div>;

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Debt Book (Credit)</h1>
          <p className="text-neutral-500 mt-1">Manage customer and supplier credits and payment history.</p>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
          <input
            type="text"
            placeholder="Search by name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {filteredDebts.map((debt, i) => {
          const totalPaid = debt.payments.reduce((sum: number, p: any) => sum + p.amount, 0);
          const remaining = debt.amountUZS - totalPaid;
          const isFullyPaid = remaining <= 0;

          return (
            <motion.div
              key={debt.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden"
            >
              <div className="p-8 flex flex-col md:flex-row gap-8">
                <div className="flex-1 space-y-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <User size={28} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-neutral-900">{debt.debtorName}</h3>
                        <div className="flex items-center gap-2 text-sm text-neutral-400 font-medium">
                          <span className="px-2 py-0.5 rounded-lg bg-neutral-100 text-neutral-500 text-[10px] font-bold uppercase tracking-wider">
                            {debt.type}
                          </span>
                          <span>•</span>
                          <Phone size={12} />
                          <span>{debt.phoneNumbers}</span>
                        </div>
                      </div>
                    </div>
                    {isFullyPaid && (
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold uppercase tracking-wider">
                        Fully Paid
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div>
                      <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">Total Debt</p>
                      <p className="text-lg font-bold text-neutral-900">{formatUZS(debt.amountUZS)}</p>
                      <p className="text-xs text-neutral-400">{formatUSD(debt.amountUZS / EXCHANGE_RATE)}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">Paid So Far</p>
                      <p className="text-lg font-bold text-emerald-600">{formatUZS(totalPaid)}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">Remaining</p>
                      <p className="text-lg font-bold text-red-600">{formatUZS(remaining)}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">Term</p>
                      <div className="flex items-center gap-1 text-neutral-700">
                        <Calendar size={14} className="text-neutral-400" />
                        <span className="font-bold">{debt.term}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="md:w-72 border-t md:border-t-0 md:border-l border-neutral-50 pt-6 md:pt-0 md:pl-8 flex flex-col justify-center gap-4">
                  {!isFullyPaid && (
                    <button 
                      onClick={() => setShowPaymentModal(debt.id)}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                    >
                      <CreditCard size={20} />
                      <span>Add Payment</span>
                    </button>
                  )}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                      <History size={14} />
                      Recent Payments
                    </h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                      {debt.payments.map((p: any) => (
                        <div key={p.id} className="flex items-center justify-between text-xs p-2 bg-neutral-50 rounded-lg">
                          <span className="font-bold text-emerald-600">+{formatUZS(p.amount)}</span>
                          <span className="text-neutral-400">{new Date(p.date).toLocaleDateString()}</span>
                        </div>
                      ))}
                      {debt.payments.length === 0 && (
                        <p className="text-xs text-neutral-400 italic">No payments yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">Record Payment</h2>
              <button onClick={() => setShowPaymentModal(null)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleAddPayment} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Payment Amount (UZS)</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
                  <input
                    type="number"
                    required
                    autoFocus
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    className="w-full pl-12 pr-4 py-4 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none text-xl font-bold"
                    placeholder="0.00"
                  />
                </div>
                <p className="mt-2 text-xs text-neutral-400">
                  Equivalent to approx. {formatUSD(paymentAmount / EXCHANGE_RATE)}
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-100 transition-all mt-4"
              >
                Confirm Payment
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default DebtBook;
