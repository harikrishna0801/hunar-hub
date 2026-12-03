import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getProducts } from '../../api/products';
import api from '../../api/axios';
import { addToCart } from '../../api/cart';
import { useAuth } from '../../context/AuthContext';
import { Search, SlidersHorizontal, Package, ShoppingCart, X } from 'lucide-react';
import ProductImage from '../../components/common/ProductImage';
import toast from 'react-hot-toast';

const PRICE_RANGES = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹500', min: '', max: '500' },
  { label: '₹500 – ₹1,000', min: '500', max: '1000' },
  { label: '₹1,000 – ₹5,000', min: '1000', max: '5000' },
  { label: 'Above ₹5,000', min: '5000', max: '' },
];

const ProductCard = ({ product, onAddToCart }) => {
  return (
    <div className="bg-white border border-stone-200 hover:border-stone-400 hover:shadow-md transition-all overflow-hidden group">
      <Link to={`/products/${product.id}`}>
        <div className="w-full aspect-[4/3] flex items-center justify-center overflow-hidden" style={{ background: 'var(--color-rice)' }}>
          <ProductImage src={product.primary_image} alt={product.name} iconSize={40} />
        </div>
      </Link>
      <div className="p-4">
        <span className="text-xs font-medium" style={{ color: 'var(--color-amber)' }}>{product.category_name}</span>
        <Link to={`/products/${product.id}`}>
          <p className="font-medium text-stone-800 text-sm mt-1 hover:opacity-70 transition-opacity line-clamp-1">
            {product.name}
          </p>
        </Link>
        <p className="text-xs text-stone-400 mt-0.5">{product.business_name}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="font-bold text-base" style={{ color: 'var(--color-amber)' }}>₹{product.price}</span>
          <button
            onClick={() => onAddToCart(product.id, product.name)}
            aria-label={`Add ${product.name} to cart`}
            className="flex items-center gap-1.5 px-3 py-1.5 text-white text-xs font-medium transition-opacity hover:opacity-90"
            style={{ background: 'var(--color-ink)' }}
          >
            <ShoppingCart size={13} aria-hidden="true" /> Add
          </button>
        </div>
        {product.stock_quantity <= 3 && product.stock_quantity > 0 && (
          <p className="text-xs mt-2" style={{ color: 'var(--color-amber)' }}>Only {product.stock_quantity} left</p>
        )}
      </div>
    </div>
  );
};

const Explore = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priceRange, setPriceRange] = useState(PRICE_RANGES[0]);
  const [sortBy, setSortBy] = useState('newest');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 24 };
      if (search) params.search = search;
      if (categoryId) params.category_id = categoryId;
      if (priceRange.min) params.min_price = priceRange.min;
      if (priceRange.max) params.max_price = priceRange.max;
      const res = await getProducts(params);
      let data = res.data.data;
      if (sortBy === 'price_asc') data = [...data].sort((a, b) => a.price - b.price);
      if (sortBy === 'price_desc') data = [...data].sort((a, b) => b.price - a.price);
      setProducts(data);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, priceRange, sortBy]);

  useEffect(() => {
    api.get('/categories').then((r) => {
      const cats = r.data.data;
      setCategories(cats);
      // Map incoming slug from URL to UUID
      const slugParam = searchParams.get('category');
      if (slugParam) {
        const match = cats.find((c) => c.slug === slugParam);
        if (match) setCategoryId(match.id);
      }
    });
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [categoryId, priceRange, sortBy]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleAddToCart = async (productId, productName) => {
    if (!user) { window.location.href = '/login'; return; }
    if (user.role !== 'customer') { toast.error('Only customers can add to cart'); return; }
    try {
      await addToCart(productId, 1);
      toast.success(`${productName} added to cart!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  const clearFilters = () => {
    setCategoryId('');
    setPriceRange(PRICE_RANGES[0]);
    setSearch('');
    setSortBy('newest');
  };

  const hasActiveFilters = categoryId || priceRange.min || priceRange.max || search;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-800 tracking-tight">Explore Products</h1>
        <p className="text-stone-500 mt-1 text-sm">Discover handmade and locally crafted products from talented entrepreneurs</p>
      </div>

      {/* Search + controls bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" />
            <label htmlFor="explore-search" className="sr-only">Search handmade products</label>
            <input
              id="explore-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search handmade products…"
              className="w-full pl-9 pr-4 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
            />
          </div>
          <button type="submit" className="px-4 py-2.5 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors">
            Search
          </button>
        </form>
        <div className="flex gap-2">
          <label htmlFor="explore-sort" className="sr-only">Sort products</label>
          <select
            id="explore-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            className={`flex items-center gap-2 px-3 py-2.5 border text-sm font-medium transition-colors ${
              showFilters || hasActiveFilters
                ? 'border-amber-400 bg-amber-50 text-amber-700'
                : 'border-stone-300 text-stone-600 hover:border-stone-500'
            }`}
          >
            <SlidersHorizontal size={15} aria-hidden="true" /> Filters
            {hasActiveFilters && (
              <span className="w-4 h-4 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center">
                !
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-white border border-stone-200 p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-stone-800 text-sm">Filters</h3>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-rose-500 hover:underline">
                <X size={12} aria-hidden="true" /> Clear all
              </button>
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Category */}
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase tracking-widest mb-3">Category</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setCategoryId('')}
                  className={`px-3 py-1.5 text-xs border transition-colors ${
                    !categoryId ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'
                  }`}
                >
                  All
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategoryId(c.id)}
                    className={`px-3 py-1.5 text-xs border transition-colors ${
                      categoryId === c.id ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
            {/* Price range */}
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase tracking-widest mb-3">Price Range</p>
              <div className="flex flex-wrap gap-2">
                {PRICE_RANGES.map((pr) => (
                  <button
                    key={pr.label}
                    onClick={() => setPriceRange(pr)}
                    className={`px-3 py-1.5 text-xs border transition-colors ${
                      priceRange.label === pr.label ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'
                    }`}
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category quick-pills (always visible) */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        <button
          onClick={() => setCategoryId('')}
          className={`flex-shrink-0 px-4 py-2 text-sm border transition-colors ${
            !categoryId ? 'bg-stone-800 text-white border-stone-800' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
          }`}
        >
          All Products
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoryId(c.id === categoryId ? '' : c.id)}
            className={`flex-shrink-0 px-4 py-2 text-sm border transition-colors ${
              categoryId === c.id ? 'bg-stone-800 text-white border-stone-800' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Results count */}
      {!loading && (
        <p className="text-sm text-stone-400 mb-4">
          {products.length} product{products.length !== 1 ? 's' : ''} found
        </p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="skeleton h-56 border border-stone-100" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 text-stone-400">
          <Package size={56} className="mx-auto mb-4 opacity-30" aria-hidden="true" />
          <p className="text-lg font-medium text-stone-600">No products found</p>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="mt-3 text-sm hover:underline" style={{ color: 'var(--color-amber)' }}>
              Clear filters and try again
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onAddToCart={handleAddToCart} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Explore;
