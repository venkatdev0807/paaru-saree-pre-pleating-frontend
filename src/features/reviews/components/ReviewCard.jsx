import { Star } from 'lucide-react';
import { formatDate } from '../../../utils/formatters.js';

export default function ReviewCard({ review }) {
  const rating = Math.max(1, Math.min(5, Number(review.rating || 5)));

  return (
    <article className="flex flex-col justify-between bg-white border border-[#E4D8CA] rounded-sm p-6 h-full">
      <div>
        <div className="flex items-center gap-1 mb-4" aria-label={`${rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star
              key={idx}
              className={`h-4 w-4 ${idx < rating ? 'fill-[#9A7432] text-[#9A7432]' : 'text-[#E4D8CA]'}`}
              aria-hidden="true"
            />
          ))}
        </div>
        <blockquote className="font-serif text-[20px] leading-relaxed text-[#24161A]">
          &ldquo;{review.reviewText}&rdquo;
        </blockquote>
      </div>

      <footer className="mt-6 pt-4 border-t border-[#EDE3D7]">
        <p className="text-sm font-semibold text-[#24161A]">{review.customerName}</p>
        {review.createdAt ? (
          <p className="mt-0.5 text-xs text-[#826D73] tabular-nums">{formatDate(review.createdAt)}</p>
        ) : null}
      </footer>
    </article>
  );
}
