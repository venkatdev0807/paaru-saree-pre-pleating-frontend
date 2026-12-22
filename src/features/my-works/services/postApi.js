import api from '../../../services/api.js';
import { extractArray } from '../../../utils/formatters.js';

/**
 * My Works / Posts API
 * - GET    /api/posts             (Public — published posts only)
 * - GET    /api/posts/admin       (Protected — all posts)
 * - POST   /api/posts             (Protected — multipart/form-data: title, description, media)
 * - PUT    /api/posts/:id         (Protected — multipart/form-data: title, description, media)
 * - PATCH  /api/posts/:id/publish (Protected — JSON: { is_published: boolean })
 * - DELETE /api/posts/:id         (Protected)
 */

export function adaptPost(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const mediaUrl = raw.media_url ?? '';
  const inferredType =
    raw.media_type ?? (/\.(mp4|webm|mov)(\?|$)/i.test(mediaUrl) ? 'video' : 'image');

  return {
    id: raw.id,
    title: raw.title ?? '',
    description: raw.description ?? '',
    mediaType: inferredType,
    mediaUrl,
    isPublished: raw.is_published === undefined ? true : Boolean(Number(raw.is_published)),
    createdAt: raw.created_at ?? null,
  };
}

// Public: GET /api/posts
export async function getPublishedPosts() {
  const { data } = await api.get('/api/posts');
  return extractArray(data, 'posts').map(adaptPost).filter(Boolean);
}

// Protected: GET /api/posts/admin
export async function getAdminPosts() {
  const { data } = await api.get('/api/posts/admin', {
    requiresAuth: true,
  });
  return extractArray(data, 'posts').map(adaptPost).filter(Boolean);
}

// Protected: POST /api/posts
export async function createPost({ title, description, file }, onUploadProgress) {
  const formData = new FormData();
  formData.append('title', title.trim());
  if (description !== undefined && description !== null) {
    formData.append('description', description.trim());
  }
  if (file) {
    formData.append('media', file);
  }

  const { data } = await api.post('/api/posts', formData, {
    requiresAuth: true,
    timeout: 120000,
    onUploadProgress,
  });
  return data;
}

// Protected: PUT /api/posts/:id
export async function updatePost(id, { title, description, file }, onUploadProgress) {
  const formData = new FormData();
  if (title !== undefined) formData.append('title', title.trim());
  if (description !== undefined) formData.append('description', description.trim());
  if (file) {
    formData.append('media', file);
  }

  const { data } = await api.put(`/api/posts/${id}`, formData, {
    requiresAuth: true,
    timeout: 120000,
    onUploadProgress,
  });
  return data;
}

// Protected: PATCH /api/posts/:id/publish
export async function setPostPublished(id, isPublished) {
  const { data } = await api.patch(
    `/api/posts/${id}/publish`,
    { is_published: Boolean(isPublished) },
    { requiresAuth: true }
  );
  return data;
}

// Protected: DELETE /api/posts/:id
export async function deletePost(id) {
  const { data } = await api.delete(`/api/posts/${id}`, {
    requiresAuth: true,
  });
  return data;
}
