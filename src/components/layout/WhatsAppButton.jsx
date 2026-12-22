import { MessageCircle } from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { ENV } from '../../config/env.js';
import { BRAND_FALLBACK } from '../../utils/constants.js';
import { buildWhatsAppUrl } from '../../utils/whatsapp.js';

export default function WhatsAppButton() {
  const { business } = useBusiness();
  const number = business?.whatsappNumber || ENV.WHATSAPP_NUMBER;
  if (!number) return null;

  const url = buildWhatsAppUrl(
    number,
    `Hello ${business?.businessName || BRAND_FALLBACK.name}, I would like to enquire about saree pre-pleating.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#1B6B45] text-white shadow-lg hover:bg-[#155637] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6B45]"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="text-sm font-medium whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
