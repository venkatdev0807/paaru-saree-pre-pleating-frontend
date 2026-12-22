import { useState } from 'react';
import { Star } from 'lucide-react';
import Modal from '../../../components/common/Modal.jsx';
import Button from '../../../components/common/Button.jsx';
import { submitReview } from '../services/reviewApi.js';
import { validateReviewForm } from '../../../utils/validators.js';
import { useToast } from '../../../context/ToastContext.jsx';

const INITIAL_VALUES = {
  customerName: '',
  rating: 5,
  reviewText: '',
};

export default function ReviewFormModal({ open, onClose, onSubmitted }) {
  const toast = useToast();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateReviewForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSubmitting(true);
    setServerError('');
    try {
      const res = await submitReview(values);
      if (!res.success) {
        setServerError(res.message || 'Unable to submit review.');
        return;
      }
      toast.success('Thank you! Your review has been submitted and is awaiting approval.');
      setValues(INITIAL_VALUES);
      setErrors({});
      onSubmitted?.();
      onClose?.();
    } catch (err) {
      setServerError(err.message || 'Unable to submit review right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : onClose}
      title="Share Your Experience"
      description="Reviews are published on this page once approved by our studio team."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError ? (
          <p className="text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 rounded-sm" role="alert">
            {serverError}
          </p>
        ) : null}

        <div>
          <label htmlFor="review-name" className="block text-sm font-medium text-[#24161A] mb-1.5">
            Your Name *
          </label>
          <input
            id="review-name"
            type="text"
            value={values.customerName}
            onChange={(e) => handleChange('customerName', e.target.value)}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D8C8B6] rounded-sm focus:border-[#5A1221] focus:outline-none"
          />
          {errors.customerName ? <p className="mt-1 text-xs text-[#991B1B]">{errors.customerName}</p> : null}
        </div>

        <div>
          <span className="block text-sm font-medium text-[#24161A] mb-1.5">Rating *</span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => handleChange('rating', star)}
                aria-label={`Rate ${star} stars`}
                className="p-1.5 hover:bg-[#F6F0E8] rounded-sm transition-colors cursor-pointer"
              >
                <Star
                  className={`h-6 w-6 ${
                    star <= values.rating ? 'fill-[#9A7432] text-[#9A7432]' : 'text-[#D8C8B6]'
                  }`}
                />
              </button>
            ))}
          </div>
          {errors.rating ? <p className="mt-1 text-xs text-[#991B1B]">{errors.rating}</p> : null}
        </div>

        <div>
          <label htmlFor="review-text" className="block text-sm font-medium text-[#24161A] mb-1.5">
            Your Review *
          </label>
          <textarea
            id="review-text"
            rows={4}
            value={values.reviewText}
            onChange={(e) => handleChange('reviewText', e.target.value)}
            placeholder="Share how the saree pleating and finishing turned out..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D8C8B6] rounded-sm focus:border-[#5A1221] focus:outline-none resize-y"
          />
          {errors.reviewText ? <p className="mt-1 text-xs text-[#991B1B]">{errors.reviewText}</p> : null}
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Submit Review
          </Button>
        </div>
      </form>
    </Modal>
  );
}
