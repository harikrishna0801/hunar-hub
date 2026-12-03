import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProductById } from '../../api/products';
import { addToCart } from '../../api/cart';
import { getEntrepreneurReviews } from '../../api/reviews';
import { ShoppingCart, Package, MapPin, Star, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    getProductById(id)
      .then((r) => {
        setProduct(r.data.data);
        return getEntrepreneurReviews(r.data.data.entrepreneur_profile_id);
      })
      .then((r) => setReviews(r.data.data.reviews.filter((rv) => rv.product_id === id)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    setImgError(false);
  }, [activeImg]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'customer') { toast.error('Only customers can add to cart'); return; }
    setAdding(true);
    try {
      await addToCart(id, qty);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="skeleton h-6 w-20 mb-6" />
      <div className="grid md:grid-cols-2 gap-10">
        <div className="skeleton aspect-square" />
        <div className="space-y-3">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-8 w-3/4" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-10 w-32" />
        </div>
      </div>
    </div>
  );

  if (!product) return <div className="text-center py-20" style={{ color: 'var(--color-muted)' }}>Product not found</div>;

  const images = product.images || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-700 mb-6 transition-colors">
        <ArrowLeft size={16} aria-hidden="true" /> Back
      </button>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Images */}
        <div>
          <div className="w-full aspect-square overflow-hidden flex items-center justify-center mb-3" style={{ background: 'var(--color-rice)' }}>
            {images.length > 0 && !imgError ? (
              <img
                src={images[activeImg]?.image_url}
                alt={product.name}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Package size={64} style={{ color: 'var(--color-border)' }} aria-hidden="true" />
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                  className="w-16 h-16 overflow-hidden border-2 transition-colors"
                  style={{ borderColor: activeImg === i ? 'var(--color-amber)' : 'var(--color-border)' }}
                >
                  <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-xs font-medium uppercase tracking-wide mb-2" style={{ color: 'var(--color-amber)' }}>{product.category_name}</p>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>{product.name}</h1>

          <Link to={`/entrepreneurs/${product.entrepreneur_profile_id}`} className="flex items-center gap-2 mt-3 text-sm text-stone-500 hover:opacity-70 transition-opacity">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'var(--color-rice)', color: 'var(--color-amber)' }}>
              {product.business_name?.[0]}
            </div>
            {product.business_name}
            {product.city && <span className="flex items-center gap-1"><MapPin size={12} aria-hidden="true" />{product.city}</span>}
          </Link>

          <p className="text-3xl font-bold mt-5" style={{ color: 'var(--color-amber)' }}>₹{product.price}</p>

          {product.description && (
            <p className="mt-4 text-sm text-stone-600 leading-relaxed">{product.description}</p>
          )}

          <div className="mt-5 flex items-center gap-2 text-sm">
            <span
              className="px-2.5 py-1 font-medium text-xs border"
              style={product.stock_quantity > 0
                ? { borderColor: '#059669', color: '#065f46', background: '#d1fae5' }
                : { borderColor: '#dc2626', color: '#991b1b', background: '#fee2e2' }}
            >
              {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of stock'}
            </span>
          </div>

          {product.stock_quantity > 0 && product.is_available && (
            <div className="mt-6 flex items-center gap-3">
              {/* Qty selector */}
              <div className="flex items-center border border-stone-300 overflow-hidden">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  aria-label="Decrease quantity"
                  className="px-3 py-2 text-stone-600 hover:bg-stone-100 transition-colors text-lg font-medium"
                >−</button>
                <span className="px-4 py-2 text-sm font-medium min-w-[2.5rem] text-center">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock_quantity, qty + 1))}
                  aria-label="Increase quantity"
                  className="px-3 py-2 text-stone-600 hover:bg-stone-100 transition-colors text-lg font-medium"
                >+</button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 text-white font-medium text-sm transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ background: 'var(--color-ink)' }}
              >
                <ShoppingCart size={16} aria-hidden="true" />
                {adding ? 'Adding…' : 'Add to Cart'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      {reviews.length > 0 && (
        <div className="mt-12">
          <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--color-ink)' }}>Reviews ({reviews.length})</h2>
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="bg-white border p-4" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-stone-700">{r.customer_name}</span>
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} className={i < r.rating ? 'text-amber-400 fill-amber-400' : 'text-stone-200 fill-stone-200'} aria-hidden="true" />
                    ))}
                  </div>
                </div>
                {r.comment && <p className="mt-2 text-sm text-stone-600">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
