import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShoppingCart, 
  Search, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  Truck, 
  User, 
  Phone, 
  MapPin,
  CheckCircle2,
  X
} from "lucide-react";

const Sales = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutData, setCheckoutData] = useState({
    isCredit: false,
    paidAmount: 0,
    branchId: "",
    delivery: {
      region: "",
      customerPhone: "",
      address: "",
      customerName: "",
      salespersonPhone: ""
    }
  });
  const [isDelivering, setIsDelivering] = useState(false);

  useEffect(() => {
    Promise.all([api.products.list(), api.branches.list()])
      .then(([productsData, branchesData]) => {
        setProducts(productsData);
        setBranches(branchesData);
        if (branchesData.length > 0) {
          setCheckoutData(prev => ({ ...prev, branchId: branchesData[0].id }));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stockQuantity) return;
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, Math.min(item.quantity + delta, item.stockQuantity));
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.sellingPrice * item.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.sales.create({
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.sellingPrice
        })),
        isCredit: checkoutData.isCredit,
        paidAmount: Number(checkoutData.paidAmount),
        branchId: checkoutData.branchId,
        delivery: isDelivering ? checkoutData.delivery : null
      });
      alert("Sale completed successfully!");
      setCart([]);
      setShowCheckout(false);
      api.products.list().then(setProducts);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const formatUZS = (amount: number) => {
    return new Intl.NumberFormat("uz-UZ", { style: "currency", currency: "UZS" }).format(amount);
  };

  const filteredProducts = products.filter(p => 
    (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.brand.toLowerCase().includes(searchTerm.toLowerCase())) &&
    p.stockQuantity > 0
  );

  if (loading) return <div className="animate-pulse h-96 bg-neutral-200 rounded-3xl"></div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-12rem)]">
      {/* Product Selection */}
      <div className="lg:col-span-2 flex flex-col gap-6 overflow-hidden">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
          <input
            type="text"
            placeholder="Search products to sell..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-2xl border border-neutral-200 focus:border-indigo-500 outline-none shadow-sm"
          />
        </div>

        <div className="flex-1 overflow-y-auto pr-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProducts.map((product) => (
            <motion.div
              layout
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm hover:shadow-md cursor-pointer transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <ShoppingCart size={24} />
                </div>
                <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">{product.category}</span>
              </div>
              <h3 className="font-bold text-neutral-900 group-hover:text-indigo-600 transition-colors">{product.name}</h3>
              <p className="text-xs text-neutral-500 mb-4">{product.brand} • {product.model}</p>
              <div className="flex items-center justify-between">
                <p className="text-lg font-bold text-neutral-900">{formatUZS(product.sellingPrice)}</p>
                <p className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">{product.stockQuantity} in stock</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Cart & Checkout */}
      <div className="bg-white rounded-3xl border border-neutral-100 shadow-lg flex flex-col overflow-hidden">
        <div className="p-6 border-b border-neutral-50 flex items-center justify-between">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart size={24} className="text-indigo-600" />
            Current Sale
          </h3>
          <span className="bg-neutral-100 text-neutral-600 px-3 py-1 rounded-full text-xs font-bold">
            {cart.reduce((sum, item) => sum + item.quantity, 0)} items
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-100">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{item.name}</p>
                <p className="text-xs text-neutral-500">{formatUZS(item.sellingPrice)}</p>
              </div>
              <div className="flex items-center gap-3 bg-white rounded-xl border border-neutral-100 p-1">
                <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-neutral-50 rounded-lg"><Minus size={14} /></button>
                <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-neutral-50 rounded-lg"><Plus size={14} /></button>
              </div>
              <button onClick={() => removeFromCart(item.id)} className="text-neutral-400 hover:text-red-500 transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-neutral-400 italic text-center p-8">
              <ShoppingCart size={48} className="mb-4 opacity-20" />
              <p>Your cart is empty.<br/>Select products to start a sale.</p>
            </div>
          )}
        </div>

        <div className="p-6 bg-neutral-50 border-t border-neutral-100 space-y-4">
          <div className="flex items-center justify-between text-neutral-500">
            <span>Subtotal</span>
            <span>{formatUZS(totalAmount)}</span>
          </div>
          <div className="flex items-center justify-between text-xl font-bold text-neutral-900">
            <span>Total</span>
            <span>{formatUZS(totalAmount)}</span>
          </div>
          <button
            disabled={cart.length === 0}
            onClick={() => setShowCheckout(true)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      <AnimatePresence>
        {showCheckout && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl p-8 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold">Checkout Details</h2>
                <button onClick={() => setShowCheckout(false)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleCheckout} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Payment Options</h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 p-4 rounded-2xl border border-neutral-200">
                        <input
                          type="checkbox"
                          id="isCredit"
                          checked={checkoutData.isCredit}
                          onChange={(e) => setCheckoutData({ ...checkoutData, isCredit: e.target.checked })}
                          className="w-5 h-5 rounded border-neutral-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label htmlFor="isCredit" className="flex-1 font-bold text-neutral-700 cursor-pointer">Sell on Credit</label>
                        <CreditCard size={20} className="text-neutral-400" />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-neutral-700 mb-2">Initial Payment (UZS)</label>
                        <input
                          type="number"
                          value={checkoutData.paidAmount}
                          onChange={(e) => setCheckoutData({ ...checkoutData, paidAmount: Number(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-neutral-700 mb-2">Branch</label>
                        <select
                          required
                          value={checkoutData.branchId}
                          onChange={(e) => setCheckoutData({ ...checkoutData, branchId: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500 bg-white"
                        >
                          {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Delivery Info</h3>
                      <button 
                        type="button"
                        onClick={() => setIsDelivering(!isDelivering)}
                        className={cn(
                          "text-xs font-bold px-3 py-1 rounded-full transition-all",
                          isDelivering ? "bg-indigo-600 text-white" : "bg-neutral-100 text-neutral-500"
                        )}
                      >
                        {isDelivering ? "Enabled" : "Disabled"}
                      </button>
                    </div>
                    
                    <div className={cn("space-y-4 transition-all", !isDelivering && "opacity-50 pointer-events-none")}>
                      <input
                        type="text"
                        placeholder="Customer Name"
                        required={isDelivering}
                        value={checkoutData.delivery.customerName}
                        onChange={(e) => setCheckoutData({ ...checkoutData, delivery: { ...checkoutData.delivery, customerName: e.target.value } })}
                        className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        placeholder="Customer Phone"
                        required={isDelivering}
                        value={checkoutData.delivery.customerPhone}
                        onChange={(e) => setCheckoutData({ ...checkoutData, delivery: { ...checkoutData.delivery, customerPhone: e.target.value } })}
                        className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        placeholder="Region"
                        required={isDelivering}
                        value={checkoutData.delivery.region}
                        onChange={(e) => setCheckoutData({ ...checkoutData, delivery: { ...checkoutData.delivery, region: e.target.value } })}
                        className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500"
                      />
                      <textarea
                        placeholder="Full Delivery Address"
                        required={isDelivering}
                        rows={2}
                        value={checkoutData.delivery.address}
                        onChange={(e) => setCheckoutData({ ...checkoutData, delivery: { ...checkoutData.delivery, address: e.target.value } })}
                        className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500 resize-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-neutral-100 flex items-center justify-between">
                  <div className="text-right flex-1 pr-8">
                    <p className="text-sm text-neutral-500">Total to Pay</p>
                    <p className="text-3xl font-bold text-neutral-900">{formatUZS(totalAmount)}</p>
                  </div>
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-12 py-5 rounded-2xl shadow-xl shadow-indigo-100 transition-all flex items-center gap-3"
                  >
                    <CheckCircle2 size={24} />
                    <span>Complete Sale</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ArrowRight = ({ size }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export default Sales;
