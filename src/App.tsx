import { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Boxes, 
  ShoppingCart, 
  FileClock, 
  Settings, 
  TrendingUp, 
  Plus, 
  ArrowUpRight,
  Database,
  ArrowRight,
  RefreshCcw,
  Store,
  Sun,
  Moon
} from "lucide-react";
import { motion } from "motion/react";
import { Product } from "./types";
import DatabaseBadge from "./components/DatabaseBadge";
import Dashboard from "./components/Dashboard";
import Products from "./components/Products";
import CreateOrder from "./components/CreateOrder";
import OrderHistory from "./components/OrderHistory";
import { useTheme } from "./components/ThemeContext";

export default function App() {
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab ] = useState<string>("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [fetching, setFetching] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [placedOrder, setPlacedOrder] = useState<any | null>(null);

  // Reset order success state when navigated away from the order creation tab
  useEffect(() => {
    if (activeTab !== "orders-create") {
      setPlacedOrder(null);
    }
  }, [activeTab]);

  // Load all products in state to sync easily across stats dashboard, shopping screen, and catalog lists
  const fetchProducts = async () => {
    setFetching(true);
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (error) {
      console.error("Failed to query products catalog:", error);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [refreshTrigger]);

  const triggerCatalogRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Create Product handler
  const handleAddProduct = async (newP: Omit<Product, "id" | "createdAt">): Promise<boolean> => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newP)
      });
      if (res.ok) {
        triggerCatalogRefresh();
        return true;
      }
    } catch (err) {
      console.error("Failed to add product:", err);
    }
    return false;
  };

  // Modify Product handler
  const handleUpdateProduct = async (id: string, updatedP: Partial<Product>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedP)
      });
      if (res.ok) {
        triggerCatalogRefresh();
        return true;
      }
    } catch (err) {
      console.error("Failed to update product:", err);
    }
    return false;
  };

  // Delete Product
  const handleDeleteProduct = async (id: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok) {
        triggerCatalogRefresh();
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err) {
      return { success: false, error: "Failed to connect to backend api." };
    }
  };

  // Dashboard quick restock shortcut
  const handleQuickAddStock = async (productId: string, amount: number) => {
    const p = products.find(prod => prod.id === productId);
    if (!p) return;
    
    const nextStock = p.stock + amount;
    const ok = await handleUpdateProduct(productId, { stock: nextStock });
    if (ok) {
      console.log(`Successfully restocked ${p.name} with +${amount} items.`);
    }
  };

  return (
    <div id="app-container" className={`flex flex-col md:flex-row min-h-screen font-sans transition-colors duration-200 ${theme === 'light' ? 'bg-slate-50 text-slate-800 selection:bg-blue-500/20 selection:text-blue-700' : 'bg-zinc-950 text-zinc-100 selection:bg-yellow-400/30 selection:text-yellow-300'}`}>
      
      {/* Sidebar: Premium dark layout with Yellow accents */}
      <aside className={`w-full md:w-64 flex flex-col shrink-0 border-r transition-colors duration-200 ${theme === 'light' ? 'bg-white text-slate-600 border-slate-200' : 'bg-zinc-950 text-zinc-300 border-zinc-900'}`}>
        <div className={`p-6 border-b ${theme === 'light' ? 'border-slate-100' : 'border-zinc-900'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded flex items-center justify-center font-extrabold ${theme === 'light' ? 'bg-blue-600 text-white' : 'bg-yellow-400 text-black'}`}>
              <Store className="w-4 h-4" />
            </div>
            <div>
              <span className={`font-black tracking-tight text-lg block leading-none ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Order<span className={theme === 'light' ? 'text-blue-600' : 'text-yellow-400'}>Pro</span></span>
              <span className={`text-[10px] font-mono tracking-widest uppercase block mt-0.5 ${theme === 'light' ? 'text-slate-400' : 'text-zinc-600'}`}>Console</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 list-none">
          <div className={`text-[10px] uppercase font-bold px-2 mb-2 tracking-wider ${theme === 'light' ? 'text-slate-400' : 'text-zinc-550'}`}>
            Main Console
          </div>
          
          <li>
            <button
              id="tab-dashboard"
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
                activeTab === "dashboard" 
                  ? (theme === "light" 
                      ? "bg-blue-50 text-blue-600 border-l-4 border-blue-600 font-bold text-left" 
                      : "bg-zinc-900 text-yellow-400 border-l-4 border-yellow-400 font-bold text-left")
                  : (theme === "light"
                      ? "text-slate-600 hover:bg-slate-50 hover:text-blue-600 hover:pl-4 transition-all duration-150 text-left"
                      : "text-zinc-400 hover:bg-zinc-900/60 hover:text-yellow-400 hover:pl-4 transition-all duration-150 text-left")
              }`}
            >
              <LayoutDashboard className="w-4 h-4 opacity-80" />
              Dashboard Overview
            </button>
          </li>

          <li>
            <button
              id="tab-products"
              onClick={() => setActiveTab("products")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
                activeTab === "products" 
                  ? (theme === "light" 
                      ? "bg-blue-50 text-blue-600 border-l-4 border-blue-600 font-bold text-left" 
                      : "bg-zinc-900 text-yellow-400 border-l-4 border-yellow-400 font-bold text-left")
                  : (theme === "light"
                      ? "text-slate-600 hover:bg-slate-50 hover:text-blue-600 hover:pl-4 transition-all duration-150 text-left"
                      : "text-zinc-400 hover:bg-zinc-900/60 hover:text-yellow-400 hover:pl-4 transition-all duration-150 text-left")
              }`}
            >
              <Boxes className="w-4 h-4 opacity-80" />
              Inventory Management
            </button>
          </li>

          <li>
            <button
              id="tab-orders-create"
              onClick={() => setActiveTab("orders-create")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
                activeTab === "orders-create" 
                  ? (theme === "light" 
                      ? "bg-blue-50 text-blue-600 border-l-4 border-blue-600 font-bold text-left" 
                      : "bg-zinc-900 text-yellow-400 border-l-4 border-yellow-400 font-bold text-left")
                  : (theme === "light"
                      ? "text-slate-600 hover:bg-slate-50 hover:text-blue-600 hover:pl-4 transition-all duration-150 text-left"
                      : "text-zinc-400 hover:bg-zinc-900/60 hover:text-yellow-400 hover:pl-4 transition-all duration-150 text-left")
              }`}
            >
              <ShoppingCart className="w-4 h-4 opacity-80" />
              Formulate Order
            </button>
          </li>

          <li>
            <button
              id="tab-orders-list"
              onClick={() => setActiveTab("orders-list")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
                activeTab === "orders-list" 
                  ? (theme === "light" 
                      ? "bg-blue-50 text-blue-600 border-l-4 border-blue-600 font-bold text-left" 
                      : "bg-zinc-900 text-yellow-400 border-l-4 border-yellow-400 font-bold text-left")
                  : (theme === "light"
                      ? "text-slate-600 hover:bg-slate-50 hover:text-blue-600 hover:pl-4 transition-all duration-150 text-left"
                      : "text-zinc-400 hover:bg-zinc-900/60 hover:text-yellow-400 hover:pl-4 transition-all duration-150 text-left")
              }`}
            >
              <FileClock className="w-4 h-4 opacity-80" />
              Order Registry Logs
            </button>
          </li>
        </nav>

        {/* Sidebar Status Footer */}
        <div className={`p-4 border-t ${theme === 'light' ? 'border-slate-100' : 'border-zinc-900'} flex flex-col gap-3`}>
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border font-bold text-xs font-mono transition-colors duration-200 ${
              theme === 'light' 
                ? 'bg-slate-100 border-slate-200 text-blue-600' 
                : 'bg-zinc-900 border-zinc-800 text-yellow-400'
            }`}>
              OP
            </div>
            <div>
              <p className={`text-xs font-bold ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>Operations Mgr</p>
              <p className={`text-[10px] ${theme === 'light' ? 'text-slate-500' : 'text-yellow-450/80'}`}>Service Active</p>
            </div>
          </div>
          <DatabaseBadge />
        </div>
      </aside>

      {/* Main Container Area */}
      <main className={`flex-1 flex flex-col overflow-x-hidden min-h-screen transition-colors duration-200 ${theme === 'light' ? 'bg-slate-50/50' : 'bg-zinc-950'}`}>
        
        {/* Header toolbar */}
        <header className={`h-16 flex items-center justify-between px-6 sm:px-8 shrink-0 shadow-sm sticky top-0 z-20 border-b transition-colors duration-200 ${
          theme === 'light' ? 'bg-white border-slate-250 text-slate-800 shadow-xs' : 'bg-zinc-900 border-zinc-800 text-white shadow-md'
        }`}>
          <h2 className={`text-lg font-black tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
            {activeTab === "dashboard" && "Dashboard Analytics"}
            {activeTab === "products" && "Product Catalog System"}
            {activeTab === "orders-create" && "Create Customer Order"}
            {activeTab === "orders-list" && "Order Registry History"}
          </h2>

          <div className="flex items-center gap-5">
            {/* Theme Selector Switches */}
            <div id="theme-switch-container" className={`flex items-center gap-1 p-1 rounded-lg border transition-colors duration-200 ${
              theme === 'light' ? 'bg-slate-100/80 border-slate-200' : 'bg-zinc-950 border-zinc-850'
            }`}>
              <button
                id="theme-btn-light"
                type="button"
                onClick={() => setTheme("light")}
                title="Switch to Slate & Blue Theme"
                className={`p-1.5 rounded-md transition-all cursor-pointer ${
                  theme === "light"
                    ? "bg-white text-blue-600 shadow-xs"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                id="theme-btn-dark"
                type="button"
                onClick={() => setTheme("dark")}
                title="Switch to Black & Yellow Theme"
                className={`p-1.5 rounded-md transition-all cursor-pointer ${
                  theme === "dark"
                    ? "bg-zinc-900 text-yellow-400 shadow-xs"
                    : "text-slate-400 hover:text-slate-650"
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              {activeTab !== "orders-create" ? (
                <button
                  onClick={() => setActiveTab("orders-create")}
                  className={`px-4 py-1.5 text-xs font-extrabold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer select-none ${
                    theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-yellow-400 hover:bg-yellow-300 text-black'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>New Transaction</span>
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab("products")}
                  className={`px-4 py-1.5 border text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    theme === 'light'
                      ? 'border-slate-205 bg-white hover:bg-slate-50 text-blue-600'
                      : 'border-zinc-800 bg-zinc-900 hover:bg-zinc-850 text-yellow-400'
                  }`}
                >
                  <span>View Products Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Workspace */}
        <div className="p-6 sm:p-8 flex-1 overflow-y-auto max-w-7xl w-full mx-auto">
          {activeTab === "dashboard" && (
            <Dashboard 
              onRefreshTrigger={triggerCatalogRefresh} 
              products={products} 
              onQuickAddStock={handleQuickAddStock}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === "products" && (
            <Products 
              products={products} 
              onRefresh={triggerCatalogRefresh} 
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          )}

          {activeTab === "orders-create" && (
            <CreateOrder 
              products={products} 
              onOrderSuccess={triggerCatalogRefresh}
              setActiveTab={setActiveTab}
              placedOrder={placedOrder}
              setPlacedOrder={setPlacedOrder}
            />
          )}

          {activeTab === "orders-list" && (
            <OrderHistory 
              onOrderStatusUpdated={triggerCatalogRefresh}
            />
          )}
        </div>

        {/* Footer info bar */}
        <footer className={`border-t py-4 mt-auto transition-colors duration-200 ${
          theme === 'light' ? 'border-slate-100 bg-white' : 'border-zinc-900 bg-zinc-950'
        }`}>
          <div className="max-w-7xl mx-auto px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500">
            <div>
              <span>© 2026 Apex Order Management. {theme === 'light' ? 'Slate & Blue Workspace Interface' : 'Black & Yellow Console Interface'}.</span>
            </div>
            <div className="flex items-center gap-4">
              <span className={`transition-colors cursor-pointer ${theme === 'light' ? 'hover:text-blue-600' : 'hover:text-yellow-400'}`}>Security Compliance</span>
              <span>•</span>
              <span className={`transition-colors cursor-pointer ${theme === 'light' ? 'hover:text-blue-600' : 'hover:text-yellow-400'}`}>Operations Dashboard Logs</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
