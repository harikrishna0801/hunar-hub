import { useState, useEffect, useCallback } from 'react';
import { getAdminOrders } from '../../api/complaints';
import { ShoppingBag, Search, ChevronDown, ChevronUp } from 'lucide-react';

const STATUS_COLORS = {
  placed: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  processing: 'bg-violet-50 text-violet-700 border-violet-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-stone-100 text-stone-500 border-stone-200',
};

const STATUSES = ['all', 'placed', 'confirmed', 'processing', 'completed', 'cancelled'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState(null);
  const LIMIT = 20;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (status !== 'all') params.status = status;
      if (search) params.search = search;
      const res = await getAdminOrders(params);
      setOrders(res.data.data.orders);
      setTotal(res.data.data.total);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [status, search, page]);

  useEffect(() => { fetchOrders(); }, [status, page]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchOrders(); };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Orders</h1>
        <span className="text-sm text-stone-400">{total} total</span>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer or entrepreneur…"
              className="w-full pl-9 pr-4 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white" />
          </div>
          <button type="submit" className="px-4 py-2.5 bg-stone-800 text-white text-sm hover:bg-stone-700 transition-colors">Search</button>
        </form>
        <div className="flex gap-1 flex-wrap">
          {STATUSES.map((s) => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className={`px-3 py-2 text-xs border capitalize transition-colors ${status === s ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-stone-100 animate-pulse" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
          <p>No orders found</p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 divide-y divide-stone-100">
          {orders.map((o) => (
            <div key={o.id}>
              <div className="flex items-center justify-between px-5 py-4 hover:bg-stone-50 cursor-pointer"
                onClick={() => setExpanded(expanded === o.id ? null : o.id)}>
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-stone-800">{o.customer_name}</p>
                      <span className="text-stone-300">→</span>
                      <p className="text-sm text-stone-600">{o.business_name}</p>
                    </div>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {o.customer_email && ` · ${o.customer_email}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-semibold text-stone-800 text-sm">₹{o.total_amount}</span>
                  <span className={`text-xs px-2.5 py-0.5 border capitalize ${STATUS_COLORS[o.status]}`}>{o.status}</span>
                  {expanded === o.id ? <ChevronUp size={15} className="text-stone-400" /> : <ChevronDown size={15} className="text-stone-400" />}
                </div>
              </div>
              {expanded === o.id && (
                <div className="px-5 pb-4 pt-0 bg-stone-50 border-t border-stone-100">
                  <div className="space-y-1 mt-3">
                    {o.items?.map((item, i) => (
                      <div key={i} className="flex justify-between text-xs text-stone-600">
                        <span>{item.name} × {item.quantity}</span>
                        <span>₹{(item.unit_price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  {o.notes && <p className="text-xs text-stone-400 mt-2 bg-white border border-stone-200 p-2">Note: {o.notes}</p>}
                  <p className="text-xs text-stone-400 mt-2 font-mono">ID: {o.id}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-5">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}
            className="px-4 py-2 border border-stone-300 text-sm text-stone-600 hover:border-stone-500 disabled:opacity-40 transition-colors">
            ← Previous
          </button>
          <span className="text-xs text-stone-400">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}
            className="px-4 py-2 border border-stone-300 text-sm text-stone-600 hover:border-stone-500 disabled:opacity-40 transition-colors">
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
