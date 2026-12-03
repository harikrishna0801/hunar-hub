import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCustomerOrders, cancelOrder } from '../../api/orders';
import { ShoppingBag, ChevronDown, ChevronUp, X, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  placed: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  processing: 'bg-purple-50 text-purple-700 border-purple-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-stone-100 text-stone-500 border-stone-200',
};

const StatusBadge = ({ status }) => (
  <span className={`text-xs px-2.5 py-0.5 font-medium border capitalize ${STATUS_COLORS[status] || 'bg-stone-100 text-stone-500 border-stone-200'}`}>
    {status}
  </span>
);

const FILTERS = ['all', 'placed', 'confirmed', 'processing', 'completed', 'cancelled'];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const res = await getCustomerOrders(params);
      setOrders(res.data.data);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const handleCancel = async (orderId) => {
    if (!confirm('Cancel this order?')) return;
    try {
      await cancelOrder(orderId);
      toast.success('Order cancelled');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel this order');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">My Orders</h1>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 border text-xs font-medium capitalize transition-all ${
              filter === f
                ? 'bg-stone-800 text-white border-stone-800'
                : 'bg-white border-stone-300 text-stone-600 hover:border-stone-500'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <ShoppingBag size={48} className="mx-auto mb-3 opacity-30" aria-hidden="true" />
          <p>No orders found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border border-stone-200 overflow-hidden">
              {/* Order header */}
              <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-semibold text-stone-800 text-sm">{order.business_name}</p>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-stone-800">₹{order.total_amount}</span>
                  <StatusBadge status={order.status} />
                  {order.status === 'placed' && (
                    <button
                      onClick={() => handleCancel(order.id)}
                      aria-label="Cancel order"
                      title="Cancel order"
                      className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                    aria-label={expanded === order.id ? 'Collapse order details' : 'Expand order details'}
                    aria-expanded={expanded === order.id}
                    className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors"
                  >
                    {expanded === order.id ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {/* Order items (expanded) */}
              {expanded === order.id && (
                <div className="border-t border-stone-100 px-5 pb-5 pt-4">
                  <p className="text-xs font-medium text-stone-500 mb-3 uppercase tracking-wide">Order Items</p>
                  <div className="space-y-2">
                    {order.items?.map((item, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <div>
                          <span className="text-stone-700">{item.name}</span>
                          <span className="text-stone-400 ml-2">× {item.quantity}</span>
                        </div>
                        <span className="text-stone-600">₹{(item.unit_price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  {order.notes && (
                    <p className="mt-3 text-xs text-stone-400 bg-stone-50 p-2 border border-stone-100">
                      Note: {order.notes}
                    </p>
                  )}

                  {/* Leave review for completed orders */}
                  {order.status === 'completed' && order.items?.length > 0 && order.entrepreneur_id && (
                    <div className="mt-4 pt-4 border-t border-stone-100">
                      <p className="text-xs font-medium text-stone-500 mb-2 uppercase tracking-wide">Leave a Review</p>
                      <div className="flex flex-wrap gap-2">
                        {order.items.map((item, i) => (
                          <Link
                            key={i}
                            to={`/customer/review?entrepreneur_id=${order.entrepreneur_id}&product_id=${item.product_id}&label=${encodeURIComponent(item.name)}`}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 text-xs font-medium hover:bg-amber-100 transition-colors border border-amber-200"
                          >
                            <Star size={12} fill="currentColor" aria-hidden="true" /> Review {item.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Status timeline */}
                  <div className="mt-4 flex items-center gap-1">
                    {['placed', 'confirmed', 'processing', 'completed'].map((s, i, arr) => {
                      const statuses = ['placed', 'confirmed', 'processing', 'completed'];
                      const currentIdx = statuses.indexOf(order.status);
                      const stepIdx = statuses.indexOf(s);
                      const isDone = stepIdx <= currentIdx && order.status !== 'cancelled';
                      return (
                        <div key={s} className="flex items-center flex-1">
                          <div className={`flex flex-col items-center flex-shrink-0`}>
                            <div
                              className="w-6 h-6 border text-xs flex items-center justify-center font-bold"
                              style={isDone
                                ? { background: 'var(--color-ink)', color: '#fff', borderColor: 'var(--color-ink)' }
                                : { background: 'var(--color-rice)', color: 'var(--color-muted)', borderColor: 'var(--color-border)' }}
                            >
                              {stepIdx + 1}
                            </div>
                            <span className="text-xs mt-1 capitalize" style={{ color: isDone ? 'var(--color-amber)' : 'var(--color-muted)' }}>{s}</span>
                          </div>
                          {i < arr.length - 1 && (
                            <div
                              className="flex-1 h-0.5 mx-1 mb-4"
                              style={{ background: stepIdx < currentIdx && order.status !== 'cancelled' ? 'var(--color-amber)' : 'var(--color-border)' }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
