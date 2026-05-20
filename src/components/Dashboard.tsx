import { useState, useEffect } from "react";
import { 
  Package, 
  ShoppingCart, 
  TrendingUp, 
  AlertTriangle, 
  Plus, 
  ChevronRight, 
  ArrowUpRight 
} from "lucide-react";
import { motion } from "motion/react";
import { Product, DashboardStats } from "../types";
import { useTheme } from "./ThemeContext";

interface DashboardProps {
  onRefreshTrigger: () => void;
  products: Product[];
  onQuickAddStock: (productId: string, amount: number) => Promise<void>;
  setActiveTab: (tab: string) => void;
}

export default function Dashboard({ 
  onRefreshTrigger, 
  products, 
  onQuickAddStock,
  setActiveTab
}: DashboardProps) {
  const { theme } = useTheme();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [products]);

  const lowStockProducts = products.filter(p => p.stock < 5);

  const statsCards = [
    {
      id: "stat-products",
      title: "Total Products",
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: theme === 'light' ? "bg-white border-slate-205 text-slate-800 shadow-xs" : "bg-zinc-900 border border-zinc-805 text-zinc-100",
      iconColor: theme === 'light' ? "text-blue-600" : "text-yellow-400",
      description: "Registered unique SKUs"
    },
    {
      id: "stat-orders",
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingCart,
      color: theme === 'light' ? "bg-white border-slate-205 text-slate-800 shadow-xs" : "bg-zinc-900 border border-zinc-805 text-zinc-100",
      iconColor: theme === 'light' ? "text-blue-600" : "text-yellow-400",
      description: "All customer transactions"
    },
    {
      id: "stat-revenue",
      title: "Revenue Generated",
      value: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(stats?.totalRevenue ?? 0),
      icon: TrendingUp,
      color: theme === 'light' ? "bg-white border-slate-205 text-slate-800 shadow-xs" : "bg-zinc-900 border border-zinc-805 text-zinc-100",
      iconColor: theme === 'light' ? "text-blue-600" : "text-yellow-400",
      description: "Excludes cancelled orders"
    },
    {
      id: "stat-low-stock",
      title: "Low Stock Warnings",
      value: stats?.lowStockCount ?? 0,
      icon: AlertTriangle,
      color: stats?.lowStockCount && stats.lowStockCount > 0 
        ? (theme === 'light' ? "bg-rose-50 border-rose-200 text-rose-700 animate-pulse" : "bg-zinc-900 border border-rose-500/50 text-rose-400 animate-pulse")
        : (theme === 'light' ? "bg-white border-slate-205 text-slate-400 shadow-sm" : "bg-zinc-900 border border-zinc-800 text-zinc-400"),
      iconColor: stats?.lowStockCount && stats.lowStockCount > 0 
        ? "text-rose-400" 
        : (theme === 'light' ? "text-slate-405" : "text-zinc-500"),
      description: "Inventory stock level < 5"
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className={`animate-spin rounded-full h-8 w-8 border-b-2 ${theme === 'light' ? 'border-blue-600' : 'border-yellow-400'}`}></div>
      </div>
    );
  }

  return (
    <div className={`space-y-8 transition-colors duration-200 ${theme === 'light' ? 'text-slate-805' : 'text-zinc-100'}`}>
      {/* Welcome Banner */}
      <div className={`rounded-2xl p-6 sm:p-8 relative overflow-hidden border transition-colors duration-200 ${
        theme === 'light' ? 'bg-white border-slate-200 shadow-xs' : 'bg-zinc-900 border-zinc-800 shadow-sm'
      }`}>
        <div className={`absolute top-0 right-0 p-8 opacity-5 pointer-events-none ${theme === 'light' ? 'text-slate-500' : 'text-zinc-700'}`}>
          <Package className="w-48 h-48" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider font-mono border ${
            theme === 'light' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20'
          }`}>
            Operational Dashboard
          </span>
          <h2 className={`text-xl sm:text-2xl font-bold tracking-tight mt-3 ${theme === 'light' ? 'text-slate-905' : 'text-white'}`}>
            System Portal Overview
          </h2>
          <p className={`mt-2 text-sm leading-relaxed ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>
            Manage your inventory status cleanly, log customer transactions, track processing states, 
            and fulfill orders with automatic low-level inventory stock deduction safeguards.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button 
              id="dash-quick-order-btn"
              onClick={() => setActiveTab("orders-create")}
              className={`px-4 py-2 text-xs font-semibold transition-colors rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs ${
                theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/10' : 'bg-yellow-400 hover:bg-yellow-300 text-black shadow-yellow-400/10'
              }`}
            >
              Place New Order
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button 
              id="dash-quick-product-btn"
              onClick={() => setActiveTab("products")}
              className={`px-4 py-2 text-xs font-semibold transition-colors rounded-lg border cursor-pointer ${
                theme === 'light' 
                  ? 'text-slate-700 bg-white hover:bg-slate-50 border-slate-200' 
                  : 'text-[#facc15] bg-zinc-900 hover:bg-zinc-850 hover:text-yellow-300 border-zinc-800'
              }`}
            >
              Manage Products
            </button>
          </div>
        </div>
      </div>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statsCards.map((card, idx) => {
          const IconComponent = card.icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className={`rounded-xl p-5 border flex flex-col justify-between h-36 transition-colors duration-200 shadow-xs ${card.color}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider opacity-85">
                  {card.title}
                </span>
                <IconComponent className={`w-5 h-5 ${card.iconColor}`} />
              </div>
              <div className="my-1.5">
                <span className="text-2xl font-extrabold tracking-tight">
                  {card.value}
                </span>
              </div>
              <span className="text-[10px] font-mono opacity-85 uppercase tracking-wide">
                {card.description}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Secondary Alerts & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Stock Alerts Box */}
        <div className={`rounded-xl p-5 sm:p-6 space-y-4 shadow-xs border transition-colors duration-200 ${
          theme === 'light' ? 'bg-white border-slate-200' : 'bg-zinc-905 border-zinc-800'
        }`}>
          <div className={`flex items-center justify-between pb-3 border-b ${theme === 'light' ? 'border-slate-100' : 'border-zinc-800'}`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg border ${theme === 'light' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-rose-500/10 border-rose-500/20 text-rose-450'}`}>
                <AlertTriangle className={`w-4 h-4 ${theme === 'light' ? 'text-rose-600' : 'text-rose-450'}`} />
              </div>
              <div className="text-left">
                <h3 className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-zinc-100'}`}>Low Stock Inventory Warnings</h3>
                <p className={`text-[11px] ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>Products with stock under critical threshold (5 units)</p>
              </div>
            </div>
            <span className={`text-[11px] border font-bold font-mono px-2.5 py-0.5 rounded-full ${
              theme === 'light' ? 'bg-rose-50 border-rose-150 text-rose-600' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            }`}>
              {lowStockProducts.length} Alert{lowStockProducts.length !== 1 ? 's' : ''}
            </span>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className={`border border-dashed rounded-lg p-8 text-center text-xs font-medium ${
              theme === 'light' ? 'border-slate-200 text-slate-400 bg-slate-50/50' : 'border-zinc-800 text-zinc-500'
            }`}>
              All product lines are healthy. No critical low stock warnings active.
            </div>
          ) : (
            <div className={`divide-y max-h-72 overflow-y-auto pr-1 ${theme === 'light' ? 'divide-slate-100' : 'divide-zinc-850'}`}>
              {lowStockProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  <div className="space-y-0.5 text-left">
                    <span className={`text-xs font-bold block ${theme === 'light' ? 'text-slate-805' : 'text-zinc-200'}`}>{p.name}</span>
                    <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${
                      theme === 'light' 
                        ? 'text-slate-500 bg-slate-50 border-slate-150' 
                        : 'text-zinc-450 bg-zinc-950 border-zinc-850'
                    }`}>
                      SKU: {p.sku} • {p.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className={`text-xs font-mono font-bold px-2 py-1 rounded border ${
                        theme === 'light' ? 'text-rose-600 bg-rose-50 border-rose-100' : 'text-rose-400 bg-rose-504/10 border-rose-504/20'
                      }`}>
                        {p.stock} units left
                      </span>
                    </div>
                    {/* Bulk restocking shortcuts */}
                    <div className="flex items-center gap-1.5">
                      <button
                        id={`restock-5-${p.id}`}
                        onClick={() => onQuickAddStock(p.id, 5)}
                        className={`p-1 px-2 rounded border text-[10px] uppercase font-mono font-bold transition-all cursor-pointer ${
                          theme === 'light' 
                            ? 'bg-slate-100 hover:bg-slate-200 border-slate-205 text-blue-600' 
                            : 'bg-zinc-800 hover:bg-zinc-700 text-yellow-400 border-zinc-705'
                        }`}
                        title="Add 5 items to stock"
                      >
                        +5
                      </button>
                      <button
                        id={`restock-15-${p.id}`}
                        onClick={() => onQuickAddStock(p.id, 15)}
                        className={`p-1 px-2 rounded border text-[10px] uppercase font-mono font-bold transition-all cursor-pointer ${
                          theme === 'light' 
                            ? 'bg-slate-100 hover:bg-slate-200 border-slate-205 text-blue-600' 
                            : 'bg-zinc-800 hover:bg-zinc-700 text-yellow-400 border-zinc-705'
                        }`}
                        title="Add 15 items to stock"
                      >
                        +15
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Categories Quick Summary Card */}
        <div className={`rounded-xl p-5 sm:p-6 space-y-4 shadow-xs border transition-colors duration-200 ${
          theme === 'light' ? 'bg-white border-slate-200' : 'bg-zinc-900 border-zinc-800'
        }`}>
          <div className={`flex items-center gap-3 pb-3 border-b ${theme === 'light' ? 'border-slate-101' : 'border-zinc-800'}`}>
            <div className={`p-2 rounded-lg border ${theme === 'light' ? 'bg-blue-50 border-blue-100 text-blue-600' : 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20'}`}>
              <Package className="w-4 h-4" />
            </div>
            <div className="text-left">
              <h3 className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-zinc-101'}`}>Category Distribution</h3>
              <p className={`text-[11px] ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>Quick products catalog distribution</p>
            </div>
          </div>

          <div className="space-y-4">
            {Array.from(new Set(products.map(p => p.category))).map(cat => {
              const catProducts = products.filter(p => p.category === cat);
              const totalStock = catProducts.reduce((sum, p) => sum + p.stock, 0);
              const pct = products.length ? (catProducts.length / products.length) * 100 : 0;
              return (
                <div key={cat} className="space-y-1.5 text-left">
                  <div className="flex justify-between items-center text-xs">
                    <span className={`font-bold ${theme === 'light' ? 'text-slate-800' : 'text-zinc-200'}`}>{cat}</span>
                    <span className={`font-mono text-[11px] ${theme === 'light' ? 'text-slate-400' : 'text-zinc-400'}`}>
                      {catProducts.length} unique ({totalStock} stock)
                    </span>
                  </div>
                  <div className={`w-full rounded-full h-1.5 overflow-hidden ${theme === 'light' ? 'bg-slate-100' : 'bg-zinc-950'}`}>
                    <div 
                      className={`h-1.5 rounded-full ${theme === 'light' ? 'bg-blue-600' : 'bg-yellow-400'}`} 
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
