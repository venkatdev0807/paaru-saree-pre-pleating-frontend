import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { BRAND_ASSETS } from '../../config/assets.js';
import { BRAND_FALLBACK } from '../../utils/constants.js';
import { ENV, resolveMediaUrl } from '../../config/env.js';
import { formatFullAddress } from '../../utils/formatters.js';
import { buildWhatsAppUrl, buildTelUrl } from '../../utils/whatsapp.js';

export default function Footer() {
  const { business } = useBusiness();
  const brandName = business?.businessName || BRAND_FALLBACK.name;
  const logoSrc = business?.profileImage ? resolveMediaUrl(business.profileImage) : BRAND_ASSETS.logo;
  const fullAddress = formatFullAddress(business);
  const whatsappNumber = business?.whatsappNumber || ENV.WHATSAPP_NUMBER;
  const whatsappUrl = whatsappNumber
    ? buildWhatsAppUrl(
        whatsappNumber,
        `Hello ${brandName}, I would like to enquire about saree pre-pleating services.`
      )
    : null;

  return (
    <footer className="bg-[#24161A] text-[#F6F0E8] border-t border-[#3F2A30]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={logoSrc}
                alt={`${brandName} logo`}
                className="h-12 w-12 rounded-full object-cover bg-white border border-[#C8A45D]/50 shrink-0"
              />
              <div>
                <p className="font-serif text-2xl font-semibold text-white leading-tight">
                  {brandName}
                </p>
                <p className="text-xs tracking-wide text-[#E2C992] mt-0.5">
                  {BRAND_FALLBACK.tagline}
                </p>
              </div>
            </div>
            {business?.description ? (
              <p className="text-sm text-[#D9CCD0] leading-relaxed max-w-md">
                {business.description}
              </p>
            ) : null}
            {whatsappUrl ? (
              <div className="pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-[#24161A] bg-[#E2C992] hover:bg-[#D5B777] rounded-sm transition-colors"
                >
                  Message on WhatsApp
                </a>
              </div>
            ) : null}
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#E2C992]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D9CCD0]">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/my-works" className="hover:text-white transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-white transition-colors">
                  Customer Reviews
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact &amp; Inquiry
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#E2C992]">
              Studio Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#D9CCD0]">
              {fullAddress ? (
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#E2C992] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{fullAddress}</span>
                </li>
              ) : null}
              {business?.phone ? (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#E2C992] shrink-0" aria-hidden="true" />
                  <a href={buildTelUrl(business.phone)} className="hover:text-white transition-colors tabular-nums">
                    {business.phone}
                  </a>
                </li>
              ) : null}
              {business?.email ? (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#E2C992] shrink-0" aria-hidden="true" />
                  <a href={`mailto:${business.email}`} className="hover:text-white transition-colors break-all">
                    {business.email}
                  </a>
                </li>
              ) : null}
              {business?.openingHours ? (
                <li className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-[#E2C992] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{business.openingHours}</span>
                </li>
              ) : null}
              {!business ? (
                <li className="text-xs text-[#B9A7AC]">
                  Contact details load directly from the studio profile API.
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#3F2A30] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B9A7AC]">
          <p>
            © {new Date().getFullYear()} {brandName}.
            {business?.city ? ` ${business.city}, ${business.state || 'India'}.` : ''}
          </p>
          <Link to="/admin/login" className="hover:text-[#E2C992] transition-colors">
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
