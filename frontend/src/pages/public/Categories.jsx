import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const CATEGORY_EMOJIS = {
  tailor: '🪡',
  potter: '🏺',
  cobbler: '👟',
  artisan: '🎨',
  'small-vendor': '🛒',
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/categories')
      .then((r) => setCategories(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-12">
        <div className="skeleton h-8 w-64 mx-auto mb-3" />
        <div className="skeleton h-4 w-96 max-w-full mx-auto" />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-40 border border-stone-100" />)}
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-12">
        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-muted)' }}>Categories</p>
        <h1 className="text-3xl font-semibold" style={{ color: 'var(--color-ink)' }}>Browse by Category</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--color-stone)' }}>Find the right local expert or handmade product for what you need</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white border p-6 hover:shadow-md transition-all" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 flex items-center justify-center text-3xl" style={{ background: 'var(--color-rice)' }}>
                {CATEGORY_EMOJIS[cat.slug] || '🔧'}
              </div>
              <div>
                <h2 className="font-semibold text-lg" style={{ color: 'var(--color-ink)' }}>{cat.name}</h2>
                {cat.description && <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{cat.description}</p>}
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                to={`/entrepreneurs?category=${cat.slug}`}
                className="flex-1 py-2 text-center text-sm font-medium border transition-colors hover:opacity-80"
                style={{ borderColor: 'var(--color-amber)', color: 'var(--color-amber)', background: 'var(--color-amber-bg)' }}
              >
                Find Entrepreneurs
              </Link>
              <Link
                to={`/explore?category=${cat.slug}`}
                className="flex-1 py-2 text-center text-sm font-medium border transition-colors hover:border-stone-400"
                style={{ borderColor: 'var(--color-border)', color: 'var(--color-stone)' }}
              >
                Browse Products
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;
