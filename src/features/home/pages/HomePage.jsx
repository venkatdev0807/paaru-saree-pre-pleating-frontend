import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Play } from 'lucide-react';
import { useBusiness } from '../../../context/BusinessContext.jsx';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { BRAND_ASSETS } from '../../../config/assets.js';
import { BRAND_FALLBACK } from '../../../utils/constants.js';
import { formatFullAddress } from '../../../utils/formatters.js';
import { getServices } from '../../services/services/serviceApi.js';
import { getPublishedPosts } from '../../my-works/services/postApi.js';
import { getApprovedReviews } from '../../reviews/services/reviewApi.js';
import { buildWhatsAppUrl } from '../../../utils/whatsapp.js';
import ImageWithFallback from '../../../components/common/ImageWithFallback.jsx';
import SectionHeading from '../../../components/common/SectionHeading.jsx';
import { CardSkeleton } from '../../../components/common/LoadingSkeleton.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import ServiceCard from '../../services/components/ServiceCard.jsx';
import ReviewCard from '../../reviews/components/ReviewCard.jsx';

const WHY_CHOOSE_ITEMS = [
  {
    index: '01.',
    title: 'Measured to Your Proportions',
    body: 'Shoulder fall, pallu length, and hip pleats are calibrated specifically to your height and blouse cut — never generic folding.',
  },
  {
    index: '02.',
    title: 'Zari-Safe Finishing',
    body: 'Gentle controlled steam and concealed soft tack points keep delicate Kanchipuram zari, organza, and tissue weaves intact without scorch marks.',
  },
  {
    index: '03.',
    title: 'Two-Minute Effortless Draping',
    body: 'Step into your saree with crisp, symmetrical pleats on wedding mornings or festive evenings without rushing for last-minute help.',
  },
  {
    index: '04.',
    title: 'Travel-Ready Box Presentation',
    body: 'Every saree is folded cleanly and ribbon-tied so it packs effortlessly into bridal trunks or cabin luggage without deep creases.',
  },
];

