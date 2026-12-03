import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyComplaints } from '../../api/complaints';
import { AlertCircle, Plus } from 'lucide-react';

const STATUS_COLORS = {
  open: 'bg-rose-50 text-rose-700 border-rose-200',
  under_review: 'bg-amber-50 text-amber-700 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  dismissed: 'bg-stone-100 text-stone-500 border-stone-200',
};

const MyComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyComplaints().then((r) => setComplaints(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-7 h-7 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">My Complaints</h1>
        <Link to="/customer/complaints/new"
          className="flex items-center gap-2 px-4 py-2 bg-stone-800 text-white text-sm font-medium hover:bg-stone-700 transition-colors">
          <Plus size={15} /> File Complaint
        </Link>
      </div>

      {complaints.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <AlertCircle size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium text-stone-600">No complaints filed</p>
          <p className="text-sm mt-1">If you have an issue with an order or service, let us know.</p>
          <Link to="/customer/complaints/new" className="mt-4 inline-block text-sm text-amber-600 hover:underline">File a complaint →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map((c) => (
            <div key={c.id} className="bg-white border border-stone-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-stone-800 capitalize">
                      {c.reference_type?.replace('_', ' ')} Complaint
                    </p>
                    <span className={`text-xs px-2.5 py-0.5 border rounded-full font-medium capitalize ${STATUS_COLORS[c.status]}`}>
                      {c.status?.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Against: {c.against_name} ·{' '}
                    {new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <p className="text-sm text-stone-600 mt-2 leading-relaxed">{c.description}</p>
                  {c.admin_note && (
                    <div className="mt-3 bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                      <p className="font-medium mb-0.5">Admin Note</p>
                      {c.admin_note}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyComplaints;
