import { useState, useEffect, useCallback } from 'react';
import { getComplaints, updateComplaint } from '../../api/admin';
import { AlertCircle, ChevronDown, ChevronUp, X } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  open: 'bg-red-50 text-red-700 border-red-200',
  under_review: 'bg-amber-50 text-amber-700 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  dismissed: 'bg-stone-100 text-stone-500 border-stone-200',
};

const StatusBadge = ({ status }) => (
  <span className={`text-xs px-2.5 py-0.5 border capitalize ${STATUS_COLORS[status] || 'bg-stone-100 text-stone-500 border-stone-200'}`}>
    {status?.replace('_', ' ')}
  </span>
);

const FILTERS = ['all', 'open', 'under_review', 'resolved', 'dismissed'];

const ResponseModal = ({ complaint, onClose, onSave }) => {
  const [status, setStatus] = useState(complaint.status);
  const [note, setNote] = useState(complaint.admin_note || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(complaint.id, { status, admin_note: note });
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
        aria-labelledby="complaint-modal-title"
        className="bg-white w-full max-w-md shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 id="complaint-modal-title" className="font-semibold text-stone-800">Update Complaint</h3>
          <button onClick={onClose} aria-label="Close" className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors"><X size={18} /></button>
        </div>

        <div className="bg-stone-50 p-4 mb-4 text-sm">
          <p className="font-medium text-stone-700">{complaint.complainant_name} → {complaint.against_name}</p>
          <p className="text-stone-500 mt-1 text-xs line-clamp-3">{complaint.description}</p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="complaint-status" className="block text-sm font-medium text-stone-700 mb-1">Update Status</label>
            <select
              id="complaint-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
            >
              <option value="open">Open</option>
              <option value="under_review">Under Review</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
            </select>
          </div>
          <div>
            <label htmlFor="complaint-note" className="block text-sm font-medium text-stone-700 mb-1">Admin Note</label>
            <textarea
              id="complaint-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note for internal reference or resolution details…"
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose}
            className="flex-1 py-2.5 border border-stone-300 text-stone-700 text-sm font-medium hover:border-stone-500 transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-700 text-white text-sm font-medium transition-colors disabled:opacity-60">
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('open');
  const [expanded, setExpanded] = useState(null);
  const [editing, setEditing] = useState(null);
  const [page, setPage] = useState(1);
  const LIMIT = 20;

  const fetchComplaints = useCallback(() => {
    setLoading(true);
    const params = { page, limit: LIMIT };
    if (filter !== 'all') params.status = filter;
    getComplaints(params)
      .then((r) => {
        setComplaints(r.data.data.complaints);
        setTotal(r.data.data.total);
      })
      .catch(() => { toast.error('Failed to load complaints'); setComplaints([]); })
      .finally(() => setLoading(false));
  }, [filter, page]);

  useEffect(() => { fetchComplaints(); }, [filter, page]);

  const handleSave = async (id, data) => {
    try {
      await updateComplaint(id, data);
      toast.success('Complaint updated');
      fetchComplaints();
    } catch {
      toast.error('Failed to update complaint');
      throw new Error();
    }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Complaints</h1>
        <span className="text-sm text-stone-400">{total} total</span>
      </div>

      <div className="flex flex-wrap gap-1 mb-5">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => { setFilter(f); setPage(1); }}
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
      ) : complaints.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <AlertCircle size={40} className="mx-auto mb-3 opacity-30" />
          <p>No complaints found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map((c) => (
            <div key={c.id} className="bg-white border border-stone-200">
              <div className="p-5 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-stone-800">
                      {c.complainant_name} <span className="text-stone-400 font-normal">against</span> {c.against_name}
                    </p>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-xs text-stone-400 mt-1 capitalize">{c.reference_type?.replace('_', ' ')} complaint</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => setEditing(c)}
                    className="px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50 transition-colors"
                  >
                    Respond
                  </button>
                  <button
                    onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                    aria-expanded={expanded === c.id}
                    aria-label={expanded === c.id ? 'Collapse details' : 'Expand details'}
                    className="p-1.5 text-stone-400 hover:text-stone-600 transition-colors"
                  >
                    {expanded === c.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
              </div>

              {expanded === c.id && (
                <div className="border-t border-stone-100 px-5 pb-5 pt-4 space-y-3">
                  <div>
                    <p className="text-xs font-medium text-stone-500 mb-1">COMPLAINT DESCRIPTION</p>
                    <p className="text-sm text-stone-700">{c.description}</p>
                  </div>
                  {c.admin_note && (
                    <div className="bg-blue-50 text-blue-700 p-3 text-sm">
                      <p className="text-xs font-medium mb-1">ADMIN NOTE</p>
                      {c.admin_note}
                    </div>
                  )}
                  <p className="text-xs text-stone-400">Reference ID: <span className="font-mono">{c.reference_id}</span></p>
                </div>
              )}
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

      {editing && (
        <ResponseModal
          complaint={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default AdminComplaints;