export default function HomePage() {
  useDocumentTitle(BRAND_FALLBACK.tagline);
  const { business } = useBusiness();

  const [servicesState, setServicesState] = useState({ items: [], loading: true, error: null });
  const [worksState, setWorksState] = useState({ items: [], loading: true, error: null });
  const [reviewsState, setReviewsState] = useState({ items: [], loading: true, error: null });

  const loadData = useCallback(async () => {
    setServicesState({ items: [], loading: true, error: null });
    setWorksState({ items: [], loading: true, error: null });
    setReviewsState({ items: [], loading: true, error: null });

    const [servicesRes, postsRes, reviewsRes] = await Promise.allSettled([
      getServices(),
      getPublishedPosts(),
      getApprovedReviews(),
    ]);

    if (servicesRes.status === 'fulfilled') {
      setServicesState({
        items: servicesRes.value.filter((s) => s.isActive).slice(0, 3),
        loading: false,
        error: null,
      });
    } else {
      setServicesState({ items: [], loading: false, error: servicesRes.reason });
    }

    if (postsRes.status === 'fulfilled') {
      setWorksState({
        items: postsRes.value.filter((p) => p.isPublished).slice(0, 4),
        loading: false,
        error: null,
      });
    } else {
      setWorksState({ items: [], loading: false, error: postsRes.reason });
    }

    if (reviewsRes.status === 'fulfilled') {
      setReviewsState({
        items: reviewsRes.value.filter((r) => r.status === 'approved').slice(0, 3),
        loading: false,
        error: null,
      });
    } else {
      setReviewsState({ items: [], loading: false, error: reviewsRes.reason });
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const brandName = business?.businessName || BRAND_FALLBACK.name;
  const fullAddress = formatFullAddress(business);
  const whatsappUrl = business?.whatsappNumber
    ? buildWhatsAppUrl(
        business.whatsappNumber,
        `Hello ${brandName}, I would like to book a saree pre-pleating slot.`
      )
    : null;

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-[#E4D8CA] bg-[#FCF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A7432] mb-3">
                {business?.city
                  ? `${business.city}'s Dedicated Saree Pre-Pleating Studio`
                  : "Dedicated Saree Pre-Pleating Studio"}
              </p>
              <h1 className="font-serif text-[clamp(2.6rem,4.6vw,4.1rem)] font-semibold text-[#3F0A15] leading-[1.06] tracking-tight">
                {BRAND_FALLBACK.tagline}
              </h1>
              <p className="mt-5 text-base sm:text-[17px] text-[#5F4B51] leading-relaxed max-w-xl">
                {business?.description ||
                  'Immaculately pressed, measurement-tailored saree pre-pleating and heirloom box folding for brides, celebrations, and effortless everyday grace.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium text-white bg-[#5A1221] hover:bg-[#3F0A15] rounded-sm transition-colors whitespace-nowrap"
                >
                  Book Pre-Pleating
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-medium text-[#5A1221] border border-[#5A1221]/30 hover:bg-[#F6E7EA] rounded-sm transition-colors whitespace-nowrap"
                >
                  Explore Services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[340px] sm:min-h-[420px] lg:min-h-[500px] overflow-hidden rounded-sm border border-[#E4D8CA] bg-[#EDE3D7]">
                <ImageWithFallback
                  src={BRAND_ASSETS.heroSaree}
                  alt="Deep maroon Kanchipuram bridal silk saree with pre-pleated gold zari pallu"
                  fallbackTitle={brandName}
                  objectPosition="center 20%"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. About & Why Choose Us */}
      <section className="py-16 lg:py-24 bg-[#F6F0E8] border-b border-[#E4D8CA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wide text-[#9A7432] mb-2">About the Studio</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#24161A] leading-tight">
                {brandName}
              </h2>
              {business?.description ? (
                <p className="mt-4 text-[15px] text-[#5F4B51] leading-relaxed">{business.description}</p>
              ) : null}
              {(fullAddress || business?.openingHours) ? (
                <p className="mt-3 text-sm text-[#826D73]">
                  {[fullAddress, business?.openingHours].filter(Boolean).join(' · ')}
                </p>
              ) : null}
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
              {WHY_CHOOSE_ITEMS.map((item) => (
                <div key={item.index} className="pt-5 border-t border-[#D8C8B6]">
                  <p className="font-mono text-xs text-[#9A7432] mb-2 tabular-nums">{item.index}</p>
                  <h3 className="font-serif text-2xl font-semibold text-[#24161A] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#5F4B51] leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Active Services */}
      <section className="py-16 lg:py-24 bg-[#FCF9F5] border-b border-[#E4D8CA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Signature Offerings"
            title="Our Services"
            description="Active pre-pleating and draping services available directly from our studio."
            action={
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A1221] hover:text-[#3F0A15] whitespace-nowrap"
              >
                View all services
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {servicesState.loading ? (
            <CardSkeleton count={3} />
          ) : servicesState.error ? (
            <ErrorState
              title="Unable to load services"
              message={servicesState.error.message}
              onRetry={loadData}
            />
          ) : servicesState.items.length === 0 ? (
            <p className="text-sm text-[#5F4B51] py-8 border border-dashed border-[#D8C8B6] text-center rounded-sm">
              No active services are published yet. Please check back soon or send an inquiry.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {servicesState.items.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. My Works Preview */}
      <section className="py-16 lg:py-24 bg-white border-b border-[#E4D8CA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Studio Portfolio"
            title="My Works"
            description="Recent completed saree pre-pleating images and videos from our studio."
            action={
              <Link
                to="/my-works"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A1221] hover:text-[#3F0A15] whitespace-nowrap"
              >
                Explore full gallery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {worksState.loading ? (
            <CardSkeleton count={4} className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" />
          ) : worksState.error ? (
            <ErrorState
              compact
              title="Unable to load portfolio works"
              message={worksState.error.message}
              onRetry={loadData}
            />
          ) : worksState.items.length === 0 ? (
            <p className="text-sm text-[#5F4B51] py-8 border border-dashed border-[#D8C8B6] text-center rounded-sm">
              No portfolio posts have been published yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {worksState.items.map((post) => (
                <Link key={post.id} to="/my-works" className="group block">
                  <div className="aspect-[3/4] overflow-hidden rounded-sm bg-[#F6F0E8] border border-[#E4D8CA] relative">
                    {post.mediaType === 'video' ? (
                      <div className="w-full h-full flex items-center justify-center bg-[#24161A] text-white">
                        <Play className="h-8 w-8" aria-hidden="true" />
                      </div>
                    ) : (
                      <ImageWithFallback
                        src={post.mediaUrl}
                        alt={post.title}
                        fallbackTitle={post.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-[#24161A] group-hover:text-[#5A1221] transition-colors leading-snug">
                    {post.title}
                  </h3>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Approved Customer Reviews */}
      <section className="py-16 lg:py-24 bg-[#FCF9F5] border-b border-[#E4D8CA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Client Stories"
            title="Customer Reviews"
            description="Approved testimonials from clients who booked our saree pre-pleating studio."
            action={
              <Link
                to="/reviews"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A1221] hover:text-[#3F0A15] whitespace-nowrap"
              >
                Read all reviews
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {reviewsState.loading ? (
            <CardSkeleton count={3} />
          ) : reviewsState.error ? (
            <ErrorState
              compact
              title="Unable to load reviews"
              message={reviewsState.error.message}
              onRetry={loadData}
            />
          ) : reviewsState.items.length === 0 ? (
            <p className="text-sm text-[#5F4B51] py-8 border border-dashed border-[#D8C8B6] text-center rounded-sm">
              No approved reviews yet. Visit the Reviews page to share your experience.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {reviewsState.items.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Inquiry CTA Band */}
      <section className="py-16 lg:py-20 bg-[#5A1221] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-medium tracking-wider uppercase text-[#E2C992] mb-3">
            Reserve Your Slot
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold leading-tight text-white">
            Have an upcoming wedding or festive occasion?
          </h2>
          <p className="mt-4 text-base text-[#F1DFE3] max-w-2xl mx-auto leading-relaxed">
            Submit your inquiry with your event date and saree quantity, then continue directly on WhatsApp to confirm
            availability.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium bg-[#E2C992] text-[#24161A] hover:bg-[#D5B777] rounded-sm transition-colors whitespace-nowrap"
            >
              Submit Inquiry Form
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium text-white border border-white/35 hover:bg-white/10 rounded-sm transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
