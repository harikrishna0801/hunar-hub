import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { getEntrepreneurs } from '../../api/entrepreneurs';
import { getProducts } from '../../api/products';
import ProductImage from '../../components/common/ProductImage';
import { Star, MapPin, ArrowRight, Scissors, ShoppingBag, Users, MessageSquare } from 'lucide-react';

const CATEGORY_META = {
  tailor:        { emoji: '🪡', color: '#fef9f0', label: 'Tailor' },
  potter:        { emoji: '🏺', color: '#f5f0ea', label: 'Potter' },
  cobbler:       { emoji: '👟', color: '#f0ede8', label: 'Cobbler' },
  artisan:       { emoji: '🎨', color: '#f5f0f0', label: 'Artisan' },
  'small-vendor':{ emoji: '🛒', color: '#f0f5ee', label: 'Vendor' },
};

const SkeletonCard = () => (
  <div className="skeleton h-48 border border-stone-100" />
);

const StatItem = ({ value, label }) => (
  <div className="text-center">
    <p className="text-3xl font-bold mb-1" style={{ color: 'var(--color-ink)', fontFamily: 'var(--font-serif)' }}>
      {value}
    </p>
    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{label}</p>
  </div>
);

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [entrepreneurs, setEntrepreneurs] = useState([]);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/categories').then((r) => setCategories(r.data.data)),
      getEntrepreneurs({ limit: 4, page: 1 }).then((r) => setEntrepreneurs(r.data.data.slice(0, 4))),
      getProducts({ limit: 4 }).then((r) => setProducts(r.data.data.slice(0, 4))),
      api.get('/stats/platform').catch(() => null).then((r) => {
        if (r?.data?.data) setStats(r.data.data);
      }),
    ]).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* ── Hero ──────────────────────────────────────────── */}
      <section style={{ background: 'var(--color-rice)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest mb-6" style={{ color: 'var(--color-muted)' }}>
              Local Craft Marketplace
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl leading-tight mb-6" style={{ color: 'var(--color-ink)', fontStyle: 'italic' }}>
              Discover Local Craft.<br />
              Support Local Talent.
            </h1>
            <p className="text-lg mb-10 leading-relaxed" style={{ color: 'var(--color-stone)', maxWidth: '520px' }}>
              Connect directly with skilled micro-entrepreneurs — tailors, potters, cobblers, artisans, and more — in your city.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/entrepreneurs"
                className="flex items-center gap-2 px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
                style={{ background: 'var(--color-ink)' }}
              >
                Find Entrepreneurs <ArrowRight size={15} />
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-2 px-6 py-3 text-sm font-medium border transition-colors hover:border-stone-500"
                style={{ borderColor: 'var(--color-border)', color: 'var(--color-stone)' }}
              >
                Become an Entrepreneur
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-muted)' }}>Browse by Category</p>
            <h2 className="text-2xl font-semibold" style={{ color: 'var(--color-ink)' }}>What are you looking for?</h2>
          </div>
          <Link to="/categories" className="text-sm flex items-center gap-1 hover:opacity-70 transition-opacity" style={{ color: 'var(--color-stone)' }}>
            All categories <ArrowRight size={13} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(categories.length > 0 ? categories : Object.keys(CATEGORY_META).map((slug, i) => ({ id: i, name: CATEGORY_META[slug].label, slug }))).map((cat) => {
            const meta = CATEGORY_META[cat.slug] || { emoji: '🔧', color: '#f5f0ea' };
            return (
              <Link
                key={cat.id || cat.slug}
                to={`/entrepreneurs?category=${cat.slug}`}
                className="group flex flex-col items-center text-center p-6 border transition-all hover:shadow-md"
                style={{ borderColor: 'var(--color-border)', background: meta.color }}
              >
                <span className="text-4xl mb-3 group-hover:scale-110 transition-transform inline-block">{meta.emoji}</span>
                <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{cat.name}</p>
                {cat.description && <p className="text-xs mt-1 line-clamp-1" style={{ color: 'var(--color-muted)' }}>{cat.description}</p>}
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Featured Entrepreneurs ───────────────────────── */}
      <section style={{ background: 'var(--color-rice)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-muted)' }}>Top Rated</p>
              <h2 className="text-2xl font-semibold" style={{ color: 'var(--color-ink)' }}>Featured Entrepreneurs</h2>
            </div>
            <Link to="/entrepreneurs" className="text-sm flex items-center gap-1 hover:opacity-70 transition-opacity" style={{ color: 'var(--color-stone)' }}>
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? [...Array(4)].map((_, i) => <SkeletonCard key={i} />) :
            entrepreneurs.length === 0 ? (
              <div className="col-span-4 text-center py-12" style={{ color: 'var(--color-muted)' }}>
                <p>No verified entrepreneurs yet. <Link to="/register" className="underline" style={{ color: 'var(--color-amber)' }}>Be the first!</Link></p>
              </div>
            ) : entrepreneurs.map((ep) => (
              <Link key={ep.id} to={`/entrepreneurs/${ep.id}`}
                className="group bg-white border p-5 transition-all hover:shadow-lg"
                style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0"
                    style={{ background: 'var(--color-rice)', color: 'var(--color-amber)' }}>
                    {ep.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: 'var(--color-ink)' }}>{ep.business_name}</p>
                    {ep.primary_category && <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{ep.primary_category}</p>}
                  </div>
                </div>
                <p className="text-xs line-clamp-2 mb-3" style={{ color: 'var(--color-stone)' }}>{ep.description || 'Local artisan and craftsperson.'}</p>
                <div className="flex items-center justify-between text-xs" style={{ color: 'var(--color-muted)' }}>
                  {ep.city && <span className="flex items-center gap-1"><MapPin size={10} /> {ep.city}</span>}
                  <span className="flex items-center gap-1" style={{ color: 'var(--color-amber)' }}>
                    <Star size={10} fill="currentColor" />
                    {ep.avg_rating || 'New'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-muted)' }}>Handmade & Local</p>
            <h2 className="text-2xl font-semibold" style={{ color: 'var(--color-ink)' }}>Handpicked Products</h2>
          </div>
          <Link to="/explore" className="text-sm flex items-center gap-1 hover:opacity-70 transition-opacity" style={{ color: 'var(--color-stone)' }}>
            Browse all <ArrowRight size={13} />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? [...Array(4)].map((_, i) => <SkeletonCard key={i} />) :
          products.length === 0 ? (
            <div className="col-span-4 text-center py-12" style={{ color: 'var(--color-muted)' }}>
              <p>No products listed yet.</p>
            </div>
          ) : products.map((p) => (
            <Link key={p.id} to={`/products/${p.id}`}
              className="group bg-white border overflow-hidden transition-all hover:shadow-lg"
              style={{ borderColor: 'var(--color-border)' }}>
              <div className="w-full aspect-[4/3] flex items-center justify-center overflow-hidden"
                style={{ background: 'var(--color-rice)' }}>
                <ProductImage src={p.primary_image} alt={p.name} />
              </div>
              <div className="p-4">
                <p className="text-xs mb-1" style={{ color: 'var(--color-muted)' }}>{p.category_name}</p>
                <p className="text-sm font-medium leading-snug" style={{ color: 'var(--color-ink)' }}>{p.name}</p>
                <p className="text-sm font-bold mt-2" style={{ color: 'var(--color-amber)' }}>₹{p.price}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────── */}
      <section style={{ background: 'var(--color-rice)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--color-muted)' }}>Simple Process</p>
            <h2 className="text-2xl font-semibold" style={{ color: 'var(--color-ink)' }}>How HunarHub Works</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { n: '01', icon: <Users size={22} />, title: 'Discover', desc: 'Browse verified local entrepreneurs by category, skill, or location.' },
              { n: '02', icon: <Scissors size={22} />, title: 'Request or Buy', desc: 'Book a service or add handmade products to your cart.' },
              { n: '03', icon: <ShoppingBag size={22} />, title: 'Connect', desc: 'The entrepreneur confirms and completes your request or order.' },
              { n: '04', icon: <MessageSquare size={22} />, title: 'Review', desc: 'Share your experience and help others discover great talent.' },
            ].map(({ n, icon, title, desc }) => (
              <div key={n} className="text-center">
                <div className="text-xs font-bold mb-3" style={{ color: 'var(--color-muted)' }}>{n}</div>
                <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border"
                  style={{ borderColor: 'var(--color-border)', color: 'var(--color-stone)', background: 'white' }}>
                  {icon}
                </div>
                <p className="font-semibold text-sm mb-2" style={{ color: 'var(--color-ink)' }}>{title}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--color-muted)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Platform Stats (real data) ───────────────────── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--color-muted)' }}>Platform Impact</p>
          <h2 className="text-2xl font-semibold" style={{ color: 'var(--color-ink)' }}>Growing Together</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats ? (
            <>
              <StatItem value={stats.entrepreneurs?.verified || 0} label="Verified Entrepreneurs" />
              <StatItem value={stats.products?.total_products || 0} label="Products Listed" />
              <StatItem value={stats.orders?.completed_orders || 0} label="Completed Orders" />
              <StatItem value={stats.reviews?.platform_avg_rating || '—'} label="Average Rating" />
            </>
          ) : (
            [...Array(4)].map((_, i) => <div key={i} className="skeleton h-16 mx-auto w-32" />)
          )}
        </div>
      </section>

      {/* ── Entrepreneur CTA ─────────────────────────────── */}
      <section style={{ background: 'var(--color-ink)', color: 'white' }} className="py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>
            For Entrepreneurs
          </p>
          <h2 className="font-serif italic text-3xl sm:text-4xl mb-5 leading-snug">
            Share your craft with the world.
          </h2>
          <p className="text-sm mb-8 leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)', maxWidth: '500px', margin: '0 auto 2rem' }}>
            Join HunarHub and get a free digital storefront to showcase your skills, list your services and products, and connect with customers in your city.
          </p>
          <Link to="/register"
            className="inline-flex items-center gap-2 px-7 py-3 text-sm font-medium border transition-opacity hover:opacity-80"
            style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'white' }}>
            Start for Free <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
