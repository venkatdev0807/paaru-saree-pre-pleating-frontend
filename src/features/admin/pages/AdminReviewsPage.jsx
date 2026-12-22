import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, X, Trash2, Star } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { deleteReview, getAdminReviews, updateReviewStatus } from '../../reviews/services/reviewApi.js';
import { formatDate } from '../../../utils/formatters.js';
import Button from '../../../components/common/Button.jsx';
import StatusText from '../../../components/common/StatusText.jsx';
import ConfirmDialog from '../../../components/common/ConfirmDialog.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { TableSkeleton } from '../../../components/common/LoadingSkeleton.jsx';

export default function AdminReviewsPage() {
  useDocumentTitle('Manage Reviews');
  const toast = useToast();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('pending');
  const [updatingId, setUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getAdminReviews();
      setReviews(list);
    } catch (err) {
      setError(err);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const counts = useMemo(
    () => ({
      pending: reviews.filter((r) => r.status === 'pending').length,
      approved: reviews.filter((r) => r.status === 'approved').length,
      rejected: reviews.filter((r) => r.status === 'rejected').length,
    }),
    [reviews]
  );

  const filtered = useMemo(() => {
    if (tab === 'all') return reviews;
    return reviews.filter((r) => r.status === tab);
  }, [reviews, tab]);

  const handleStatus = async (review, status) => {
    setUpdatingId(review.id);
    try {
      await updateReviewStatus(review.id, status);
      toast.success(`Review marked as ${status}.`);
      await loadReviews();
    } catch (err) {
      toast.error(err.message || 'Could not update review status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteReview(deleteTarget.id);
      toast.success('Review deleted successfully.');
      setDeleteTarget(null);
      await loadReviews();
    } catch (err) {
      toast.error(err.message || 'Failed to delete review.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#24161A]">Reviews Moderation</h1>
        <p className="mt-1 text-sm text-[#5F4B51]">
          Approve, reject, or delete customer reviews. Only approved reviews appear on the public website.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDE3D7]/60 rounded-sm w-fit">
        {[
          { id: 'pending', label: `Pending (${counts.pending})` },
          { id: 'approved', label: `Approved (${counts.approved})` },
          { id: 'rejected', label: `Rejected (${counts.rejected})` },
          { id: 'all', label: `All (${reviews.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-sm cursor-pointer transition-colors tabular-nums ${
              tab === item.id ? 'bg-white text-[#5A1221] shadow-xs' : 'text-[#5F4B51] hover:text-[#24161A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={4} columns={4} />
      ) : error ? (
        <ErrorState title="Could not load reviews" message={error.message} onRetry={loadReviews} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Star}
          title={`No ${tab === 'all' ? '' : tab} reviews`}
          description="Customer submissions matching this filter will appear here."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((review) => (
            <article key={review.id} className="bg-white border border-[#E4D8CA] rounded-sm p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#826D73]">
                    <span className="font-semibold text-sm text-[#24161A]">{review.customerName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{review.rating} / 5 stars</span>
                    {review.createdAt ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(review.createdAt)}</span>
                      </>
                    ) : null}
                    <span aria-hidden="true">·</span>
                    <StatusText status={review.status} />
                  </div>
                  <p className="text-sm text-[#24161A] leading-relaxed">{review.reviewText}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {review.status !== 'approved' ? (
                    <Button
                      size="sm"
                      loading={updatingId === review.id}
                      onClick={() => handleStatus(review, 'approved')}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Approve
                    </Button>
                  ) : null}
                  {review.status !== 'rejected' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={updatingId === review.id}
                      onClick={() => handleStatus(review, 'rejected')}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Reject
                    </Button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(review)}
                    aria-label={`Delete review by ${review.customerName}`}
                    className="p-2 text-[#5F4B51] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-sm cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Review"
        message={`Delete the review submitted by "${deleteTarget?.customerName || ''}"?`}
        confirmLabel="Delete Review"
        loading={deleting}
      />
    </div>
  );
}
