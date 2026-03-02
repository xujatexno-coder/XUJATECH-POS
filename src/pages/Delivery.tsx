import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion } from "motion/react";
import { Truck, MapPin, Phone, User, CheckCircle, Clock, Package, Search } from "lucide-react";

const Delivery = () => {
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    api.deliveries.list()
      .then(setDeliveries)
      .finally(() => setLoading(false));
  }, []);

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await api.deliveries.updateStatus(id, status);
      api.deliveries.list().then(setDeliveries);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredDeliveries = deliveries.filter(d => 
    d.customerPhone.includes(searchTerm) || 
    d.region.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="animate-pulse space-y-4">
    {[1,2,3].map(i => <div key={i} className="h-40 bg-neutral-200 rounded-3xl"></div>)}
  </div>;

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Delivery Management</h1>
          <p className="text-neutral-500 mt-1">Track and update customer delivery requests.</p>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
          <input
            type="text"
            placeholder="Search by phone or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {filteredDeliveries.map((delivery, i) => (
          <motion.div
            key={delivery.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-neutral-50 flex items-center justify-between bg-neutral-50/50">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-3 h-3 rounded-full",
                  delivery.status === "PENDING" ? "bg-amber-500" : 
                  delivery.status === "SHIPPED" ? "bg-blue-500" : "bg-emerald-500"
                )} />
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">{delivery.status}</span>
              </div>
              <span className="text-xs text-neutral-400 font-medium">
                Ordered: {new Date(delivery.createdAt).toLocaleDateString()}
              </span>
            </div>

            <div className="p-8 flex-1 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Customer Info</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-neutral-700">
                      <Phone size={14} className="text-neutral-400" />
                      <span className="font-bold">{delivery.customerPhone}</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-neutral-600">
                      <MapPin size={14} className="text-neutral-400 mt-0.5" />
                      <span>{delivery.region}, {delivery.address}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Order Info</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-neutral-700">
                      <Package size={14} className="text-neutral-400" />
                      <span>Sale #{delivery.saleId.slice(-6)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <User size={14} className="text-neutral-400" />
                      <span>By: {delivery.salespersonName}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-neutral-50 flex items-center gap-3">
                {delivery.status === "PENDING" && (
                  <button 
                    onClick={() => handleStatusUpdate(delivery.id, "SHIPPED")}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <Truck size={18} />
                    <span>Mark as Shipped</span>
                  </button>
                )}
                {delivery.status === "SHIPPED" && (
                  <button 
                    onClick={() => handleStatusUpdate(delivery.id, "DELIVERED")}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={18} />
                    <span>Mark as Delivered</span>
                  </button>
                )}
                {delivery.status === "DELIVERED" && (
                  <div className="flex-1 bg-emerald-50 text-emerald-600 font-bold py-3 rounded-xl text-center flex items-center justify-center gap-2">
                    <CheckCircle size={18} />
                    <span>Delivery Completed</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {filteredDeliveries.length === 0 && (
          <div className="lg:col-span-2 p-20 text-center bg-white rounded-3xl border border-dashed border-neutral-200">
            <Truck size={48} className="mx-auto text-neutral-200 mb-4" />
            <p className="text-neutral-400 italic">No delivery requests found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export default Delivery;
