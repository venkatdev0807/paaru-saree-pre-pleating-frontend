import api from './api.js';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_FILE_SIZE_BYTES } from '../utils/constants.js';

/**
 * Admin-authenticated image upload via the Node.js backend (ImageKit proxy).
 *
 * Security:
 *   - IMAGEKIT_PRIVATE_KEY stays strictly on the Render backend.
 *   - Attaches the existing admin JWT via `{ requiresAuth: true }`.
 *
 * Endpoint contract (add to the separate Render backend):
 *   POST /api/upload/image (multipart/form-data: `image`, optional `folder`)
 *   Response: { success: true, secure_url: "https://ik.imagekit.io/...", url: "...", fileId: "..." }
 */
export function validateImageFile(file) {
  if (!file) {
    return 'Please choose an image file.';
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Unsupported format. Please upload a JPG, PNG, WebP, or GIF image.';
  }
  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return 'Image must be 10 MB or smaller.';
  }
  return null;
}

export async function uploadImage(file, { folder = '/paaru-saree', onUploadProgress } = {}) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw {
      isNormalized: true,
      status: 400,
      message: validationError,
    };
  }

  const formData = new FormData();
  formData.append('image', file);
  if (folder) {
    formData.append('folder', folder);
  }

  const { data } = await api.post('/api/upload/image', formData, {
    requiresAuth: true,
    timeout: 60000,
    onUploadProgress,
  });

  const secureUrl =
    data?.secure_url ||
    data?.url ||
    data?.data?.secure_url ||
    data?.data?.url ||
    '';

  if (!secureUrl) {
    throw {
      isNormalized: true,
      status: 500,
      message: 'Upload succeeded, but the server did not return an image URL.',
    };
  }

  return {
    success: Boolean(data?.success ?? true),
    secureUrl,
    url: secureUrl,
    fileId: data?.fileId || data?.data?.fileId || null,
  };
}
