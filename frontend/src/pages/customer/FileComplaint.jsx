import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createComplaint } from '../../api/complaints';
import { getCustomerOrders } from '../../api/orders';
import { getCustomerRequests } from '../../api/serviceRequests';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const FileComplaint = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    reference_type: searchParams.get('type') || 'order',
    reference_id: searchParams.get('ref') || '',
    description: '',
  });

  useEffect(() => {
    Promise.all([
      getCustomerOrders().then((r) => setOrders(r.data.data)),
      getCustomerRequests().then((r) => setRequests(r.data.data)),
    ]).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.description.trim()) { toast.error('Please describe your complaint'); return; }
    if (!form.reference_id) { toast.error('Please select the related order or service request'); return; }

    setSubmitting(true);
    try {
      await createComplaint({
        reference_id: form.reference_id,
        reference_type: form.reference_type,
        description: form.description,
      });
      toast.success('Complaint submitted. Our team will review it.');
      navigate('/customer/complaints');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const referencedItems = form.reference_type === 'order' ? orders : requests;

  return (
    <div className="max-w-xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-700 mb-6 transition-colors">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="flex items-center gap-3 mb-2">
        <AlertCircle size={22} className="text-rose-500" />
        <h1 className="text-2xl font-bold text-stone-800">File a Complaint</h1>
      </div>
      <p className="text-stone-500 text-sm mb-8">Describe your issue and our admin team will review it promptly.</p>

      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 p-6 space-y-5">
        {/* Type */}
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-2">Complaint relates to</label>
          <div className="grid grid-cols-2 gap-3">
            {['order', 'service_request'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm({ ...form, reference_type: t, reference_id: '' })}
                className={`py-2.5 text-sm border transition-colors ${
                  form.reference_type === t ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'
                }`}
              >
                {t === 'order' ? '📦 An Order' : '🔧 A Service Request'}
              </button>
            ))}
          </div>
        </div>

        {/* Reference selector */}
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1.5">
            Select {form.reference_type === 'order' ? 'Order' : 'Service Request'} <span className="text-rose-400">*</span>
          </label>
          {loading ? (
            <div className="h-10 bg-stone-100 animate-pulse" />
          ) : (
            <select
              required
              value={form.reference_id}
              onChange={(e) => setForm({ ...form, reference_id: e.target.value })}
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
            >
              <option value="">Select…</option>
              {referencedItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {form.reference_type === 'order'
                    ? `Order — ${item.business_name} — ₹${item.total_amount} (${item.status})`
                    : `${item.service_name} — ${item.business_name} (${item.status})`}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1.5">
            Describe the issue <span className="text-rose-400">*</span>
          </label>
          <textarea
            rows={5}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Clearly describe what went wrong. Include any relevant details such as dates, amounts, or specific problems."
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 resize-none bg-white"
          />
          <p className="text-xs text-stone-400 mt-1">{form.description.length}/1000</p>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)}
            className="flex-1 py-2.5 border border-stone-300 text-stone-700 text-sm font-medium hover:border-stone-500 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={submitting}
            className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-colors disabled:opacity-60">
            {submitting ? 'Submitting…' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FileComplaint;
