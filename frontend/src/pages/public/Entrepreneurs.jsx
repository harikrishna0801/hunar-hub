import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getEntrepreneurs } from '../../api/entrepreneurs';
import api from '../../api/axios';
import { Star, MapPin, Search, SlidersHorizontal, X, Briefcase } from 'lucide-react';

const CATEGORY_EMOJIS = {
  tailor: '🪡', potter: '🏺', cobbler: '👟', artisan: '🎨', 'small-vendor': '🛒',
};

const EntrepreneurCard = ({ ep }) => (
  <Link
    to={`/entrepreneurs/${ep.id}`}
    className="group bg-white border border-stone-200 hover:border-stone-400 hover:shadow-lg transition-all duration-300 overflow-hidden block"
  >
    <div className="p-6">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700 font-bold text-xl flex-shrink-0">
          {ep.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-stone-800 text-sm leading-snug">{ep.business_name}</p>
            {ep.is_verified && (
              <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">✓ Verified</span>
            )}
          </div>
          <p className="text-xs text-stone-400 mt-0.5">{ep.name}</p>
          {ep.primary_category && (
            <span className="inline-block mt-1.5 text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-100">
              {ep.primary_category}
            </span>
          )}
        </div>
      </div>

      {ep.description && (
        <p className="text-xs text-stone-500 mt-3 line-clamp-2 leading-relaxed">{ep.description}</p>
      )}

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-stone-100">
        <div className="flex items-center gap-3 text-xs text-stone-400">
          {ep.city && (
            <span className="flex items-center gap-1">
              <MapPin size={11} /> {ep.city}
            </span>
          )}
          {ep.starting_price && (
            <span className="flex items-center gap-1">
              <Briefcase size={11} /> from ₹{ep.starting_price}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-amber-500">
          <Star size={12} fill="currentColor" />
          <span className="text-xs font-medium text-stone-600">
            {ep.avg_rating || 'New'} <span className="text-stone-400">({ep.total_reviews || 0})</span>
          </span>
        </div>
      </div>
    </div>
  </Link>
);

const Entrepreneurs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [entrepreneurs, setEntrepreneurs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Filter state driven by URL params
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [skill, setSkill] = useState(searchParams.get('skill') || '');

  const fetchEntrepreneurs = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (city) params.city = city;
      if (category) params.category = category;
      if (skill) params.skill = skill;
      const res = await getEntrepreneurs(params);
      setEntrepreneurs(res.data.data);
    } catch {
      setEntrepreneurs([]);
    } finally {
      setLoading(false);
    }
  }, [search, city, category, skill]);

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data.data));
  }, []);

  // Load skills for selected category
  useEffect(() => {
    if (category) {
      const cat = categories.find((c) => c.slug === category);
      if (cat) {
        api.get(`/categories/${cat.id}/skills`).then((r) => setSkills(r.data.data));
      }
    } else {
      setSkills([]);
      setSkill('');
    }
  }, [category, categories]);

  // Re-fetch when filters change
  useEffect(() => { fetchEntrepreneurs(); }, [category, city, skill]);

  // Keep the URL query string in sync with filter state, so it's shareable/bookmarkable
  // and survives a refresh.
  useEffect(() => {
    const next = {};
    if (search) next.search = search;
    if (city) next.city = city;
    if (category) next.category = category;
    if (skill) next.skill = skill;
    setSearchParams(next, { replace: true });
  }, [search, city, category, skill]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEntrepreneurs();
  };

  const clearFilters = () => {
    setSearch(''); setCity(''); setCategory(''); setSkill('');
    setSearchParams({});
  };

  const hasFilters = search || city || category || skill;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-800 tracking-tight">Local Entrepreneurs</h1>
        <p className="text-stone-500 mt-1 text-sm">Discover skilled craftspeople and service providers in your area</p>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search by name or business…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
          />
        </div>
        <input
          type="text"
          placeholder="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="px-4 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 w-full sm:w-36 bg-white"
        />
        <button type="submit" className="px-5 py-2.5 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors">
          Search
        </button>
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 border text-sm transition-colors ${hasFilters ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-stone-300 text-stone-600 hover:border-stone-500'}`}
        >
          <SlidersHorizontal size={14} /> Filters {hasFilters && <span className="w-4 h-4 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center">!</span>}
        </button>
      </form>

      {/* Filter panel */}
      {showFilters && (
        <div className="border border-stone-200 bg-white p-5 mb-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-widest">Filters</p>
            {hasFilters && <button onClick={clearFilters} className="text-xs text-rose-500 flex items-center gap-1 hover:underline"><X size={11} /> Clear all</button>}
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Category */}
            <div>
              <p className="text-xs font-medium text-stone-500 mb-2">Category</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setCategory('')}
                  className={`px-3 py-1.5 text-xs border transition-colors ${!category ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'}`}>
                  All
                </button>
                {categories.map((c) => (
                  <button key={c.id} onClick={() => setCategory(c.slug)}
                    className={`px-3 py-1.5 text-xs border transition-colors ${category === c.slug ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'}`}>
                    {CATEGORY_EMOJIS[c.slug] || ''} {c.name}
                  </button>
                ))}
              </div>
            </div>
            {/* Skill */}
            {skills.length > 0 && (
              <div>
                <p className="text-xs font-medium text-stone-500 mb-2">Skill</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setSkill('')}
                    className={`px-3 py-1.5 text-xs border transition-colors ${!skill ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'}`}>
                    All Skills
                  </button>
                  {skills.map((s) => (
                    <button key={s.id} onClick={() => setSkill(s.name)}
                      className={`px-3 py-1.5 text-xs border transition-colors ${skill === s.name ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'}`}>
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Category quick-pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        <button onClick={() => setCategory('')}
          className={`flex-shrink-0 px-4 py-2 text-sm border transition-colors ${!category ? 'bg-stone-800 text-white border-stone-800' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'}`}>
          All
        </button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => setCategory(c.slug === category ? '' : c.slug)}
            className={`flex-shrink-0 px-4 py-2 text-sm border transition-colors ${category === c.slug ? 'bg-stone-800 text-white border-stone-800' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'}`}>
            {CATEGORY_EMOJIS[c.slug]} {c.name}
          </button>
        ))}
      </div>

      {/* Results count */}
      {!loading && (
        <p className="text-xs text-stone-400 mb-5">{entrepreneurs.length} entrepreneur{entrepreneurs.length !== 1 ? 's' : ''} found</p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-stone-100 animate-pulse h-40" />
          ))}
        </div>
      ) : entrepreneurs.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <p className="text-lg font-medium text-stone-600">No entrepreneurs found</p>
          <p className="text-sm mt-2">Try adjusting your search or filters</p>
          {hasFilters && <button onClick={clearFilters} className="mt-4 text-sm text-amber-600 hover:underline">Clear all filters</button>}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {entrepreneurs.map((ep) => <EntrepreneurCard key={ep.id} ep={ep} />)}
        </div>
      )}
    </div>
  );
};

export default Entrepreneurs;
