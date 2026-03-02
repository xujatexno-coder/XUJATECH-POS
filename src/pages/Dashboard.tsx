import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion } from "motion/react";
import { 
  TrendingUp, 
  CreditCard, 
  CheckCircle2, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight,
  DollarSign
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from "recharts";

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.stats.get()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[1,2,3,4].map(i => <div key={i} className="h-32 bg-neutral-200 rounded-3xl"></div>)}
    </div>
    <div className="h-96 bg-neutral-200 rounded-3xl"></div>
  </div>;

  const formatUZS = (amount: number) => {
    return new Intl.NumberFormat("uz-UZ", { style: "currency", currency: "UZS" }).format(amount);
  };

  const statCards = [
    { 
      label: "Total Sales Sum", 
      value: formatUZS(stats.totalSum), 
      icon: TrendingUp, 
      color: "bg-emerald-50 text-emerald-600",
      trend: "+12.5%",
      trendUp: true
    },
    { 
      label: "Amount on Credit", 
      value: formatUZS(stats.creditAmount), 
      icon: CreditCard, 
      color: "bg-amber-50 text-amber-600",
      trend: "-2.4%",
      trendUp: false
    },
    { 
      label: "Paid Debts", 
      value: formatUZS(stats.paidDebts), 
      icon: CheckCircle2, 
      color: "bg-blue-50 text-blue-600",
      trend: "+8.1%",
      trendUp: true
    },
    { 
      label: "Active Cashiers", 
      value: stats.cashiers.length, 
      icon: Users, 
      color: "bg-indigo-50 text-indigo-600",
      trend: "Stable",
      trendUp: true
    },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Dashboard Overview</h1>
        <p className="text-neutral-500 mt-1">Real-time statistics for your electronics store network.</p>
      </header>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={cn("p-3 rounded-2xl", card.color)}>
                <card.icon size={24} />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg",
                card.trendUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
              )}>
                {card.trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {card.trend}
              </div>
            </div>
            <p className="text-sm font-medium text-neutral-500">{card.label}</p>
            <p className="text-2xl font-bold text-neutral-900 mt-1">{card.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Branch Performance Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl border border-neutral-100 shadow-sm"
        >
          <h3 className="text-lg font-bold mb-6">Branch Performance (Total Sales)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.branchStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="totalSales" radius={[8, 8, 0, 0]} barSize={40}>
                  {stats.branchStats.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#4f46e5' : '#818cf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Cashier Activity */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl border border-neutral-100 shadow-sm"
        >
          <h3 className="text-lg font-bold mb-6">Cashier Activity</h3>
          <div className="space-y-6">
            {stats.cashiers.map((cashier: any) => (
              <div key={cashier.id} className="flex items-center justify-between p-4 rounded-2xl bg-neutral-50 border border-neutral-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                    {cashier.name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-neutral-900">{cashier.name}</p>
                    <p className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Salesperson</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-indigo-600">{cashier._count.sales}</p>
                  <p className="text-xs text-neutral-400">Total Sales</p>
                </div>
              </div>
            ))}
            {stats.cashiers.length === 0 && (
              <div className="text-center py-10 text-neutral-400 italic">
                No cashiers added yet.
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Helper function for class names
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export default Dashboard;
