import { useState, useEffect, FormEvent } from "react";
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Loader2, 
  RefreshCcw, 
  X, 
  Info,
  CalendarCheck2
} from "lucide-react";
import { Product } from "../types";
import { useTheme } from "./ThemeContext";

interface ProductsProps {
  products: Product[];
  onRefresh: () => void;
  onAddProduct: (newP: Omit<Product, "id" | "createdAt">) => Promise<boolean>;
  onUpdateProduct: (id: string, updatedP: Partial<Product>) => Promise<boolean>;
  onDeleteProduct: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export default function Products({
  products,
  onRefresh,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct
}: ProductsProps) {
  const { theme } = useTheme();
  // Filters & State
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form States
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    price: "",
    stock: "",
    category: ""
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch unique categories
  const categories = ["All", ...Array.from(new Set(products.map(p => p.category)))];

  // Filtered list
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenAdd = () => {
    setFormData({ name: "", sku: "", price: "", stock: "", category: "Accessories" });
    setFormError("");
    setIsAddOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      sku: p.sku,
      price: p.price.toString(),
      stock: p.stock.toString(),
      category: p.category
    });
    setFormError("");
    setIsEditOpen(true);
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    const priceNum = parseFloat(formData.price);
    const stockNum = parseInt(formData.stock, 10);

    if (!formData.name.trim() || !formData.sku.trim() || !formData.category.trim()) {
      setFormError("All fields are required.");
      setSubmitting(false);
      return;
    }

    if (isNaN(priceNum) || priceNum < 0) {
      setFormError("Please enter a valid positive price.");
      setSubmitting(false);
      return;
    }

    if (isNaN(stockNum) || stockNum < 0) {
      setFormError("Please enter a valid positive stock quantity.");
      setSubmitting(false);
      return;
    }

    const success = await onAddProduct({
      name: formData.name,
      sku: formData.sku,
      price: priceNum,
      stock: stockNum,
      category: formData.category
    });

    setSubmitting(false);
    if (success) {
      setIsAddOpen(false);
    } else {
      setFormError("SKU code already exists or server error occurred.");
    }
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setFormError("");
    setSubmitting(true);

    const priceNum = parseFloat(formData.price);
    const stockNum = parseInt(formData.stock, 10);

    if (!formData.name.trim() || !formData.sku.trim() || !formData.category.trim()) {
      setFormError("All fields are required.");
      setSubmitting(false);
      return;
    }

    if (isNaN(priceNum) || priceNum < 0) {
      setFormError("Please enter a valid positive price.");
      setSubmitting(false);
      return;
    }

    if (isNaN(stockNum) || stockNum < 0) {
      setFormError("Please enter a valid positive stock quantity.");
      setSubmitting(false);
      return;
    }

    const success = await onUpdateProduct(editingProduct.id, {
      name: formData.name,
      sku: formData.sku,
      price: priceNum,
      stock: stockNum,
      category: formData.category
    });

