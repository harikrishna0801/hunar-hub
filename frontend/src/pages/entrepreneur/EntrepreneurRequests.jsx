import { useState, useEffect } from 'react';
import { getEntrepreneurRequests, updateRequestStatus } from '../../api/serviceRequests';
import { FileText, ChevronDown, ChevronUp, CheckCircle, XCircle, PlayCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  accepted: 'bg-blue-50 text-blue-700 border-blue-200',
  in_progress: 'bg-violet-50 text-violet-700 border-violet-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-stone-100 text-stone-500 border-stone-200',
};

const StatusBadge = ({ status }) => (
  <span className={`text-xs px-2.5 py-0.5 border capitalize ${STATUS_COLORS[status] || 'bg-stone-100 text-stone-500 border-stone-200'}`}>
    {status?.replace('_', ' ')}
  </span>
);

const FILTERS = ['all', 'pending', 'accepted', 'in_progress', 'completed', 'rejected', 'cancelled'];

const NEXT_STATUS = {
  pending: [
    { status: 'accepted', label: 'Accept', icon: CheckCircle, color: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
    { status: 'rejected', label: 'Reject', icon: XCircle, color: 'bg-red-600 hover:bg-red-700 text-white' },
  ],
  accepted: [
    { status: 'in_progress', label: 'Mark In Progress', icon: PlayCircle, color: 'bg-violet-600 hover:bg-violet-700 text-white' },
  ],
  in_progress: [
    { status: 'completed', label: 'Mark Completed', icon: CheckCircle, color: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
  ],
};

const ResponseModal = ({ request, targetStatus, onClose, onConfirm }) => {
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await onConfirm(request.id, targetStatus, note);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-modal-title"
        className="bg-white w-full max-w-md border border-stone-200 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="request-modal-title" className="font-semibold text-stone-800 mb-4 capitalize">
          {targetStatus === 'rejected' ? 'Reject Request' : `${targetStatus.replace('_', ' ')} Request`}
        </h3>
        <div className="mb-4 text-sm text-stone-600 bg-stone-50 p-3">
          <p className="font-medium">{request.service_name}</p>
          <p className="text-stone-400 mt-0.5">{request.customer_name}</p>
        </div>
        <div>
          <label htmlFor="request-note" className="block text-sm font-medium text-stone-700 mb-1">
            Note {targetStatus === 'rejected' ? <span className="text-rose-400">*</span> : '(optional)'}
          </label>
          <textarea
            id="request-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={targetStatus === 'rejected' ? 'Reason for rejection...' : 'Any message for the customer...'}
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 resize-none"
          />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 border border-stone-300 text-stone-700 text-sm font-medium hover:border-stone-500 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={saving || (targetStatus === 'rejected' && !note.trim())}
            className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-700 text-white text-sm font-medium transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};

const EntrepreneurRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const [actionModal, setActionModal] = useState(null); // { request, targetStatus }

  const fetchRequests = () => {
    setLoading(true);
    const params = filter !== 'all' ? { status: filter } : {};
    getEntrepreneurRequests(params)
      .then((r) => setRequests(r.data.data))
      .catch(() => toast.error('Failed to load requests'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRequests(); }, [filter]);

  const handleStatusUpdate = async (id, status, response_note) => {
    try {
      await updateRequestStatus(id, { status, response_note });
      toast.success(`Request ${status.replace('_', ' ')}`);
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
      throw err;
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Service Requests</h1>

      <div className="flex flex-wrap gap-1 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`px-3 py-2 text-xs border capitalize transition-colors ${
              filter === f ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'
            }`}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-stone-100 animate-pulse" />)}</div>
      ) : requests.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <FileText size={40} className="mx-auto mb-3 opacity-30" />
          <p>No requests found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="bg-white border border-stone-200">
              <div className="p-5 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-stone-800 text-sm">{r.service_name}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    From: <span className="font-medium">{r.customer_name}</span>
                    {r.customer_phone && <span className="ml-2 text-stone-400">· {r.customer_phone}</span>}
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {r.budget && <span className="ml-2 font-medium text-amber-700">Budget: ₹{r.budget}</span>}
                  </p>
                </div>
                <button
                  onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                  aria-expanded={expanded === r.id}
                  aria-label={expanded === r.id ? 'Collapse request details' : 'Expand request details'}
                  className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors flex-shrink-0"
                >
                  {expanded === r.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>

              {expanded === r.id && (
                <div className="border-t border-stone-100 px-5 pb-5 pt-4 space-y-4">
                  <div>
                    <p className="text-xs font-medium text-stone-500 mb-1">CUSTOMER'S REQUEST</p>
                    <p className="text-sm text-stone-700">{r.description}</p>
                  </div>
                  {r.scheduled_date && (
                    <p className="text-xs text-stone-500">
                      <span className="font-medium">Preferred date:</span> {new Date(r.scheduled_date).toLocaleDateString('en-IN')}
                    </p>
                  )}
                  {r.response_note && (
                    <div className="bg-blue-50 text-blue-700 p-3 text-sm">
                      <p className="text-xs font-medium mb-1">YOUR RESPONSE</p>
                      {r.response_note}
                    </div>
                  )}

                  {/* Action buttons */}
                  {NEXT_STATUS[r.status] && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {NEXT_STATUS[r.status].map(({ status, label, icon: Icon, color }) => (
                        <button
                          key={status}
                          onClick={() => setActionModal({ request: r, targetStatus: status })}
                          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors ${color}`}
                        >
                          <Icon size={15} aria-hidden="true" /> {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {actionModal && (
        <ResponseModal
          request={actionModal.request}
          targetStatus={actionModal.targetStatus}
          onClose={() => setActionModal(null)}
          onConfirm={handleStatusUpdate}
        />
      )}
    </div>
  );
};

export default EntrepreneurRequests;
