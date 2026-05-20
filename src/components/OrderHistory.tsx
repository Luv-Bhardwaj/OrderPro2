import { useState, useEffect } from "react";
import { 
  Search, 
  RefreshCcw, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  User, 
  Mail, 
  DollarSign, 
  FileSpreadsheet,
  AlertCircle,
  Clock
} from "lucide-react";
import { Order, OrderStatus } from "../types";
import { useTheme } from "./ThemeContext";

interface OrderHistoryProps {
  onOrderStatusUpdated: () => void;
}

export default function OrderHistory({ onOrderStatusUpdated }: OrderHistoryProps) {
  const { theme } = useTheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [errorMsg, setErrorMsg] = useState("");
  
  // Track which order rows are expanded to see items
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});

  const fetchOrders = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const queryParams = new URLSearchParams();
      if (selectedStatus && selectedStatus !== "All") {
        queryParams.append("status", selectedStatus);
      }
      if (search.trim()) {
        queryParams.append("search", search.trim());
      }
      
      const res = await fetch(`/api/orders?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      } else {
        setErrorMsg("Failed to query order logs database.");
      }
    } catch (err) {
      setErrorMsg("Failed to connect to the backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, selectedStatus]);

  const toggleExpand = (orderId: string) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    setErrorMsg("");
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();

      if (res.ok) {
        fetchOrders();
        onOrderStatusUpdated(); // notify parent to refresh catalog stock volumes
      } else {
        setErrorMsg(data.error || "Failed to update order status.");
      }
    } catch (err) {
      setErrorMsg("Connection failure while updating order status.");
    }
  };

  const orderStatusesList = ["All", "Pending", "Processing", "Completed", "Cancelled"];

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case "Pending":
        return "bg-amber-400/10 text-amber-400 border-amber-400/20";
      case "Processing":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "Completed":
        return "bg-emerald-400/10 text-emerald-400 border-emerald-400/20";
      case "Cancelled":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default:
        return "bg-zinc-800 text-zinc-300 border-zinc-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters box */}
      <div className={`flex flex-col xl:flex-row gap-4 items-center justify-between border shadow-md p-4.5 rounded-xl transition-colors duration-200 ${
        theme === 'light' ? 'bg-white border-slate-200' : 'bg-zinc-900 border-zinc-800'
      }`}>
        <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
          {/* Search box */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              id="order-search-input"
              type="text"
              placeholder="Search by customer, email or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full border rounded-lg pl-9 pr-4 py-2 text-xs transition-colors focus:outline-none transition-all font-sans ${
                theme === 'light' 
                  ? 'bg-slate-50 border-slate-205 text-slate-800 focus:border-blue-600 placeholder-slate-400' 
                  : 'bg-zinc-950 border-zinc-800 text-zinc-100 focus:border-yellow-400 placeholder-zinc-500'
              }`}
            />
          </div>

          {/* Status buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {orderStatusesList.map(st => (
              <button
                key={st}
                id={`status-filter-${st.toLowerCase()}`}
                onClick={() => setSelectedStatus(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap border ${
                  selectedStatus === st 
                    ? theme === 'light'
                      ? "bg-blue-600 border-blue-600 text-white shadow-xs font-extrabold"
                      : "bg-yellow-400 border-yellow-405 text-black shadow-sm font-extrabold" 
                    : theme === 'light'
                    ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                    : "bg-zinc-800 hover:bg-zinc-750 text-zinc-300 border-zinc-705"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 w-full xl:w-auto justify-end">
          <button
            id="refresh-orders-btn"
            onClick={fetchOrders}
            className={`p-2 border rounded-lg transition-colors cursor-pointer ${
              theme === 'light' ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-500' : 'border-zinc-805 bg-zinc-900 hover:bg-zinc-800 text-zinc-405'
            }`}
            title="Refresh logs"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="text-xs bg-rose-500/10 border border-rose-500/20 text-rose-455 p-3.5 rounded-lg flex items-center gap-2 text-left font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <div>
            <span className="font-bold block text-rose-400">Fulfillment Alert</span>
            <span className={`block leading-relaxed ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* Grid Log List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className={`animate-spin rounded-full h-6 w-6 border-b-2 ${theme === 'light' ? 'border-blue-600' : 'border-yellow-405'}`}></div>
          </div>
        ) : orders.length === 0 ? (
          <div className={`border border-dashed rounded-2xl p-12 text-center text-xs font-medium ${
            theme === 'light' ? 'border-slate-200 text-slate-400 bg-slate-50/50' : 'border-zinc-800 text-zinc-500 bg-zinc-900/40'
          }`}>
            No customer order logs recorded in this filter view.
          </div>
        ) : (
          orders.map((ord) => {
            const isExpanded = !!expandedOrders[ord.id];
            
            return (
              <div 
                key={ord.id} 
                className={`border rounded-xl overflow-hidden transition-all shadow-xs text-left ${
                  theme === 'light' 
                    ? 'bg-white border-slate-205 hover:border-slate-300 hover:shadow-md' 
                    : 'bg-zinc-900 border-zinc-805 hover:border-yellow-400/30 hover:shadow-lg'
                }`}
              >
                {/* Summary Row */}
                <div 
                  className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer transition-colors ${
                    theme === 'light' ? 'hover:bg-slate-50/70' : 'hover:bg-zinc-850/30'
                  }`}
                  onClick={() => toggleExpand(ord.id)}
                >
                  <div className="flex items-center gap-4">
                    {/* Timestamp Card */}
                    <div className={`hidden sm:flex flex-col items-center justify-center border h-12 w-12 rounded-lg py-1.5 ${
                      theme === 'light' ? 'bg-slate-50 border-slate-150' : 'bg-zinc-950 border-zinc-850'
                    }`}>
                      <Clock className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`} />
                      <span className={`text-[9px] font-bold mt-1 uppercase font-mono ${
                        theme === 'light' ? 'text-slate-600' : 'text-zinc-300'
                      }`}>
                        {new Date(ord.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-mono font-bold ${theme === 'light' ? 'text-slate-800' : 'text-zinc-100'}`}>{ord.id}</span>
                        <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded border leading-none font-bold ${getStatusBadge(ord.status)}`}>
                          {ord.status}
                        </span>
                      </div>
                      <div className={`flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-[11px] ${
                        theme === 'light' ? 'text-slate-505' : 'text-zinc-450'
                      }`}>
                        <span className={`font-bold text-left ${theme === 'light' ? 'text-slate-800' : 'text-zinc-200'}`}>{ord.customerName}</span>
                        <span className={`hidden sm:inline ${theme === 'light' ? 'text-slate-300' : 'text-zinc-600'}`}>•</span>
                        <span className={`font-medium text-left ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>{ord.customerEmail}</span>
                      </div>
                    </div>
                  </div>

                  <div className={`flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-3 md:pt-0 ${
                    theme === 'light' ? 'border-slate-100' : 'border-zinc-800'
                  }`}>
                    <div className="text-left md:text-right">
                      <span className={`text-[10px] block uppercase tracking-wider font-semibold ${
                        theme === 'light' ? 'text-slate-400' : 'text-zinc-500'
                      }`}>Captured Total</span>
                      <span className={`text-sm font-bold font-mono ${theme === 'light' ? 'text-blue-600' : 'text-yellow-400'}`}>
                        {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(ord.totalAmount)}
                      </span>
                    </div>

                    {/* Status Select dropdown */}
                    <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                      <div className="relative">
                        <select
                          id={`status-select-${ord.id}`}
                          value={ord.status}
                          onChange={(e) => handleUpdateStatus(ord.id, e.target.value as OrderStatus)}
                          className={`appearance-none border rounded-lg px-3 py-1.5 pr-8 text-xs focus:outline-none font-bold cursor-pointer h-8 transition-colors select-none ${
                            theme === 'light' 
                              ? 'bg-slate-50 border-slate-200 text-slate-700 focus:border-blue-600' 
                              : 'bg-zinc-950 border-zinc-800 text-zinc-300 focus:border-yellow-400'
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <ChevronDown className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none ${
                          theme === 'light' ? 'text-slate-400' : 'text-zinc-400'
                        }`} />
                      </div>

                      <button 
                        id={`toggle-expand-${ord.id}`}
                        onClick={() => toggleExpand(ord.id)}
                        className={`p-1 px-1.5 border rounded-lg transition-colors cursor-pointer ${
                          theme === 'light' 
                            ? 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-blue-600' 
                            : 'bg-zinc-850 border-zinc-750 hover:bg-zinc-800 text-yellow-400'
                        }`}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Items/Detail Expansion */}
                {isExpanded && (
                  <div className={`px-5 pb-5 pt-3 border-t animate-in slide-in-from-top-1 duration-150 ${
                    theme === 'light' ? 'bg-slate-50/50 border-slate-150' : 'bg-zinc-950/40 border-zinc-850'
                  }`}>
                    <div className="max-w-3xl space-y-4">
                      <div>
                        <span className={`text-[10px] uppercase tracking-wider font-bold block mb-2 text-left ${
                          theme === 'light' ? 'text-slate-400' : 'text-zinc-400'
                        }`}>Ordered Line Items</span>
                        <div className={`border rounded-lg overflow-hidden shadow-sm ${
                          theme === 'light' ? 'bg-white border-slate-200' : 'bg-zinc-950 border-zinc-850'
                        }`}>
                          <table className="w-full text-xs">
                            <thead>
                              <tr className={`border-b text-[10px] font-bold uppercase font-sans ${
                                theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-zinc-900 border-zinc-800 text-yellow-400'
                              }`}>
                                <th className="p-3 text-left">Product / SKU Details</th>
                                <th className="p-3 text-center">Unit Price</th>
                                <th className="p-3 text-center">Quantity</th>
                                <th className="p-3 text-right">Subtotal</th>
                              </tr>
                            </thead>
                            <tbody className={`divide-y ${theme === 'light' ? 'divide-slate-100 text-slate-700' : 'divide-zinc-850/80 text-zinc-300'}`}>
                              {ord.items.map((it, i) => (
                                <tr key={i} className={theme === 'light' ? 'hover:bg-slate-50/60' : 'hover:bg-zinc-900/55'}>
                                  <td className="p-3 text-left">
                                    <span className={`font-bold block ${theme === 'light' ? 'text-slate-900' : 'text-zinc-100'}`}>{it.productName}</span>
                                    <span className={`text-[10px] font-mono block ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`}>ID: {it.productId}</span>
                                  </td>
                                  <td className="p-3 text-center font-mono font-medium">
                                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(it.price)}
                                  </td>
                                  <td className={`p-3 text-center font-mono font-bold ${theme === 'light' ? 'text-slate-800' : 'text-zinc-100'}`}>
                                    {it.quantity}
                                  </td>
                                  <td className={`p-3 text-right font-mono font-bold ${theme === 'light' ? 'text-blue-600' : 'text-yellow-405'}`}>
                                    {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(it.price * it.quantity)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className={`flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-[11px] pt-1 ${
                        theme === 'light' ? 'text-slate-400' : 'text-zinc-500'
                      }`}>
                        <div className="flex items-center gap-1">
                          <Calendar className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`} />
                          <span>Exact Datetime Stamp:</span>
                          <span className={`font-semibold font-mono ${theme === 'light' ? 'text-slate-600' : 'text-zinc-300'}`}>{new Date(ord.createdAt).toISOString()}</span>
                        </div>
                        {ord.status === "Cancelled" && (
                          <div className={`px-3 py-1 border rounded-lg font-bold ${
                            theme === 'light' 
                              ? 'text-rose-600 bg-rose-50 border-rose-100' 
                              : 'text-rose-450 bg-rose-500/10 border-rose-500/20'
                          }`}>
                            Refund complete. Inventory stock quantities were restored automatically.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
