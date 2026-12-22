import { ENV } from '../config/env.js';
import { formatPhoneDigits } from './formatters.js';

export function buildWhatsAppUrl(number, message) {
  const digits = formatPhoneDigits(number || ENV.WHATSAPP_NUMBER) || ENV.WHATSAPP_NUMBER;
  const encoded = encodeURIComponent(message || '');
  return `https://wa.me/${digits}${encoded ? `?text=${encoded}` : ''}`;
}

export function buildInquiryWhatsAppMessage({
  inquiryId,
  customerName,
  phone,
  whatsapp,
  email,
  serviceName,
  eventDate,
  sareeCount,
  message,
}) {
  const lines = [
    "Hello Paaru's Saree Pre-Pleating,",
    'I would like to book / inquire about your saree pre-pleating service.',
    '',
    inquiryId ? `Reference ID: #${inquiryId}` : null,
    `Name: ${customerName || '-'}`,
    `Phone: ${phone || '-'}`,
    whatsapp ? `WhatsApp: ${whatsapp}` : null,
    email ? `Email: ${email}` : null,
    serviceName ? `Service: ${serviceName}` : null,
    eventDate ? `Event Date: ${eventDate}` : null,
    sareeCount ? `Number of Sarees: ${sareeCount}` : null,
    message ? `Notes: ${message}` : null,
    '',
    'Please share slot availability and next steps. Thank you!',
  ].filter((line) => line !== null);

  return lines.join('\n');
}

export function buildServiceInquiryWhatsAppMessage(serviceName, businessName) {
  return `Hello ${businessName || "Paaru's Saree Pre-Pleating"}, I would like to inquire about "${serviceName}". Please share availability and pricing details.`;
}

export function buildTelUrl(phone) {
  const digits = formatPhoneDigits(phone);
  return digits ? `tel:+${digits}` : '#';
}
