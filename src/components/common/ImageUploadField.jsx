import { useRef, useState } from 'react';
import { RefreshCw, Trash2, Upload } from 'lucide-react';
import { resolveMediaUrl } from '../../config/env.js';
import { uploadImage, validateImageFile } from '../../services/uploadApi.js';
import ImageWithFallback from './ImageWithFallback.jsx';

/**
 * Simple, mobile-friendly image upload field backed by POST /api/upload/image (ImageKit via backend).
 * Supports preview, replace, remove, progress bar, and clear inline validation/errors.
 */
export default function ImageUploadField({
  label = 'Image',
  value = '',
  onChange,
  folder = '/paaru-saree',
  aspectClass = 'aspect-[4/3] max-w-xs',
  fallbackPreview = '',
  helperText = 'JPG, PNG, WebP, or GIF (max 10 MB).',
  disabled = false,
  error: externalError = '',
  rounded = false,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const displayError = error || externalError;
  const previewSrc = value ? resolveMediaUrl(value) : fallbackPreview;

  const triggerPicker = () => {
    if (disabled || uploading) return;
    inputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    // Reset input so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    const validationMsg = validateImageFile(file);
    if (validationMsg) {
      setError(validationMsg);
      return;
    }

    setError('');
    setUploading(true);
    setProgress(0);

    try {
      const result = await uploadImage(file, {
        folder,
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      onChange?.(result.secureUrl);
    } catch (err) {
      if (err?.status === 404) {
        setError('Image upload endpoint (/api/upload/image) is not deployed on the backend yet.');
      } else {
        setError(err?.message || 'Failed to upload image. Please try again.');
      }
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleRemove = () => {
    setError('');
    onChange?.('');
  };

  return (
    <div className="space-y-3">
      {label ? <span className="block text-sm font-medium text-[#24161A]">{label}</span> : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="sr-only"
        disabled={disabled || uploading}
      />

      {previewSrc ? (
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className={`relative overflow-hidden border border-[#E4D8CA] bg-[#F6F0E8] shrink-0 ${
              rounded ? 'h-24 w-24 rounded-full' : `${aspectClass} w-full sm:w-48 rounded-sm`
            }`}
          >
            <ImageWithFallback
              src={previewSrc}
              alt={`${label} preview`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={triggerPicker}
              disabled={disabled || uploading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-[#24161A] bg-[#F6F0E8] hover:bg-[#EDE3D7] border border-[#D8C8B6] rounded-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {value ? (
                <>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Replace Image
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Upload Image
                </>
              )}
            </button>

            {value ? (
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled || uploading}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-sm transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Remove
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={triggerPicker}
          disabled={disabled || uploading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#5A1221] bg-[#FCF9F5] hover:bg-[#F6E7EA] border border-dashed border-[#C8A45D] rounded-sm transition-colors disabled:opacity-60 cursor-pointer"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          Upload Image
        </button>
      )}

      {uploading ? (
        <div className="max-w-sm space-y-1">
          <div className="flex justify-between text-xs text-[#5F4B51] tabular-nums">
            <span>Uploading to ImageKit…</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-[#EDE3D7] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#5A1221] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}

      {displayError ? (
        <p className="text-xs text-[#991B1B]" role="alert">
          {displayError}
        </p>
      ) : (
        <p className="text-xs text-[#826D73]">{helperText}</p>
      )}
    </div>
  );
}