    setSubmitting(false);
    if (success) {
      setIsEditOpen(false);
      setEditingProduct(null);
    } else {
      setFormError("Failed to update product. Ensure SKU is unique.");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      const res = await onDeleteProduct(id);
      if (!res.success) {
        alert(res.error || "Cannot delete product.");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and filter action banner */}
      <div className={`flex flex-col xl:flex-row gap-4 items-center justify-between p-4.5 rounded-xl border transition-colors duration-200 ${
        theme === 'light' ? 'bg-white border-slate-200 shadow-xs' : 'bg-zinc-900 border-zinc-800 shadow-md'
      }`}>
        <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
          {/* Search box */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              id="product-search-input"
              type="text"
              placeholder="Search by SKU, product name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full border rounded-lg pl-9 pr-4 py-2 text-xs transition-colors focus:outline-none transition-all font-sans ${
                theme === 'light' 
                  ? 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-600 placeholder-slate-400' 
                  : 'bg-zinc-950 border-zinc-800 text-zinc-100 focus:border-yellow-400 placeholder-zinc-500'
              }`}
            />
          </div>

          {/* Category Select Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                id={`cat-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap border ${
                  selectedCategory === cat 
                    ? (theme === 'light' ? "bg-blue-600 border-blue-650 text-white shadow-xs" : "bg-yellow-400 border-yellow-450 text-black shadow-sm") 
                    : (theme === 'light' ? "bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200" : "bg-zinc-800 hover:bg-zinc-700 text-zinc-350 border-zinc-700/80")
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 w-full xl:w-auto justify-end">
          <button
            id="refresh-products-btn"
            onClick={onRefresh}
            className={`p-2 border rounded-lg transition-colors cursor-pointer ${
              theme === 'light' ? 'border-slate-200 bg-white hover:bg-slate-50 text-slate-500' : 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-400'
            }`}
            title="Refresh database"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
          <button
            id="add-product-btn"
            onClick={handleOpenAdd}
            className={`px-4 py-2 text-xs font-extrabold shadow-sm transition-all rounded-lg flex items-center gap-1.5 cursor-pointer ${
              theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-yellow-400 hover:bg-yellow-300 text-black'
            }`}
          >
            <Plus className="w-4 h-4" />
            Add Product SKU
          </button>
        </div>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProducts.length === 0 ? (
          <div className={`col-span-full border border-dashed rounded-2xl p-12 text-center text-xs space-y-2 font-medium ${
            theme === 'light' ? 'border-slate-200 text-slate-500 bg-white/50' : 'border-zinc-800 text-zinc-500 bg-transparent'
          }`}>
            <div>No products match your search/filter query.</div>
            <button 
              id="clear-product-filters-btn"
              onClick={() => { setSearch(""); setSelectedCategory("All"); }}
              className={`px-3 py-1.5 rounded font-bold text-[11px] cursor-pointer transition-all border ${
                theme === 'light' ? 'bg-slate-100 hover:bg-slate-200 text-blue-600 border-slate-200' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white border-zinc-700'
              }`}
            >
              Clear filters
            </button>
          </div>
        ) : (
          filteredProducts.map((p) => {
            let stockColor = "bg-emerald-500/10 text-emerald-450 border-emerald-555/20";
            let stockStatus = "In Stock";
            
            if (p.stock === 0) {
              stockColor = "bg-rose-500/10 text-rose-400 border-rose-500/20";
              stockStatus = "Out of Stock";
            } else if (p.stock < 5) {
              stockColor = "bg-amber-400/10 text-amber-400 border-amber-400/20";
              stockStatus = "Low Stock";
            } else if (p.stock < 10) {
              stockColor = "bg-yellow-405/10 text-yellow-500 border-yellow-405/20";
              stockStatus = "Moderate";
            }

            return (
              <div 
                key={p.id} 
                className={`border p-5 rounded-xl flex flex-col justify-between transition-all group shadow-sm text-left ${
                  theme === 'light' 
                    ? 'bg-white border-slate-205 hover:border-blue-500 hover:shadow-md' 
                    : 'bg-zinc-900 border-zinc-800 hover:border-yellow-400/40 hover:shadow-lg'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-[10px] border px-2 py-0.5 rounded-sm uppercase tracking-wider font-bold ${
                      theme === 'light' ? 'text-blue-600 bg-blue-50 border-blue-100' : 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
                    }`}>
                      {p.category}
                    </span>
                    <span className={`text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded border ${stockColor}`}>
                      {stockStatus}: {p.stock} units
                    </span>
                  </div>

                  <h4 className={`mt-3.5 font-bold text-sm tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-zinc-100'}`}>
                    {p.name}
                  </h4>
                  
                  <div className={`mt-1 flex items-center gap-1.5 font-mono text-[10px] ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`}>
                    <span>SKU:</span>
                    <span className={`font-bold ${theme === 'light' ? 'text-slate-700' : 'text-zinc-300'}`}>{p.sku}</span>
                  </div>
                </div>

                <div className={`mt-6 pt-4 border-t flex items-center justify-between ${theme === 'light' ? 'border-slate-100' : 'border-zinc-850'}`}>
                  <div>
                    <span className={`text-[10px] block text-left uppercase tracking-wider font-semibold ${theme === 'light' ? 'text-slate-400' : 'text-zinc-550'}`}>Unit Price</span>
                    <span className={`text-base font-bold font-mono ${theme === 'light' ? 'text-blue-600' : 'text-yellow-400'}`}>
                      {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(p.price)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button
                      id={`edit-${p.id}`}
                      onClick={() => handleOpenEdit(p)}
                      className={`p-1 px-2.5 text-[10px] border rounded transition-colors flex items-center gap-1 cursor-pointer font-bold ${
                        theme === 'light' 
                          ? 'text-slate-700 hover:text-blue-600 bg-slate-50 hover:bg-slate-100 border-slate-200' 
                          : 'text-zinc-300 hover:text-yellow-400 bg-zinc-800 hover:bg-zinc-750 border border-zinc-700'
                      }`}
                    >
                      <Edit3 className={`w-3 h-3 ${theme === 'light' ? 'text-slate-400 group-hover:text-blue-600' : 'text-zinc-400 group-hover:text-yellow-400'}`} />
                      Edit
                    </button>
                    <button
                      id={`delete-${p.id}`}
                      onClick={() => handleDelete(p.id, p.name)}
                      className="p-1 px-2.5 text-[10px] text-rose-450 hover:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded transition-all flex items-center gap-1 cursor-pointer font-bold"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Slide / Popover Modal Overlay for Create */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className={`border w-full max-w-md rounded-xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150 text-left transition-colors duration-200 ${
            theme === 'light' ? 'bg-white border-slate-200 text-slate-800' : 'bg-zinc-900 border-zinc-800 text-zinc-100'
          }`}>
             <button
              id="close-add-modal-btn"
              onClick={() => setIsAddOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-yellow-400 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className={`font-extrabold text-base mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Add Product SKU</h3>
            <p className={`text-xs mb-4 ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>Complete validation fields to register catalog product cleanly.</p>

            {formError && (
              <div className="mb-4 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-455 p-3 rounded-lg flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className={`text-[11px] font-bold font-sans ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>Product Display Name</label>
                <input
                  id="form-name-input"
                  type="text"
                  required
                  placeholder="e.g. Logitech MX Touchpad"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all font-sans ${
                    theme === 'light' 
                      ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white placeholder-slate-400' 
                      : 'bg-zinc-950 border-zinc-800 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950 placeholder-zinc-650'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>SKU Reference Code</label>
                  <input
                    id="form-sku-input"
                    type="text"
                    required
                    placeholder="e.g. AC-MX-TOUCH"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all uppercase ${
                      theme === 'light' 
                        ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white placeholder-slate-450' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950 placeholder-zinc-650'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>Category</label>
                  <select
                    id="form-category-input"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all font-sans cursor-pointer ${
                      theme === 'light' 
                        ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950'
                    }`}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>Product Retail Price ($)</label>
                  <input
                    id="form-price-input"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="29.99"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all ${
                      theme === 'light' 
                        ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white placeholder-slate-400' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950 placeholder-zinc-650'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>Initial Stock Quantity</label>
                  <input
                    id="form-stock-input"
                    type="number"
                    min="0"
                    required
                    placeholder="100"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all ${
                      theme === 'light' 
                        ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white placeholder-slate-400' 
                        : 'bg-zinc-950 border-zinc-805 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950 placeholder-zinc-650'
                    }`}
                  />
                </div>
              </div>

              <div className={`mt-6 pt-4 border-t flex items-center justify-end gap-2 ${theme === 'light' ? 'border-slate-100' : 'border-zinc-850'}`}>
                <button
                  id="cancel-add-btn"
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className={`px-4 py-2 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                    theme === 'light' ? 'bg-slate-100 hover:bg-slate-200 text-slate-705 border-slate-200' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-750'
                  }`}
                >
                  Cancel
                </button>
                <button
                  id="submit-add-btn"
                  type="submit"
                  disabled={submitting}
                  className={`px-4 py-2 text-xs font-extrabold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                    theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs' : 'bg-yellow-400 hover:bg-yellow-300 text-black'
                  }`}
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Register API Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal Overlay */}
      {isEditOpen && editingProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className={`border w-full max-w-md rounded-xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150 text-left transition-colors duration-200 ${
            theme === 'light' ? 'bg-white border-slate-200 text-slate-800' : 'bg-zinc-900 border-zinc-800 text-zinc-100'
          }`}>
            <button
              id="close-edit-modal-btn"
              onClick={() => { setIsEditOpen(false); setEditingProduct(null); }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-yellow-400 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className={`font-extrabold text-base mb-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Edit Product SKU</h3>
            <p className={`text-xs mb-4 ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>Amend inventory parameters safely.</p>

            {formError && (
              <div className="mb-4 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-455 p-3 rounded-lg flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>Product Display Name</label>
                <input
                  id="edit-form-name-input"
                  type="text"
                  required
                  placeholder="e.g. Lenovo ThinkPad"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all font-sans ${
                    theme === 'light' 
                      ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white placeholder-slate-400' 
                      : 'bg-zinc-950 border-zinc-800 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>SKU Reference Code</label>
                  <input
                    id="edit-form-sku-input"
                    type="text"
                    required
                    placeholder="SKU"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all uppercase ${
                      theme === 'light' 
                        ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white placeholder-slate-400' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>Category</label>
                  <select
                    id="edit-form-category-input"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all font-sans cursor-pointer ${
                      theme === 'light' 
                        ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950'
                    }`}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>Price USD ($)</label>
                  <input
                    id="edit-form-price-input"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="29.99"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all ${
                      theme === 'light' 
                        ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white placeholder-slate-400' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className={`text-[11px] font-bold ${theme === 'light' ? 'text-slate-600' : 'text-zinc-350'}`}>Current Stock Quantity</label>
                  <input
                    id="edit-form-stock-input"
                    type="number"
                    min="0"
                    required
                    placeholder="10"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all ${
                      theme === 'light' 
                        ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 focus:bg-white placeholder-slate-400' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-155 focus:border-yellow-400 focus:bg-zinc-950'
                    }`}
                  />
                </div>
              </div>

              <div className={`mt-6 pt-4 border-t flex items-center justify-end gap-2 ${theme === 'light' ? 'border-slate-100' : 'border-zinc-850'}`}>
                <button
                  id="cancel-edit-btn"
                  type="button"
                  onClick={() => { setIsEditOpen(false); setEditingProduct(null); }}
                  className={`px-4 py-2 text-xs font-bold rounded-lg border transition-colors ${
                    theme === 'light' ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  id="submit-edit-btn"
                  type="submit"
                  disabled={submitting}
                  className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs' : 'bg-yellow-400 hover:bg-yellow-300 text-black'
                  }`}
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
