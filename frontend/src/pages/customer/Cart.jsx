import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, updateCartItem, removeCartItem } from '../../api/cart';
import { checkout } from '../../api/orders';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';

const Cart = () => {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const navigate = useNavigate();

  const fetchCart = () => {
    getCart().then((r) => setCart(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCart(); }, []);

  const handleQtyChange = async (itemId, newQty) => {
    if (newQty < 1) return;
    try {
      await updateCartItem(itemId, newQty);
      fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeCartItem(itemId);
      fetchCart();
      toast.success('Item removed');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      await checkout({});
      toast.success('Order placed successfully!');
      navigate('/customer/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-8">Your Cart</h1>

      {cart.items.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <ShoppingBag size={48} className="mx-auto mb-4 opacity-30" aria-hidden="true" />
          <p>Your cart is empty</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {cart.items.map((item) => (
              <div key={item.id} className="bg-white border border-stone-200 p-4 flex items-center gap-4">
                <div className="w-16 h-16 bg-stone-50 border border-stone-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        e.target.nextElementSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <ShoppingBag
                    size={20}
                    className="text-stone-300"
                    style={item.image ? { display: 'none' } : {}}
                    aria-hidden="true"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-stone-800 text-sm truncate">{item.name}</p>
                  <p className="text-xs text-stone-400">{item.seller}</p>
                  <p className="font-bold text-sm mt-1" style={{ color: 'var(--color-amber)' }}>₹{item.price}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="w-7 h-7 border border-stone-300 flex items-center justify-center hover:border-stone-500 transition-colors"
                  >
                    <Minus size={12} aria-hidden="true" />
                  </button>
                  <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                  <button
                    onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="w-7 h-7 border border-stone-300 flex items-center justify-center hover:border-stone-500 transition-colors"
                  >
                    <Plus size={12} aria-hidden="true" />
                  </button>
                </div>
                <button
                  onClick={() => handleRemove(item.id)}
                  aria-label="Remove item from cart"
                  className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-white border border-stone-200 p-5 h-fit">
            <h2 className="font-semibold text-stone-800 mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm text-stone-600 mb-4">
              <div className="flex justify-between">
                <span>Items ({cart.items.length})</span>
                <span>₹{cart.total}</span>
              </div>
              <div className="flex justify-between text-stone-400">
                <span>Delivery</span>
                <span>Arrange with seller</span>
              </div>
            </div>
            <div className="border-t border-stone-100 pt-4 flex justify-between font-bold text-stone-800">
              <span>Total</span>
              <span style={{ color: 'var(--color-amber)' }}>₹{cart.total}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="mt-5 w-full py-2.5 bg-stone-800 hover:bg-stone-700 text-white font-medium text-sm transition-colors disabled:opacity-60"
            >
              {checkingOut ? 'Placing order…' : 'Place Order'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
