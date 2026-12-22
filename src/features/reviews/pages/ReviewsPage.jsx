import { useCallback, useEffect, useState } from 'react';
import { MessageSquarePlus, Star } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { getApprovedReviews } from '../services/reviewApi.js';
import Button from '../../../components/common/Button.jsx';
import ReviewCard from '../components/ReviewCard.jsx';
import ReviewFormModal from '../components/ReviewFormModal.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { CardSkeleton } from '../../../components/common/LoadingSkeleton.jsx';

export default function ReviewsPage() {
  useDocumentTitle('Customer Reviews');

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getApprovedReviews();
      setReviews(list.filter((r) => r.status === 'approved'));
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

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
      : null;

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#9A7432] mb-2">Client Reflections</p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#3F0A15] leading-tight">
              Customer Reviews
            </h1>
            <p className="mt-3 text-[15px] text-[#5F4B51] leading-relaxed">
              Approved testimonials from clients who visited our studio.
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            {averageRating ? (
              <div className="text-right">
                <p className="font-serif text-3xl font-semibold text-[#3F0A15] tabular-nums leading-none">
                  {averageRating} / 5
                </p>
                <p className="mt-1 text-xs text-[#826D73] tabular-nums">
                  {reviews.length} approved {reviews.length === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            ) : null}
            <Button onClick={() => setModalOpen(true)}>
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Write a Review
            </Button>
          </div>
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : error ? (
          <ErrorState title="Could not load reviews" message={error.message} onRetry={loadReviews} />
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No approved reviews yet"
            description="Be the first to share your experience with Paaru's Saree Pre-Pleating."
            action={<Button onClick={() => setModalOpen(true)}>Write a Review</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </div>

      <ReviewFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
