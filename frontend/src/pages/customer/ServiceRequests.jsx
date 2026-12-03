import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCustomerRequests, cancelRequest } from '../../api/serviceRequests';
import { FileText, X, ChevronDown, ChevronUp, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  accepted: 'bg-blue-50 text-blue-700 border-blue-200',
  in_progress: 'bg-purple-50 text-purple-700 border-purple-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  cancelled: 'bg-stone-100 text-stone-500 border-stone-200',
};

const StatusBadge = ({ status }) => (
  <span className={`text-xs px-2.5 py-0.5 font-medium border capitalize ${STATUS_COLORS[status] || 'bg-stone-100 text-stone-500 border-stone-200'}`}>
    {status?.replace('_', ' ')}
  </span>
);

const FILTERS = ['all', 'pending', 'accepted', 'in_progress', 'completed', 'rejected', 'cancelled'];

const CustomerServiceRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const res = await getCustomerRequests(params);
      setRequests(res.data.data);
    } catch {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, [filter]);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this service request?')) return;
    try {
      await cancelRequest(id);
      toast.success('Request cancelled');
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel this request');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Service Requests</h1>
        <Link
          to="/entrepreneurs"
          className="px-4 py-2 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors"
        >
          + New Request
        </Link>
      </div>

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
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <FileText size={48} className="mx-auto mb-3 opacity-30" aria-hidden="true" />
          <p className="mb-4">No service requests found</p>
          <Link to="/entrepreneurs" className="text-sm hover:underline" style={{ color: 'var(--color-amber)' }}>
            Find a local entrepreneur →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="bg-white border border-stone-200 overflow-hidden">
              <div className="p-5 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-stone-800 text-sm">{r.service_name}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-xs text-stone-500 mt-1">{r.business_name} · {r.entrepreneur_name}</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {r.budget && <span className="text-sm font-bold text-stone-700">₹{r.budget}</span>}
                  {['pending', 'accepted'].includes(r.status) && (
                    <button
                      onClick={() => handleCancel(r.id)}
                      aria-label="Cancel service request"
                      title="Cancel request"
                      className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                    aria-label={expanded === r.id ? 'Collapse request details' : 'Expand request details'}
                    aria-expanded={expanded === r.id}
                    className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors"
                  >
                    {expanded === r.id ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {expanded === r.id && (
                <div className="border-t border-stone-100 px-5 pb-5 pt-4 space-y-3">
                  <div>
                    <p className="text-xs font-medium text-stone-500 mb-1 uppercase tracking-wide">Your Description</p>
                    <p className="text-sm text-stone-700">{r.description}</p>
                  </div>
                  {r.scheduled_date && (
                    <div>
                      <p className="text-xs font-medium text-stone-500 mb-1 uppercase tracking-wide">Requested Date</p>
                      <p className="text-sm text-stone-700">{new Date(r.scheduled_date).toLocaleDateString('en-IN')}</p>
                    </div>
                  )}
                  {r.response_note && (
                    <div className={`p-3 text-sm border ${r.status === 'rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                      <p className="text-xs font-medium mb-1 uppercase tracking-wide">Entrepreneur's Response</p>
                      {r.response_note}
                    </div>
                  )}

                  {/* Leave review for completed requests */}
                  {r.status === 'completed' && (
                    <Link
                      to={`/customer/review?entrepreneur_id=${r.entrepreneur_id}&service_request_id=${r.id}&label=${encodeURIComponent(r.service_name)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-50 text-amber-700 text-sm font-medium hover:bg-amber-100 transition-colors border border-amber-200"
                    >
                      <Star size={14} fill="currentColor" aria-hidden="true" /> Leave a Review
                    </Link>
                  )}

                  {/* Status flow */}
                  <div className="flex items-center gap-1 pt-1">
                    {['pending', 'accepted', 'in_progress', 'completed'].map((s, i, arr) => {
                      const statuses = ['pending', 'accepted', 'in_progress', 'completed'];
                      const currentIdx = statuses.indexOf(r.status);
                      const stepIdx = statuses.indexOf(s);
                      const isDone = stepIdx <= currentIdx && !['rejected', 'cancelled'].includes(r.status);
                      return (
                        <div key={s} className="flex items-center flex-1">
                          <div className="flex flex-col items-center flex-shrink-0">
                            <div
                              className="w-6 h-6 border text-xs flex items-center justify-center font-bold"
                              style={isDone
                                ? { background: 'var(--color-ink)', color: '#fff', borderColor: 'var(--color-ink)' }
                                : { background: 'var(--color-rice)', color: 'var(--color-muted)', borderColor: 'var(--color-border)' }}
                            >
                              {stepIdx + 1}
                            </div>
                            <span
                              className="text-xs mt-1 capitalize text-center leading-tight"
                              style={{ color: isDone ? 'var(--color-amber)' : 'var(--color-muted)' }}
                            >
                              {s.replace('_', ' ')}
                            </span>
                          </div>
                          {i < arr.length - 1 && (
                            <div
                              className="flex-1 h-0.5 mx-1 mb-4"
                              style={{ background: stepIdx < currentIdx && !['rejected', 'cancelled'].includes(r.status) ? 'var(--color-amber)' : 'var(--color-border)' }}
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

export default CustomerServiceRequests;
