import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion } from "motion/react";
import { Plus, Package, Search, Edit, Trash2, X, Barcode, MapPin } from "lucide-react";

const Products = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    model: "",
    category: "",
    costPrice: 0,
    sellingPrice: 0,
    stockQuantity: 0,
    lowStockAlertLevel: 5,
    sku: "",
    barcode: "",
    warehouseLocation: "",
    branchId: ""
  });

  useEffect(() => {
    Promise.all([api.products.list(), api.branches.list()])
      .then(([productsData, branchesData]) => {
        setProducts(productsData);
        setBranches(branchesData);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.products.create({
        ...formData,
        costPrice: Number(formData.costPrice),
        sellingPrice: Number(formData.sellingPrice),
        stockQuantity: Number(formData.stockQuantity),
        lowStockAlertLevel: Number(formData.lowStockAlertLevel)
      });
      setShowModal(false);
      api.products.list().then(setProducts);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const formatUZS = (amount: number) => {
    return new Intl.NumberFormat("uz-UZ", { style: "currency", currency: "UZS" }).format(amount);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="animate-pulse space-y-4">
    {[1,2,3,4].map(i => <div key={i} className="h-24 bg-neutral-200 rounded-2xl"></div>)}
  </div>;

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Product Management</h1>
          <p className="text-neutral-500 mt-1">Add and manage your electronics inventory.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all"
        >
          <Plus size={20} />
          <span>Add Product</span>
        </button>
      </header>

      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-neutral-50 flex items-center justify-between">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input
              type="text"
              placeholder="Search products by name, brand, or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-200 focus:border-indigo-500 outline-none"
            />
          </div>
          <div className="text-sm text-neutral-500">
            Showing <span className="font-bold text-neutral-900">{filteredProducts.length}</span> products
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-neutral-50 text-neutral-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Product Details</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Pricing (UZS)</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-neutral-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <Package size={24} />
                      </div>
                      <div>
                        <p className="font-bold text-neutral-900">{product.name}</p>
                        <p className="text-xs text-neutral-500 font-mono">{product.sku} • {product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-lg bg-neutral-100 text-neutral-600 text-xs font-bold uppercase tracking-wider">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-neutral-900">{formatUZS(product.sellingPrice)}</p>
                      <p className="text-xs text-neutral-400">Cost: {formatUZS(product.costPrice)}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "font-bold",
                        product.stockQuantity <= product.lowStockAlertLevel ? "text-red-600" : "text-neutral-900"
                      )}>
                        {product.stockQuantity}
                      </span>
                      <span className="text-xs text-neutral-400">in stock</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-sm text-neutral-600">
                      <MapPin size={14} className="text-neutral-400" />
                      <span>{product.branch?.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-neutral-400 hover:text-indigo-600 transition-colors"><Edit size={18} /></button>
                      <button className="p-2 text-neutral-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl p-8 overflow-y-auto max-h-[90vh]"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">Add New Product</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-bold text-neutral-400 uppercase tracking-wider text-xs">Basic Information</h3>
                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-2">Product Name</label>
                  <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">Brand</label>
                    <input type="text" required value={formData.brand} onChange={(e) => setFormData({ ...formData, brand: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">Model</label>
                    <input type="text" required value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-2">Category</label>
                  <select required value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500 bg-white">
                    <option value="">Select Category</option>
                    <option value="TVs">TVs</option>
                    <option value="Refrigerators">Refrigerators</option>
                    <option value="Smartphones">Smartphones</option>
                    <option value="Laptops">Laptops</option>
                    <option value="Washing Machines">Washing Machines</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">SKU</label>
                    <input type="text" required value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">Barcode</label>
                    <input type="text" value={formData.barcode} onChange={(e) => setFormData({ ...formData, barcode: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-neutral-400 uppercase tracking-wider text-xs">Pricing & Inventory</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">Cost Price (UZS)</label>
                    <input type="number" required value={formData.costPrice} onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">Selling Price (UZS)</label>
                    <input type="number" required value={formData.sellingPrice} onChange={(e) => setFormData({ ...formData, sellingPrice: Number(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">Initial Stock</label>
                    <input type="number" required value={formData.stockQuantity} onChange={(e) => setFormData({ ...formData, stockQuantity: Number(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">Low Stock Alert</label>
                    <input type="number" required value={formData.lowStockAlertLevel} onChange={(e) => setFormData({ ...formData, lowStockAlertLevel: Number(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-2">Branch</label>
                  <select required value={formData.branchId} onChange={(e) => setFormData({ ...formData, branchId: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500 bg-white">
                    <option value="">Select Branch</option>
                    {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-2">Warehouse Location</label>
                  <input type="text" value={formData.warehouseLocation} onChange={(e) => setFormData({ ...formData, warehouseLocation: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 outline-none focus:border-indigo-500" placeholder="Shelf A-12" />
                </div>
              </div>

              <div className="md:col-span-2 pt-6">
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-100 transition-all">
                  Save Product
                </button>
              </div>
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

export default Products;
