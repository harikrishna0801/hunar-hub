import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createReview } from '../../api/reviews';
import { getEntrepreneurById } from '../../api/entrepreneurs';
import { Star, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const StarPicker = ({ value, onChange }) => (
  <div className="flex items-center gap-2">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        onClick={() => onChange(star)}
        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
        aria-pressed={star === value}
        className="transition-transform hover:scale-110"
      >
        <Star
          size={36}
          aria-hidden="true"
          className={star <= value ? 'text-amber-400 fill-amber-400' : 'text-stone-200 fill-stone-200'}
        />
      </button>
    ))}
    <span className="ml-2 text-sm text-stone-500">
      {value === 1 ? 'Poor' : value === 2 ? 'Fair' : value === 3 ? 'Good' : value === 4 ? 'Very Good' : value === 5 ? 'Excellent' : ''}
    </span>
  </div>
);

const LeaveReview = () => {
  // URL params: /customer/review?entrepreneur_id=X&product_id=Y  OR  &service_request_id=Z
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const entrepreneurId = searchParams.get('entrepreneur_id');
  const productId = searchParams.get('product_id');
  const serviceRequestId = searchParams.get('service_request_id');
  const contextLabel = searchParams.get('label') || 'Experience';

  const [entrepreneur, setEntrepreneur] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (entrepreneurId) {
      getEntrepreneurById(entrepreneurId)
        .then((r) => setEntrepreneur(r.data.data))
        .catch(() => {});
    }
  }, [entrepreneurId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { toast.error('Please select a rating'); return; }
    if (!entrepreneurId) { toast.error('Missing entrepreneur information'); return; }

    setSubmitting(true);
    try {
      await createReview({
        entrepreneur_id: entrepreneurId,
        product_id: productId || undefined,
        service_request_id: serviceRequestId || undefined,
        rating,
        comment: comment.trim() || undefined,
      });
      toast.success('Review submitted! Thank you.');
      navigate(-1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-700 mb-6 transition-colors"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back
      </button>

      <h1 className="text-2xl font-bold text-stone-800 mb-1">Leave a Review</h1>
      <p className="text-stone-500 text-sm mb-8">
        Your feedback helps other customers and supports local entrepreneurs.
      </p>

      {/* Context card */}
      <div className="border p-4 mb-6" style={{ background: 'var(--color-amber-bg)', borderColor: 'var(--color-amber)' }}>
        <p className="text-xs font-medium uppercase tracking-wide mb-1" style={{ color: 'var(--color-amber)' }}>
          {productId ? 'Product Review' : 'Service Review'}
        </p>
        <p className="font-semibold text-stone-800">{contextLabel}</p>
        {entrepreneur && (
          <p className="text-sm text-stone-500 mt-0.5">by {entrepreneur.business_name}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 p-6 space-y-6">
        {/* Star rating */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-3">
            Your Rating <span className="text-rose-500">*</span>
          </label>
          <StarPicker value={rating} onChange={setRating} />
        </div>

        {/* Comment */}
        <div>
          <label htmlFor="review-comment" className="block text-sm font-medium text-stone-700 mb-1">
            Your Review <span className="text-stone-400 font-normal">(optional)</span>
          </label>
          <textarea
            id="review-comment"
            rows={5}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience — quality, communication, timeliness…"
            className="w-full px-3 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 resize-none"
          />
          <p className="text-xs text-stone-400 mt-1">{comment.length}/500 characters</p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 py-2.5 border border-stone-300 text-stone-700 text-sm font-medium hover:border-stone-500 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || rating === 0}
            className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-700 text-white font-medium text-sm transition-colors disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Submit Review'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LeaveReview;
