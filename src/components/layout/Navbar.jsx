import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, X } from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { BRAND_ASSETS } from '../../config/assets.js';
import { ENV, resolveMediaUrl } from '../../config/env.js';
import { BRAND_FALLBACK } from '../../utils/constants.js';
import { buildWhatsAppUrl } from '../../utils/whatsapp.js';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Services' },
  { to: '/my-works', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { business } = useBusiness();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const brandName = business?.businessName || BRAND_FALLBACK.name;
  const logoSrc = business?.profileImage ? resolveMediaUrl(business.profileImage) : BRAND_ASSETS.logo;
  const whatsappNumber = business?.whatsappNumber || ENV.WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hello ${brandName}, I would like to enquire about saree pre-pleating services.`
  );

  return (
    <header className="sticky top-0 z-40 bg-[#FCF9F5]/95 backdrop-blur-sm border-b border-[#E4D8CA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5A1221]"
        >
          <img
            src={logoSrc}
            alt={`${brandName} logo`}
            className="h-10 w-10 rounded-full object-cover border border-[#C8A45D]/60 bg-white shrink-0"
          />
          <span className="font-serif text-xl sm:text-[22px] font-semibold tracking-tight text-[#3F0A15] whitespace-nowrap">
            {brandName}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                  isActive
                    ? 'text-[#5A1221] border-[#5A1221]'
                    : 'text-[#5F4B51] border-transparent hover:text-[#24161A] hover:border-[#C8A45D]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1B6B45] hover:bg-[#155637] rounded-sm whitespace-nowrap shrink-0 transition-colors duration-150"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center h-11 w-11 -mr-2 text-[#24161A] hover:bg-[#F6F0E8] rounded-sm transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          className="md:hidden bg-[#FCF9F5] border-t border-[#E4D8CA] px-4 py-4 space-y-1"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `block px-3 py-3 text-base font-medium rounded-sm transition-colors ${
                  isActive ? 'bg-[#F6E7EA] text-[#5A1221]' : 'text-[#24161A] hover:bg-[#F6F0E8]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-[#E4D8CA]">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full px-5 py-3 text-sm font-medium text-white bg-[#1B6B45] hover:bg-[#155637] rounded-sm transition-colors"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Enquire on WhatsApp
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
