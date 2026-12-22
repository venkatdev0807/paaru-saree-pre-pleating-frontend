import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MessageCircle } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useBusiness } from '../../../context/BusinessContext.jsx';
import { getServiceById } from '../services/serviceApi.js';
import { ENV } from '../../../config/env.js';
import { BRAND_FALLBACK } from '../../../utils/constants.js';
import { formatCurrency } from '../../../utils/formatters.js';
import { buildServiceInquiryWhatsAppMessage, buildWhatsAppUrl } from '../../../utils/whatsapp.js';
import ImageWithFallback from '../../../components/common/ImageWithFallback.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';

export default function ServiceDetailPage() {
  const { id } = useParams();
  const { business } = useBusiness();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useDocumentTitle(service?.serviceName || 'Service Details');

  const loadService = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getServiceById(id);
      if (data) {
        setService(data);
      } else {
        setError({ message: 'This service could not be found or is no longer active.' });
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadService();
  }, [loadService]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-7 aspect-[4/3] bg-[#EDE3D7] rounded-sm" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-28 bg-[#EDE3D7]" />
            <div className="h-10 w-3/4 bg-[#EDE3D7]" />
            <div className="h-24 w-full bg-[#F6F0E8]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <ErrorState
          title="Service not available"
          message={error?.message || 'Unable to load this service.'}
          onRetry={loadService}
          extraAction={
            <Link to="/services" className="text-sm font-medium text-[#5A1221] hover:underline">
              Back to Services
            </Link>
          }
        />
      </div>
    );
  }

  const whatsappNumber = business?.whatsappNumber || ENV.WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    buildServiceInquiryWhatsAppMessage(service.serviceName, business?.businessName || BRAND_FALLBACK.name)
  );

  return (
    <div className="py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm text-[#5F4B51] hover:text-[#5A1221] mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all services
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <div className="aspect-[4/3] bg-[#F6F0E8] border border-[#E4D8CA] rounded-sm overflow-hidden">
              <ImageWithFallback
                src={service.image}
                alt={service.serviceName}
                fallbackTitle={service.serviceName}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E4D8CA] rounded-sm p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3F0A15] leading-tight">
                {service.serviceName}
              </h1>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-4 py-4 border-y border-[#EDE3D7]">
              <div>
                <p className="text-xs text-[#826D73]">Price</p>
                <p className="font-serif text-3xl font-semibold text-[#24161A] tabular-nums">
                  {formatCurrency(service.price)}
                </p>
              </div>
              {service.duration ? (
                <div className="flex items-center gap-1.5 text-sm text-[#5F4B51]">
                  <Clock className="h-4 w-4 text-[#9A7432]" aria-hidden="true" />
                  <span>{service.duration}</span>
                </div>
              ) : null}
            </div>

            <p className="text-[15px] text-[#5F4B51] leading-relaxed">{service.description}</p>

            <div className="space-y-3 pt-2">
              <Link
                to={`/contact?serviceId=${encodeURIComponent(service.id)}`}
                className="flex items-center justify-center w-full px-6 py-3.5 text-sm font-medium text-white bg-[#5A1221] hover:bg-[#3F0A15] rounded-sm transition-colors"
              >
                Book This Service
              </Link>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full px-6 py-3.5 text-sm font-medium text-[#1B6B45] border border-[#1B6B45]/35 hover:bg-[#F0FAF4] rounded-sm transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Inquire via WhatsApp
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
