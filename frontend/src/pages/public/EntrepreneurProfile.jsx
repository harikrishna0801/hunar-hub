import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getEntrepreneurById } from '../../api/entrepreneurs';
import { getServices } from '../../api/services';
import { getProducts } from '../../api/products';
import { getEntrepreneurReviews } from '../../api/reviews';
import { MapPin, Star, Clock, ArrowRight } from 'lucide-react';
import ProductImage from '../../components/common/ProductImage';
import { useAuth } from '../../context/AuthContext';

const StarRating = ({ rating, count }) => (
  <div className="flex items-center gap-1.5">
    <div className="flex items-center gap-0.5">
      {[...Array(5)].map((_, i) => (
        <Star key={i} size={13} className={i < Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-stone-200 text-stone-200'} />
      ))}
    </div>
    <span className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{rating || 'New'}</span>
    {count > 0 && <span className="text-xs" style={{ color: 'var(--color-muted)' }}>({count} reviews)</span>}
  </div>
);

const TABS = ['Services', 'Products', 'Reviews'];

const EntrepreneurProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [ep, setEp] = useState(null);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState({ reviews: [], stats: {} });
  const [tab, setTab] = useState('Services');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getEntrepreneurById(id),
      getServices({ entrepreneur_id: id }),
      getProducts({ entrepreneur_id: id }),
      getEntrepreneurReviews(id),
    ]).then(([epRes, svcRes, prodRes, revRes]) => {
      setEp(epRes.data.data);
      setServices(svcRes.data.data);
      setProducts(prodRes.data.data);
      setReviews(revRes.data.data);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="skeleton h-40 mb-6" />
      <div className="grid sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-28" />)}
      </div>
    </div>
  );

  if (!ep) return (
    <div className="text-center py-20" style={{ color: 'var(--color-muted)' }}>Entrepreneur not found</div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Profile header */}
      <div className="bg-white border p-6 sm:p-8 mb-6" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold flex-shrink-0"
            style={{ background: 'var(--color-rice)', color: 'var(--color-amber)' }}>
            {ep.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>{ep.business_name}</h1>
                  {ep.is_verified && (
                    <span className="text-xs px-2 py-0.5 border" style={{ borderColor: '#059669', color: '#065f46', background: '#d1fae5' }}>
                      ✓ Verified
                    </span>
                  )}
                </div>
                <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>{ep.name}</p>
              </div>
              {user?.role === 'customer' && (
                <Link to="/customer/requests" className="px-5 py-2.5 text-sm font-medium text-white"
                  style={{ background: 'var(--color-ink)' }}>
                  Request a Service
                </Link>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-4">
              <StarRating rating={reviews.stats?.avg_rating} count={parseInt(reviews.stats?.total || 0)} />
              {ep.city && (
                <span className="flex items-center gap-1 text-sm" style={{ color: 'var(--color-muted)' }}>
                  <MapPin size={13} /> {ep.city}{ep.state ? `, ${ep.state}` : ''}
                </span>
              )}
              {ep.experience_years > 0 && (
                <span className="text-sm" style={{ color: 'var(--color-muted)' }}>
                  {ep.experience_years} years experience
                </span>
              )}
            </div>

            {ep.description && (
              <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--color-stone)', maxWidth: '600px' }}>
                {ep.description}
              </p>
            )}

            {ep.skills?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {ep.skills.map((s) => (
                  <span key={s.id} className="text-xs px-2.5 py-1 border" style={{ borderColor: 'var(--color-border)', color: 'var(--color-stone)' }}>
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex border-b mb-6" style={{ borderColor: 'var(--color-border)' }}>
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === t ? 'border-amber-500 text-amber-700' : 'border-transparent hover:border-stone-300'
            }`}
            style={{ color: tab === t ? 'var(--color-amber)' : 'var(--color-muted)' }}>
            {t} {t === 'Services' ? `(${services.length})` : t === 'Products' ? `(${products.length})` : `(${reviews.reviews.length})`}
          </button>
        ))}
      </div>

      {/* Services */}
      {tab === 'Services' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {services.length === 0 ? (
            <p className="text-sm col-span-2 text-center py-10" style={{ color: 'var(--color-muted)' }}>No services listed yet.</p>
          ) : services.map((svc) => (
            <div key={svc.id} className="bg-white border p-5" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="font-semibold text-sm" style={{ color: 'var(--color-ink)' }}>{svc.name}</p>
                  {svc.description && (
                    <p className="text-xs mt-1 leading-relaxed line-clamp-2" style={{ color: 'var(--color-muted)' }}>{svc.description}</p>
                  )}
                </div>
                <span className="font-bold text-sm flex-shrink-0" style={{ color: 'var(--color-amber)' }}>₹{svc.price}</span>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-muted)' }}>
                  <Clock size={11} /> {svc.estimated_time} {svc.estimated_time_unit}
                </span>
                {user?.role === 'customer' && svc.is_available && (
                  <Link to={`/customer/request/${svc.id}`}
                    className="text-xs px-3 py-1.5 font-medium text-white transition-opacity hover:opacity-80"
                    style={{ background: 'var(--color-ink)' }}>
                    Request
                  </Link>
                )}
                {!svc.is_available && (
                  <span className="text-xs" style={{ color: 'var(--color-muted)' }}>Unavailable</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Products */}
      {tab === 'Products' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {products.length === 0 ? (
            <p className="text-sm col-span-3 text-center py-10" style={{ color: 'var(--color-muted)' }}>No products listed yet.</p>
          ) : products.map((prod) => (
            <Link key={prod.id} to={`/products/${prod.id}`}
              className="group bg-white border overflow-hidden hover:shadow-md transition-all"
              style={{ borderColor: 'var(--color-border)' }}>
              <div className="w-full aspect-[4/3] flex items-center justify-center overflow-hidden" style={{ background: 'var(--color-rice)' }}>
                <ProductImage src={prod.primary_image} alt={prod.name} iconSize={28} />
              </div>
              <div className="p-3">
                <p className="text-sm font-medium leading-snug" style={{ color: 'var(--color-ink)' }}>{prod.name}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-bold" style={{ color: 'var(--color-amber)' }}>₹{prod.price}</span>
                  <span className="text-xs" style={{ color: 'var(--color-muted)' }}>{prod.stock_quantity} left</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Reviews */}
      {tab === 'Reviews' && (
        <div className="space-y-4">
          {reviews.reviews.length === 0 ? (
            <p className="text-sm text-center py-10" style={{ color: 'var(--color-muted)' }}>No reviews yet.</p>
          ) : reviews.reviews.map((r) => (
            <div key={r.id} className="bg-white border p-5" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: 'var(--color-rice)', color: 'var(--color-amber)' }}>
                    {r.customer_name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{r.customer_name}</p>
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={11} className={i < r.rating ? 'fill-amber-400 text-amber-400' : 'fill-stone-200 text-stone-200'} />
                      ))}
                    </div>
                  </div>
                </div>
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                  {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              {r.comment && <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--color-stone)' }}>{r.comment}</p>}
              {(r.product_name || r.service_name) && (
                <p className="text-xs mt-2" style={{ color: 'var(--color-muted)' }}>
                  {r.product_name ? `Product: ${r.product_name}` : `Service: ${r.service_name}`}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EntrepreneurProfile;
