import { useSearchParams } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useBusiness } from '../../../context/BusinessContext.jsx';
import { ENV } from '../../../config/env.js';
import { BRAND_FALLBACK } from '../../../utils/constants.js';
import { formatFullAddress } from '../../../utils/formatters.js';
import { buildTelUrl, buildWhatsAppUrl } from '../../../utils/whatsapp.js';
import InquiryForm from '../components/InquiryForm.jsx';

export default function ContactPage() {
  useDocumentTitle('Contact & Inquiry');
  const { business } = useBusiness();
  const [searchParams] = useSearchParams();

  const preselectedServiceId = searchParams.get('serviceId') || '';
  const fullAddress = formatFullAddress(business);
  const whatsappNumber = business?.whatsappNumber || ENV.WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hello ${business?.businessName || BRAND_FALLBACK.name}, I would like to enquire about saree pre-pleating availability.`
  );

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium tracking-wide text-[#9A7432] mb-2">Studio Appointments</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#3F0A15] leading-tight">
            Contact &amp; Booking Inquiry
          </h1>
          <p className="mt-3 text-[15px] text-[#5F4B51] leading-relaxed">
            Share your event date, number of sarees, and preferred service. We confirm drop-off slots over WhatsApp or
            phone.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#F6F0E8] border border-[#E4D8CA] rounded-sm p-6 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#24161A]">Studio Details</h2>

              <ul className="space-y-4 text-sm text-[#5F4B51]">
                {fullAddress ? (
                  <li className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-[#5A1221] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#24161A]">Location</p>
                      <p className="mt-0.5">{fullAddress}</p>
                    </div>
                  </li>
                ) : null}

                {business?.phone ? (
                  <li className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-[#5A1221] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#24161A]">Phone</p>
                      <a
                        href={buildTelUrl(business.phone)}
                        className="mt-0.5 block hover:text-[#5A1221] transition-colors tabular-nums"
                      >
                        {business.phone}
                      </a>
                    </div>
                  </li>
                ) : null}

                {business?.email ? (
                  <li className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-[#5A1221] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#24161A]">Email</p>
                      <a
                        href={`mailto:${business.email}`}
                        className="mt-0.5 block hover:text-[#5A1221] transition-colors break-all"
                      >
                        {business.email}
                      </a>
                    </div>
                  </li>
                ) : null}

                {business?.openingHours ? (
                  <li className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-[#5A1221] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#24161A]">Opening Hours</p>
                      <p className="mt-0.5">{business.openingHours}</p>
                    </div>
                  </li>
                ) : null}

                {!business ? (
                  <li className="text-xs text-[#826D73]">
                    Studio contact information loads live from the backend business profile API.
                  </li>
                ) : null}
              </ul>

              {whatsappUrl ? (
                <div className="pt-4 border-t border-[#E4D8CA]">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-5 py-2.5 text-sm font-medium text-white bg-[#1B6B45] hover:bg-[#155637] rounded-sm transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Direct WhatsApp Chat
                  </a>
                </div>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-8">
            <InquiryForm preselectedServiceId={preselectedServiceId} />
          </div>
        </div>
      </div>
    </div>
  );
}
