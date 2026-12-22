import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import ImageWithFallback from '../../../components/common/ImageWithFallback.jsx';
import { useBusiness } from '../../../context/BusinessContext.jsx';
import { ENV } from '../../../config/env.js';
import { BRAND_FALLBACK } from '../../../utils/constants.js';
import { formatCurrency, truncateText } from '../../../utils/formatters.js';
import { buildServiceInquiryWhatsAppMessage, buildWhatsAppUrl } from '../../../utils/whatsapp.js';

export default function ServiceCard({ service }) {
  const { business } = useBusiness();
  const whatsappNumber = business?.whatsappNumber || ENV.WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    buildServiceInquiryWhatsAppMessage(service.serviceName, business?.businessName || BRAND_FALLBACK.name)
  );

  return (
    <article className="group flex flex-col bg-white border border-[#E4D8CA] rounded-sm overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/services/${service.id}`} className="block aspect-[4/3] overflow-hidden bg-[#F6F0E8]">
        <ImageWithFallback
          src={service.image}
          alt={service.serviceName}
          fallbackTitle={service.serviceName}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex-1 flex flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <Link to={`/services/${service.id}`}>
            <h3 className="font-serif text-[22px] font-semibold text-[#24161A] leading-snug group-hover:text-[#5A1221] transition-colors">
              {service.serviceName}
            </h3>
          </Link>
          <span className="text-[15px] font-semibold text-[#3F0A15] tabular-nums shrink-0">
            {formatCurrency(service.price)}
          </span>
        </div>

        {service.duration ? (
          <p className="mt-0.5 text-xs text-[#826D73] whitespace-nowrap">{service.duration}</p>
        ) : null}

        <p className="mt-2.5 text-sm text-[#5F4B51] leading-relaxed flex-1">
          {truncateText(service.description, 100)}
        </p>

        <div className="mt-5 pt-4 border-t border-[#EDE3D7] flex items-center justify-between gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B6B45] hover:text-[#155637] whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
          <Link
            to={`/services/${service.id}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-[#5A1221] hover:text-[#3F0A15] whitespace-nowrap"
          >
            Details
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
