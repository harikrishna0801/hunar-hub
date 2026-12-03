import { useState, useEffect } from 'react';
import { getMyReviews } from '../../api/reviews';
import { Star, MessageSquare } from 'lucide-react';

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
    {[...Array(5)].map((_, i) => (
      <Star
        key={i}
        size={14}
        aria-hidden="true"
        className={i < rating ? 'text-amber-400 fill-amber-400' : 'text-stone-200 fill-stone-200'}
      />
    ))}
  </div>
);

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyReviews()
      .then((r) => setReviews(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">My Reviews</h1>

      {reviews.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <MessageSquare size={48} className="mx-auto mb-3 opacity-30" aria-hidden="true" />
          <p className="mb-4">You haven't written any reviews yet</p>
          <p className="text-sm">Reviews can be left after completing an order or service request.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white border border-stone-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="font-semibold text-stone-800 text-sm">{r.business_name}</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {r.product_name
                      ? `Product: ${r.product_name}`
                      : r.service_name
                      ? `Service: ${r.service_name}`
                      : ''}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StarRating rating={r.rating} />
                  <span className="text-xs text-stone-400">
                    {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>
              {r.comment && (
                <p className="mt-3 text-sm text-stone-600 bg-stone-50 border border-stone-100 p-3">{r.comment}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReviews;
