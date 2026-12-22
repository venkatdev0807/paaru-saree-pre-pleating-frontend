import api from '../../../services/api.js';
import { extractArray } from '../../../utils/formatters.js';

/**
 * Customer Inquiries API
 * - POST /api/inquiries            (Public — returns inquiry_id and whatsapp_url)
 * - GET  /api/inquiries            (Protected)
 * - PUT  /api/inquiries/:id/status (Protected — new | contacted | completed | cancelled)
 */

export function adaptInquiry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id,
    customerName: raw.customer_name ?? '',
    phone: raw.phone ?? '',
    whatsappNumber: raw.whatsapp_number ?? '',
    email: raw.email ?? '',
    serviceId: raw.service_id ?? '',
    serviceName: raw.service_name ?? '',
    eventDate: raw.event_date ?? '',
    sareeQuantity: raw.saree_quantity ?? 1,
    message: raw.message ?? '',
    status: String(raw.status ?? 'new').toLowerCase(),
    createdAt: raw.created_at ?? null,
  };
}

// Public: POST /api/inquiries
export async function submitInquiry(payload) {
  const body = {
    customer_name: payload.customerName.trim(),
    phone: payload.phone.trim(),
    whatsapp_number: (payload.whatsapp || payload.phone).trim(),
    email: payload.email?.trim() || '',
    service_id: Number(payload.serviceId),
    event_date: payload.eventDate || null,
    saree_quantity: Number(payload.sareeQuantity || 1),
    message: payload.message?.trim() || '',
  };

  const { data } = await api.post('/api/inquiries', body);
  return {
    success: Boolean(data?.success),
    message: data?.message || 'Inquiry submitted successfully',
    inquiryId: data?.inquiry_id ?? null,
    whatsappUrl: data?.whatsapp_url || null,
  };
}

// Protected: GET /api/inquiries
export async function getInquiries() {
  const { data } = await api.get('/api/inquiries', {
    requiresAuth: true,
  });
  return extractArray(data, 'inquiries').map(adaptInquiry).filter(Boolean);
}

// Protected: lookup single inquiry via GET /api/inquiries
export async function getInquiryById(id) {
  const list = await getInquiries();
  return list.find((item) => String(item.id) === String(id)) || null;
}

// Protected: PUT /api/inquiries/:id/status
export async function updateInquiryStatus(id, status) {
  const { data } = await api.put(
    `/api/inquiries/${id}/status`,
    { status },
    { requiresAuth: true }
  );
  return data;
}
