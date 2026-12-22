import api from '../../../services/api.js';
import { extractArray } from '../../../utils/formatters.js';

/**
 * Customer & Admin Chat API
 * Public (identified by phone number — not secure customer auth):
 * - POST  /api/chat/conversations
 * - POST  /api/chat/conversations/:id/messages
 *
 * Protected (JWT required):
 * - GET   /api/chat/admin/conversations
 * - GET   /api/chat/admin/conversations/:id/messages
 * - POST  /api/chat/admin/conversations/:id/messages
 * - PATCH /api/chat/admin/conversations/:id/read
 * - PATCH /api/chat/admin/conversations/:id/status (open | closed)
 */

export function adaptConversation(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id,
    customerName: raw.customer_name ?? 'Customer',
    customerPhone: raw.customer_phone ?? '',
    status: String(raw.status ?? 'open').toLowerCase(),
    unreadCount: Number(raw.unread_count ?? 0),
    lastMessage: raw.last_message ?? raw.latest_message ?? '',
    updatedAt: raw.updated_at ?? raw.last_message_at ?? raw.created_at ?? null,
    createdAt: raw.created_at ?? null,
  };
}

export function adaptMessage(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id,
    senderType: String(raw.sender_type ?? raw.sender ?? 'customer').toLowerCase(),
    message: raw.message ?? raw.content ?? '',
    isRead: raw.is_read === undefined ? true : Boolean(Number(raw.is_read)),
    createdAt: raw.created_at ?? null,
  };
}

// Public: POST /api/chat/conversations
export async function startCustomerConversation({ customerName, customerPhone, message }) {
  const { data } = await api.post('/api/chat/conversations', {
    customer_name: customerName.trim(),
    customer_phone: customerPhone.trim(),
    message: message.trim(),
  });
  return {
    success: Boolean(data?.success),
    message: data?.message || 'Conversation created successfully',
    conversationId: data?.conversation_id ?? null,
  };
}

// Public: POST /api/chat/conversations/:id/messages
export async function sendCustomerMessage(conversationId, { customerPhone, message }) {
  const { data } = await api.post(`/api/chat/conversations/${conversationId}/messages`, {
    customer_phone: customerPhone.trim(),
    message: message.trim(),
  });
  return data;
}

// Protected: GET /api/chat/admin/conversations
export async function getAdminConversations() {
  const { data } = await api.get('/api/chat/admin/conversations', {
    requiresAuth: true,
  });
  return extractArray(data, 'conversations').map(adaptConversation).filter(Boolean);
}

// Protected: GET /api/chat/admin/conversations/:id/messages
export async function getAdminConversationMessages(conversationId) {
  const { data } = await api.get(`/api/chat/admin/conversations/${conversationId}/messages`, {
    requiresAuth: true,
  });
  return extractArray(data, 'messages').map(adaptMessage).filter(Boolean);
}

// Protected: POST /api/chat/admin/conversations/:id/messages
export async function sendAdminReply(conversationId, message) {
  const { data } = await api.post(
    `/api/chat/admin/conversations/${conversationId}/messages`,
    { message: message.trim() },
    { requiresAuth: true }
  );
  return data;
}

// Protected: PATCH /api/chat/admin/conversations/:id/read
export async function markConversationRead(conversationId) {
  const { data } = await api.patch(
    `/api/chat/admin/conversations/${conversationId}/read`,
    {},
    { requiresAuth: true }
  );
  return data;
}

// Protected: PATCH /api/chat/admin/conversations/:id/status
export async function updateConversationStatus(conversationId, status) {
  const { data } = await api.patch(
    `/api/chat/admin/conversations/${conversationId}/status`,
    { status },
    { requiresAuth: true }
  );
  return data;
}
