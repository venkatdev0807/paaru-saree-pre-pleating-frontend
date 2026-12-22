import api from '../../../services/api.js';
import { extractArray } from '../../../utils/formatters.js';

/**
 * Customer Reviews API
 * - POST   /api/reviews            (Public — submitted as pending)
 * - GET    /api/reviews            (Public — approved only)
 * - GET    /api/reviews/admin      (Protected — all reviews)
 * - PATCH  /api/reviews/:id/status (Protected — pending | approved | rejected)
 * - DELETE /api/reviews/:id        (Protected)
 */

export function adaptReview(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id,
    customerName: raw.customer_name ?? '',
    rating: Number(raw.rating ?? 5),
    reviewText: raw.review_text ?? '',
    status: String(raw.status ?? 'pending').toLowerCase(),
    createdAt: raw.created_at ?? null,
  };
}

// Public: GET /api/reviews (approved only)
export async function getApprovedReviews() {
  const { data } = await api.get('/api/reviews');
  return extractArray(data, 'reviews').map(adaptReview).filter(Boolean);
}

// Public: POST /api/reviews
export async function submitReview({ customerName, rating, reviewText }) {
  const { data } = await api.post('/api/reviews', {
    customer_name: customerName.trim(),
    rating: Number(rating),
    review_text: reviewText.trim(),
  });
  return {
    success: Boolean(data?.success),
    message: data?.message || 'Review submitted successfully',
    reviewId: data?.review_id ?? null,
  };
}

// Protected: GET /api/reviews/admin
export async function getAdminReviews() {
  const { data } = await api.get('/api/reviews/admin', {
    requiresAuth: true,
  });
  return extractArray(data, 'reviews').map(adaptReview).filter(Boolean);
}

// Protected: PATCH /api/reviews/:id/status
export async function updateReviewStatus(id, status) {
  const { data } = await api.patch(
    `/api/reviews/${id}/status`,
    { status },
    { requiresAuth: true }
  );
  return data;
}

// Protected: DELETE /api/reviews/:id
export async function deleteReview(id) {
  const { data } = await api.delete(`/api/reviews/${id}`, {
    requiresAuth: true,
  });
  return data;
}
