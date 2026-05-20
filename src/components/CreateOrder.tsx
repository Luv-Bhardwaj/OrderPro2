import { useState, useEffect, FormEvent } from "react";
import { 
  ShoppingCart, 
  Trash2, 
  Search, 
  Info, 
  CheckCircle, 
  AlertCircle,
  TrendingDown,
  User,
  Mail,
  FileSpreadsheet
} from "lucide-react";
import { Product, OrderItem } from "../types";
import { useTheme } from "./ThemeContext";

interface CreateOrderProps {
  products: Product[];
  onOrderSuccess: () => void;
  setActiveTab: (tab: string) => void;
  placedOrder: any | null;
  setPlacedOrder: (order: any | null) => void;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function CreateOrder({ 
  products, 
  onOrderSuccess, 
  setActiveTab,
  placedOrder,
  setPlacedOrder
}: CreateOrderProps) {
  const { theme } = useTheme();
  // Customer Details Form State
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");

  // Product Selector list
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Filter products that have at least some availability or list them all with disabled states
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: Product) => {
    setErrorMsg("");
    if (product.stock === 0) {
      setErrorMsg(`Product "${product.name}" is completely out of stock.`);
      return;
    }

    const existingItemIdx = cart.findIndex(item => item.product.id === product.id);

    if (existingItemIdx > -1) {
      const currentQty = cart[existingItemIdx].quantity;
      if (currentQty >= product.stock) {
        setErrorMsg(`Cannot add more "${product.name}". Only ${product.stock} units are currently available inside the warehouse.`);
        return;
      }
      const updatedCart = [...cart];
      updatedCart[existingItemIdx].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, qty: number) => {
    setErrorMsg("");
    const item = cart.find(i => i.product.id === productId);
    if (!item) return;

    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }

    if (qty > item.product.stock) {
      setErrorMsg(`Only ${item.product.stock} units are available for "${item.product.name}".`);
      return;
    }

    setCart(cart.map(i => i.product.id === productId ? { ...i, quantity: qty } : i));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const orderTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setPlacedOrder(null);

    if (!customerName.trim() || !customerEmail.trim()) {
      setErrorMsg("Please fill in customer credentials (name and email).");
      return;
    }

    if (cart.length === 0) {
      setErrorMsg("Your order cart is empty. Please select products from the left catalog.");
      return;
    }

    // Double check quantities to be extra safe client-side
    for (const item of cart) {
      if (item.quantity > item.product.stock) {
        setErrorMsg(`Cannot place order. Requested quantity for "${item.product.name}" (${item.quantity}) exceeds available stock (${item.product.stock}).`);
        return;
      }
    }

    setLoading(true);

    try {
      const payload = {
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        }))
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        setPlacedOrder(data);
        setCart([]); // Clear cart
        setCustomerName("");
        setCustomerEmail("");
        onOrderSuccess(); // Trigger parent catalog fresh fetch to sync stock count lists
      } else {
        setErrorMsg(data.error || "An error occurred while creating order.");
      }
    } catch (err: any) {
      setErrorMsg("Failed to connect to order server.");
    } finally {
      setLoading(false);
    }
  };

  // Render Successful State Screen
  if (placedOrder) {
    return (
      <div className={`border rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto text-center space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 transition-colors duration-200 ${
        theme === 'light' ? 'bg-white border-slate-200 text-slate-800' : 'bg-zinc-900 border-zinc-800 text-zinc-100'
      }`}>
        <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center border ${
          theme === 'light' ? 'bg-blue-50 border-blue-105 text-blue-600' : 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20'
        }`}>
          <CheckCircle className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h3 className={`text-lg font-bold tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Order Placed Successfully!</h3>
          <p className={`text-xs max-w-md mx-auto ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>
            Order has been authorized and stock was automatically deducted from the warehouses.
          </p>
        </div>

        {/* Order Card overview */}
        <div className={`rounded-xl p-5 text-left border divide-y space-y-4 ${
          theme === 'light' ? 'bg-slate-50 border-slate-200 divide-slate-150' : 'bg-zinc-950 border-zinc-805 divide-zinc-850'
        }`}>
          <div className="grid grid-cols-2 gap-4 pb-4">
            <div>
              <span className={`text-[10px] block font-mono ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`}>ORDER ID</span>
              <span className={`text-xs font-mono font-bold ${theme === 'light' ? 'text-slate-700' : 'text-zinc-300'}`}>{placedOrder.id}</span>
            </div>
            <div className="text-right">
              <span className={`text-[10px] block ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`}>DATE PLACED</span>
              <span className={`text-xs ${theme === 'light' ? 'text-slate-550' : 'text-zinc-400'}`}>{new Date(placedOrder.createdAt).toLocaleString()}</span>
            </div>
          </div>

          <div className="py-4">
            <span className={`text-[10px] block mb-1 ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`}>CUSTOMER</span>
            <span className={`text-xs font-bold block ${theme === 'light' ? 'text-slate-900' : 'text-zinc-100'}`}>{placedOrder.customerName}</span>
            <span className={`text-xs ${theme === 'light' ? 'text-slate-550' : 'text-zinc-400'}`}>{placedOrder.customerEmail}</span>
          </div>

          <div className="py-4 space-y-2">
            <span className={`text-[10px] block ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`}>ITEMS REGISTERED</span>
            {placedOrder.items.map((item: any, i: number) => (
              <div key={i} className="flex justify-between items-center text-xs">
                <span className={`font-medium ${theme === 'light' ? 'text-slate-605' : 'text-zinc-300'}`}>{item.productName} (x{item.quantity})</span>
                <span className={`font-mono font-semibold ${theme === 'light' ? 'text-blue-600' : 'text-yellow-405'}`}>
                  {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 flex justify-between items-center font-bold">
            <span className={`text-xs uppercase tracking-wider ${theme === 'light' ? 'text-slate-400' : 'text-zinc-550'}`}>TOTAL AMOUNT PAID</span>
            <span className={`text-base font-mono font-extrabold ${theme === 'light' ? 'text-blue-600' : 'text-yellow-400'}`}>
              {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(placedOrder.totalAmount)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            id="view-orders-history-shortcut"
            onClick={() => setActiveTab("orders-list")}
            className={`px-4 py-2 text-xs font-bold transition-all rounded-lg cursor-pointer border ${
              theme === 'light' ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200/85' : 'bg-zinc-800 hover:bg-zinc-750 text-zinc-300 border-zinc-700'
            }`}
          >
            View Order History
          </button>
          <button
            id="create-another-order-shortcut"
            onClick={() => setPlacedOrder(null)}
            className={`px-4 py-2 text-xs font-bold transition-all rounded-lg cursor-pointer shadow-md ${
              theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-yellow-400 hover:bg-yellow-300 text-black'
            }`}
          >
            Create New Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 lg:grid-cols-5 gap-6 text-left transition-colors duration-200 ${theme === 'light' ? 'text-slate-800' : 'text-zinc-101'}`}>
      {/* Product Selection side */}
      <div className="lg:col-span-3 space-y-4">
        <div className={`border rounded-xl p-5 space-y-4 shadow-sm transition-colors duration-200 ${
          theme === 'light' ? 'bg-white border-slate-205' : 'bg-zinc-900 border-zinc-800'
        }`}>
          <div className={`flex items-center justify-between pb-2 border-b ${theme === 'light' ? 'border-slate-100' : 'border-zinc-800'}`}>
            <h3 className={`text-sm font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Select Products</h3>
            <span className={`text-[10px] font-mono ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`}>Click item list to append</span>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              id="shopping-search-input"
              type="text"
              placeholder="Search product inventory to add..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full border rounded-lg pl-9 pr-4 py-2.5 text-xs transition-colors focus:outline-none transition-all font-sans ${
                theme === 'light' 
                  ? 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-600 focus:bg-white placeholder-slate-405' 
                  : 'bg-zinc-950 border-zinc-800 text-zinc-100 focus:border-yellow-400 focus:bg-zinc-950 placeholder-zinc-550'
              }`}
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[500px] overflow-y-auto pr-1">
            {filteredProducts.length === 0 ? (
              <div className={`col-span-full border border-dashed rounded-lg p-12 text-center text-xs font-medium ${
                theme === 'light' ? 'border-slate-200 text-slate-400 bg-slate-50/50' : 'border-zinc-855 text-zinc-500'
              }`}>
                No products matching query.
              </div>
            ) : (
              filteredProducts.map(p => {
                const isOutOfStock = p.stock === 0;
                const cartQty = cart.find(i => i.product.id === p.id)?.quantity || 0;
                const activeStock = p.stock - cartQty;

                return (
                  <div 
                    key={p.id}
                    id={`catalog-card-${p.id}`}
                    onClick={() => { if (!isOutOfStock && activeStock > 0) addToCart(p); }}
                    className={`border p-3.5 rounded-lg text-left transition-all ${
                      isOutOfStock || activeStock <= 0
                        ? (theme === 'light' ? "bg-slate-100 border-slate-150 opacity-45 cursor-not-allowed text-slate-400" : "bg-zinc-950/40 border-zinc-850 opacity-50 cursor-not-allowed") 
                        : (theme === 'light' ? "bg-slate-50 border-slate-205 hover:border-blue-500 hover:bg-white cursor-pointer hover:shadow-md group" : "bg-zinc-950 border-zinc-800 hover:border-yellow-400/50 cursor-pointer hover:shadow-lg group")
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1">
                      <span className={`text-[9px] border px-1.5 py-0.5 rounded font-bold ${
                        theme === 'light' ? 'text-blue-600 bg-blue-50 border-blue-100' : 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
                      }`}>
                        {p.category}
                      </span>
                      <span className={`text-[10px] font-mono font-bold leading-none ${
                        isOutOfStock || activeStock === 0 
                          ? "text-rose-500" 
                          : activeStock < 5 
                          ? "text-amber-500 animate-pulse font-extrabold" 
                          : (theme === 'light' ? 'text-slate-400' : 'text-zinc-550')
                      }`}>
                        {isOutOfStock ? "Out Of Stock" : activeStock === 0 ? "Warehouse Limit" : `${activeStock} available`}
                      </span>
                    </div>

                    <h4 className={`mt-2 text-xs font-bold line-clamp-1 ${theme === 'light' ? 'text-slate-900 group-hover:text-blue-600' : 'text-white'}`}>{p.name}</h4>
                    <span className={`text-[10px] font-mono ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`}>SKU: {p.sku}</span>

                    <div className="mt-4 flex items-center justify-between">
                      <span className={`text-xs font-mono font-bold ${theme === 'light' ? 'text-blue-605' : 'text-yellow-450'}`}>
                        {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(p.price)}
                      </span>
                      <div className={`text-[10px] font-bold group-hover:underline ${theme === 'light' ? 'text-blue-600' : 'text-yellow-400'}`}>
                        {!isOutOfStock && activeStock > 0 ? "+ Add to order" : ""}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Cart Summary & Placement */}
      <div className="lg:col-span-2 space-y-4">
        <form onSubmit={handlePlaceOrder} className={`border rounded-xl p-5 sm:p-6 shadow-md space-y-4 flex flex-col justify-between transition-colors duration-200 ${
          theme === 'light' ? 'bg-white border-slate-205 shadow-xs' : 'bg-zinc-900 border-zinc-800 shadow-md'
        }`}>
          <div>
            <h3 className={`text-sm font-bold mb-4 flex items-center gap-1.5 pb-2 border-b ${
              theme === 'light' ? 'text-slate-900 border-slate-100' : 'text-white border-zinc-800'
            }`}>
              <ShoppingCart className={`w-4 h-4 ${theme === 'light' ? 'text-blue-600' : 'text-yellow-400'}`} />
              Order Configuration Details
            </h3>

            {errorMsg && (
              <div className="text-xs bg-rose-500/10 border border-rose-500/20 text-rose-455 p-3 rounded-lg flex items-center gap-2 mb-4 animate-pulse">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Customer form fields */}
            <div className={`space-y-3 mb-5 pb-5 border-b ${theme === 'light' ? 'border-slate-100' : 'border-zinc-800'}`}>
              <div className="space-y-1">
                <label className={`text-[10px] uppercase tracking-wider font-bold flex items-center gap-1 ${
                  theme === 'light' ? 'text-slate-500' : 'text-zinc-350'
                }`}>
                  <User className="w-3 h-3 text-zinc-400" />
                  Customer Name
                </label>
                <input
                  id="order-cust-name-input"
                  type="text"
                  required
                  placeholder="e.g. Johnathan Smith"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all font-sans ${
                    theme === 'light' 
                      ? 'bg-slate-50 border-slate-200 text-slate-805 focus:border-blue-600 focus:bg-white placeholder-slate-400' 
                      : 'bg-zinc-950 border-zinc-805 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950 placeholder-zinc-550'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className={`text-[10px] uppercase tracking-wider font-bold flex items-center gap-1 ${
                  theme === 'light' ? 'text-slate-500' : 'text-zinc-350'
                }`}>
                  <Mail className="w-3 h-3 text-zinc-400" />
                  Customer Email Address
                </label>
                <input
                  id="order-cust-email-input"
                  type="email"
                  required
                  placeholder="e.g. jsmith@corporate.org"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className={`w-full border rounded-lg p-2.5 text-xs transition-colors focus:outline-none transition-all ${
                    theme === 'light' 
                      ? 'bg-slate-50 border-slate-200 text-slate-805 focus:border-blue-600 focus:bg-white placeholder-slate-400' 
                      : 'bg-zinc-950 border-zinc-805 text-zinc-150 focus:border-yellow-400 focus:bg-zinc-950 placeholder-zinc-550'
                  }`}
                />
              </div>
            </div>

            {/* Cart products itemization */}
            <div className="space-y-3">
              <span className={`text-[10px] uppercase tracking-wider font-bold block ${
                theme === 'light' ? 'text-slate-500' : 'text-zinc-400'
              }`}>Selected Line Items</span>

              {cart.length === 0 ? (
                <div className={`border border-dashed rounded-lg p-6 text-center text-xs font-semibold ${
                  theme === 'light' ? 'bg-slate-50 border-slate-150 text-slate-400' : 'bg-zinc-950/30 border-zinc-800 text-zinc-500'
                }`}>
                  Your cart is currently empty. Please select products from the catalog.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[224px] overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.product.id} className={`border rounded-lg p-3 flex justify-between items-center text-xs ${
                      theme === 'light' ? 'bg-slate-50 border-slate-150 text-slate-805' : 'bg-zinc-950 border-zinc-850 text-zinc-100'
                    }`}>
                      <div className="space-y-0.5 max-w-[55%]">
                        <h5 className={`font-bold line-clamp-1 text-left ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>{item.product.name}</h5>
                        <div className={`flex gap-1.5 text-[10px] font-mono ${theme === 'light' ? 'text-slate-400' : 'text-zinc-400'}`}>
                          <span className="font-semibold">{item.product.sku}</span>
                          <span>•</span>
                          <span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(item.product.price)} each</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className={`flex items-center border rounded overflow-hidden shadow-xs ${
                          theme === 'light' ? 'border-slate-200 bg-white' : 'border-zinc-800 bg-zinc-900'
                        }`}>
                          <button
                            id={`qty-dec-${item.product.id}`}
                            type="button"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className={`px-2 py-1 font-bold transition-colors ${
                              theme === 'light' ? 'text-slate-500 hover:bg-slate-100' : 'text-zinc-405 hover:bg-zinc-800 hover:text-white'
                            }`}
                          >
                            -
                          </button>
                          <span className={`px-2 py-0.5 font-mono font-bold text-xs w-7 text-center ${
                            theme === 'light' ? 'text-slate-800' : 'text-zinc-150'
                          }`}>
                            {item.quantity}
                          </span>
                          <button
                            id={`qty-inc-${item.product.id}`}
                            type="button"
                            disabled={item.quantity >= item.product.stock}
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className={`px-2 py-1 font-bold transition-colors ${
                              item.quantity >= item.product.stock ? 'opacity-30 cursor-not-allowed' : ''
                            } ${
                              theme === 'light' ? 'text-slate-500 hover:bg-slate-100' : 'text-zinc-405 hover:bg-zinc-800 hover:text-white'
                            }`}
                          >
                            +
                          </button>
                        </div>

                        <button
                          id={`cart-remove-${item.product.id}`}
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          className={`p-1 transition-colors cursor-pointer ${
                            theme === 'light' ? 'text-slate-400 hover:text-rose-500' : 'text-zinc-500 hover:text-rose-400'
                          }`}
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className={`pt-4 border-t space-y-4 ${theme === 'light' ? 'border-slate-100' : 'border-zinc-800'}`}>
            <div className={`flex justify-between items-center text-xs ${theme === 'light' ? 'text-slate-500' : 'text-zinc-405'}`}>
              <span className="font-medium">Subtotal Amount</span>
              <span className={`font-mono font-bold ${theme === 'light' ? 'text-slate-700' : 'text-zinc-200'}`}>
                {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(orderTotal)}
              </span>
            </div>
            
            <div className={`flex justify-between items-center text-sm font-bold border-t border-dashed pt-2.5 ${
              theme === 'light' ? 'text-slate-900 border-slate-205' : 'text-white border-zinc-800'
            }`}>
              <span>TOTAL ORDER SUM</span>
              <span className={`font-mono text-lg font-extrabold ${theme === 'light' ? 'text-blue-600' : 'text-yellow-400'}`}>
                {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(orderTotal)}
              </span>
            </div>

            <button
              id="submit-order-placement-btn"
              type="submit"
              disabled={loading || cart.length === 0}
              className={`w-full py-3.5 rounded-lg text-xs tracking-wider uppercase font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer select-none border-2 ${
                cart.length === 0 || loading 
                  ? "bg-zinc-800 text-zinc-500 border-zinc-700/50 cursor-not-allowed" 
                  : theme === 'light'
                  ? "bg-slate-900 hover:bg-black text-white border-slate-950 shadow-md hover:shadow-lg"
                  : "bg-zinc-950 hover:bg-zinc-900 text-yellow-500 border-yellow-500 shadow-lg shadow-yellow-500/5 hover:text-yellow-400"
              }`}
            >
              {loading ? "Authorizing Warehouse Stock..." : "Authorize Stock & Capture Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
