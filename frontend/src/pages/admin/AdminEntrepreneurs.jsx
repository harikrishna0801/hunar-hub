import { useState, useEffect, useCallback } from 'react';
import { getAdminEntrepreneurs, verifyEntrepreneur } from '../../api/admin';
import { CheckCircle, XCircle, ShieldCheck, MapPin, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const VERIFICATION_COLORS = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

const AdminEntrepreneurs = () => {
  const [entrepreneurs, setEntrepreneurs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [verifying, setVerifying] = useState(null);
  const [page, setPage] = useState(1);
  const LIMIT = 20;

  const fetchEntrepreneurs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (filter !== 'all') params.verification_status = filter;
      if (search) params.search = search;
      const res = await getAdminEntrepreneurs(params);
      setEntrepreneurs(res.data.data.entrepreneurs);
      setTotal(res.data.data.total);
    } catch {
      toast.error('Failed to load entrepreneurs');
      setEntrepreneurs([]);
    } finally {
      setLoading(false);
    }
  }, [filter, search, page]);

  useEffect(() => { fetchEntrepreneurs(); }, [filter, page]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchEntrepreneurs(); };

  const handleVerify = async (id, status, name) => {
    const action = status === 'approved' ? 'approve' : 'reject';
    if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} ${name}?`)) return;
    setVerifying(id + status);
    try {
      await verifyEntrepreneur(id, status);
      toast.success(`Entrepreneur ${status}`);
      fetchEntrepreneurs();
    } catch {
      toast.error('Failed to update verification');
    } finally {
      setVerifying(null);
    }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Entrepreneurs</h1>
        <span className="text-sm text-stone-400">{total} total</span>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <label htmlFor="ep-search" className="sr-only">Search by name, business or email</label>
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" />
            <input
              id="ep-search"
              type="text"
              placeholder="Search by name, business or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
            />
          </div>
          <button type="submit" className="px-4 py-2.5 bg-stone-800 text-white text-sm hover:bg-stone-700 transition-colors">
            Search
          </button>
        </form>
        <div className="flex gap-1 flex-wrap">
          {['all', 'pending', 'approved', 'rejected'].map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setPage(1); }}
              aria-pressed={filter === f}
              className={`px-3 py-2 text-xs border capitalize transition-colors ${
                filter === f ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-stone-100 animate-pulse" />)}</div>
      ) : entrepreneurs.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <ShieldCheck size={40} className="mx-auto mb-3 opacity-30" />
          <p>No entrepreneurs found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entrepreneurs.map((ep) => (
            <div key={ep.id} className="bg-white border border-stone-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 font-bold text-base flex-shrink-0">
                    {ep.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-stone-800 text-sm">{ep.business_name}</p>
                      <span className={`text-xs px-2.5 py-0.5 border capitalize ${VERIFICATION_COLORS[ep.verification_status]}`}>
                        {ep.verification_status}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">{ep.name} · {ep.email}</p>
                    {ep.city && (
                      <p className="text-xs text-stone-400 mt-0.5 flex items-center gap-1">
                        <MapPin size={11} aria-hidden="true" /> {ep.city}{ep.state ? `, ${ep.state}` : ''}
                      </p>
                    )}
                    {ep.description && (
                      <p className="text-xs text-stone-500 mt-2 line-clamp-2">{ep.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2 flex-shrink-0">
                  {ep.verification_status !== 'approved' && (
                    <button
                      disabled={verifying === ep.id + 'approved'}
                      onClick={() => handleVerify(ep.id, 'approved', ep.business_name)}
                      aria-label={`Approve ${ep.business_name}`}
                      className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors disabled:opacity-60"
                    >
                      <CheckCircle size={13} aria-hidden="true" /> Approve
                    </button>
                  )}
                  {ep.verification_status !== 'rejected' && (
                    <button
                      disabled={verifying === ep.id + 'rejected'}
                      onClick={() => handleVerify(ep.id, 'rejected', ep.business_name)}
                      aria-label={`Reject ${ep.business_name}`}
                      className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors disabled:opacity-60"
                    >
                      <XCircle size={13} aria-hidden="true" /> Reject
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-stone-100 text-xs text-stone-500">
                <div>
                  <p className="font-medium text-stone-700">Phone</p>
                  <p className="mt-0.5">{ep.phone || '—'}</p>
                </div>
                <div>
                  <p className="font-medium text-stone-700">Experience</p>
                  <p className="mt-0.5">{ep.experience_years ? `${ep.experience_years} yrs` : '—'}</p>
                </div>
                <div>
                  <p className="font-medium text-stone-700">Joined</p>
                  <p className="mt-0.5">{new Date(ep.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
              </div>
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

export default AdminEntrepreneurs;
