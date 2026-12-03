import { useState, useEffect } from 'react';
import { getAdminReviews, deleteAdminReview } from '../../api/complaints';
import { Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const StarDisplay = ({ rating }) => (
  <div className="flex items-center gap-0.5">
    {[...Array(5)].map((_, i) => (
      <Star key={i} size={12} className={i < rating ? 'text-amber-400 fill-amber-400' : 'text-stone-200 fill-stone-200'} />
    ))}
  </div>
);

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const LIMIT = 20;

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await getAdminReviews({ page, limit: LIMIT });
      setReviews(res.data.data.reviews);
      setTotal(res.data.data.total);
    } catch { setReviews([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReviews(); }, [page]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this review? This cannot be undone.')) return;
    try {
      await deleteAdminReview(id);
      toast.success('Review deleted');
      fetchReviews();
    } catch { toast.error('Failed to delete review'); }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Reviews</h1>
        <span className="text-sm text-stone-400">{total} total</span>
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-stone-100 animate-pulse" />)}</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <Star size={40} className="mx-auto mb-3 opacity-30" />
          <p>No reviews yet</p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 divide-y divide-stone-100">
          {reviews.map((r) => (
            <div key={r.id} className="px-5 py-4 flex items-start gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <p className="text-sm font-medium text-stone-800">{r.customer_name}</p>
                  <span className="text-stone-300 text-xs">reviewed</span>
                  <p className="text-sm text-stone-600">{r.business_name}</p>
                  <StarDisplay rating={r.rating} />
                </div>
                <p className="text-xs text-stone-400 mt-0.5">
                  {r.product_name ? `Product: ${r.product_name}` : r.service_name ? `Service: ${r.service_name}` : ''}
                  {' · '}
                  {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
                {r.comment && <p className="text-sm text-stone-600 mt-1.5">{r.comment}</p>}
              </div>
              <button onClick={() => handleDelete(r.id)}
                className="flex-shrink-0 p-1.5 text-stone-300 hover:text-rose-500 transition-colors">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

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

export default AdminReviews;
