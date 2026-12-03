import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getServiceById } from '../../api/services';
import { createRequest } from '../../api/serviceRequests';
import { Clock, IndianRupee, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const RequestService = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    description: '',
    budget: '',
    scheduled_date: '',
  });

  useEffect(() => {
    getServiceById(serviceId)
      .then((r) => setService(r.data.data))
      .catch(() => toast.error('Service not found'))
      .finally(() => setLoading(false));
  }, [serviceId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.description.trim()) {
      toast.error('Please describe what you need');
      return;
    }
    setSubmitting(true);
    try {
      await createRequest({
        service_id: serviceId,
        description: form.description,
        budget: form.budget ? parseFloat(form.budget) : undefined,
        scheduled_date: form.scheduled_date || undefined,
      });
      toast.success('Service request submitted!');
      navigate('/customer/requests');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!service) return (
    <div className="text-center py-20 text-stone-400">Service not found</div>
  );

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-700 mb-6 transition-colors"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back
      </button>

      <h1 className="text-2xl font-bold text-stone-800 mb-2">Request Service</h1>
      <p className="text-stone-500 text-sm mb-8">Fill in your requirements and the entrepreneur will respond shortly.</p>

      {/* Service summary card */}
      <div className="border p-5 mb-6" style={{ background: 'var(--color-amber-bg)', borderColor: 'var(--color-amber)' }}>
        <p className="font-semibold text-stone-800">{service.name}</p>
        <p className="text-sm text-stone-500 mt-1">{service.business_name}</p>
        <div className="flex items-center gap-4 mt-3 text-sm">
          <span className="flex items-center gap-1 font-bold" style={{ color: 'var(--color-amber)' }}>
            <IndianRupee size={14} aria-hidden="true" /> {service.price}
          </span>
          <span className="flex items-center gap-1 text-stone-500">
            <Clock size={14} aria-hidden="true" /> {service.estimated_time} {service.estimated_time_unit}
          </span>
        </div>
        {service.description && (
          <p className="mt-3 text-xs text-stone-500">{service.description}</p>
        )}
      </div>

      {/* Request form */}
      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 p-6 space-y-5">
        <div>
          <label htmlFor="req-description" className="block text-sm font-medium text-stone-700 mb-1">
            Describe what you need <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="req-description"
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="E.g. I need a custom blouse stitched for a wedding. Size M, with embroidery on the collar..."
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="req-budget" className="block text-sm font-medium text-stone-700 mb-1">Your Budget (₹)</label>
            <input
              id="req-budget"
              type="number"
              min="0"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              placeholder="Optional"
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500"
            />
          </div>
          <div>
            <label htmlFor="req-date" className="block text-sm font-medium text-stone-700 mb-1">Preferred Date</label>
            <input
              id="req-date"
              type="date"
              value={form.scheduled_date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })}
              className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500"
            />
          </div>
        </div>

        <div className="pt-2 flex gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 py-2.5 border border-stone-300 text-stone-700 text-sm font-medium hover:border-stone-500 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-700 text-white font-medium text-sm transition-colors disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RequestService;
