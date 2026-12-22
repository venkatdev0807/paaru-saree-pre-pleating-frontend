import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Play } from 'lucide-react';
import { useBusiness } from '../../../context/BusinessContext.jsx';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { BRAND_ASSETS } from '../../../config/assets.js';
import { ENV } from '../../../config/env.js';
import { BRAND_FALLBACK } from '../../../utils/constants.js';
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
    index: '01',
    title: 'Custom Fit',
    body: 'Pleats measured to your height and blouse cut.',
  },
  {
    index: '02',
    title: 'Zari-Safe Care',
    body: 'Gentle steam safe for silk, organza, and bridal zari.',
  },
  {
    index: '03',
    title: '2-Minute Drape',
    body: 'Wear your saree effortlessly without last-minute help.',
  },
  {
    index: '04',
    title: 'Travel-Ready Pack',
    body: 'Neat box folding that stays crisp in your luggage.',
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
        items: servicesRes.value.filter((s) => s.isActive).slice(0, 6),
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
  const whatsappNumber = business?.whatsappNumber || ENV.WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hello ${brandName}, I would like to enquire about saree pre-pleating.`
  );

  return (
    <div>
      {/* 1. Hero Section — 5-second clarity */}
      <section className="border-b border-[#E4D8CA] bg-[#FCF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium tracking-wider uppercase text-[#9A7432] mb-2.5">
                {business?.city ? `Saree Pre-Pleating in ${business.city}` : 'Saree Pre-Pleating & Box Folding Studio'}
              </p>
              <h1 className="font-serif text-[clamp(2.5rem,4.6vw,4rem)] font-semibold text-[#3F0A15] leading-[1.06] tracking-tight">
                {BRAND_FALLBACK.tagline}
              </h1>
              <p className="mt-4 text-base sm:text-[17px] text-[#5F4B51] leading-relaxed max-w-xl">
                {business?.description ||
                  'Professional saree pre-pleating, steam pressing, and neat box folding — ready to drape in 2 minutes.'}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1B6B45] hover:bg-[#155637] rounded-sm transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Enquire on WhatsApp
                </a>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-1.5 px-6 py-3 text-sm font-medium text-white bg-[#5A1221] hover:bg-[#3F0A15] rounded-sm transition-colors whitespace-nowrap"
                >
                  View Services
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-[#5A1221] border border-[#5A1221]/30 hover:bg-[#F6E7EA] rounded-sm transition-colors whitespace-nowrap"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-[300px] sm:h-[380px] lg:h-[460px] overflow-hidden rounded-sm border border-[#E4D8CA] bg-[#EDE3D7]">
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

      {/* 2. Featured Services */}
      <section className="py-14 lg:py-20 bg-[#FCF9F5] border-b border-[#E4D8CA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Our Services"
            title="Saree Pre-Pleating Services"
            description="Pick a service to view details or enquire directly on WhatsApp."
            action={
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A1221] hover:text-[#3F0A15] whitespace-nowrap"
              >
                View all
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
            <div className="text-center py-8 px-4 border border-dashed border-[#D8C8B6] rounded-sm space-y-3">
              <p className="text-sm text-[#5F4B51]">Services are being updated. Message us on WhatsApp for pricing.</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B6B45] hover:bg-[#155637] rounded-sm transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Enquire on WhatsApp
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {servicesState.items.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Why Choose Paaru's */}
      <section className="py-12 lg:py-16 bg-[#F6F0E8] border-b border-[#E4D8CA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#9A7432] mb-1">Why Choose Paaru&apos;s</p>
              <h2 className="font-serif text-3xl font-semibold text-[#24161A]">Simple, Careful &amp; Neat</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div key={item.index} className="pt-4 border-t border-[#D8C8B6]">
                <p className="font-mono text-xs text-[#9A7432] mb-1.5 tabular-nums">{item.index}</p>
                <h3 className="font-serif text-xl font-semibold text-[#24161A]">{item.title}</h3>
                <p className="mt-1.5 text-sm text-[#5F4B51] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Work Gallery Preview */}
      <section className="py-14 lg:py-20 bg-white border-b border-[#E4D8CA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Gallery"
            title="Recent Works"
            action={
              <Link
                to="/my-works"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A1221] hover:text-[#3F0A15] whitespace-nowrap"
              >
                See full gallery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {worksState.loading ? (
            <CardSkeleton count={4} className="grid-cols-2 lg:grid-cols-4" />
          ) : worksState.error ? (
            <ErrorState
              compact
              title="Unable to load gallery"
              message={worksState.error.message}
              onRetry={loadData}
            />
          ) : worksState.items.length === 0 ? (
            <p className="text-sm text-[#5F4B51] py-8 border border-dashed border-[#D8C8B6] text-center rounded-sm">
              New studio photos coming soon.
            </p>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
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
                  <h3 className="mt-2.5 font-serif text-lg font-semibold text-[#24161A] group-hover:text-[#5A1221] transition-colors leading-snug">
                    {post.title}
                  </h3>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Customer Reviews */}
      <section className="py-14 lg:py-20 bg-[#FCF9F5] border-b border-[#E4D8CA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Reviews"
            title="Happy Customers"
            action={
              <Link
                to="/reviews"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A1221] hover:text-[#3F0A15] whitespace-nowrap"
              >
                All reviews &amp; write one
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
              No reviews yet. <Link to="/reviews" className="text-[#5A1221] underline">Share your experience</Link>.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviewsState.items.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Contact / WhatsApp CTA */}
      <section className="py-14 lg:py-18 bg-[#5A1221] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-white">
            Ready to book your saree pre-pleating?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#F1DFE3] max-w-xl mx-auto">
            Message us directly on WhatsApp or fill a 30-second inquiry form.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-medium bg-[#1B6B45] text-white hover:bg-[#155637] rounded-sm transition-colors whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Enquire on WhatsApp
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-medium bg-[#E2C992] text-[#24161A] hover:bg-[#D5B777] rounded-sm transition-colors whitespace-nowrap"
            >
              Contact Us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
