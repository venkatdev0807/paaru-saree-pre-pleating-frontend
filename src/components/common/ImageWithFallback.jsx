import { useState } from 'react';
import { resolveMediaUrl } from '../../config/env.js';
import { Sparkles } from 'lucide-react';

export default function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle = '',
  objectPosition = 'center',
  loading = 'lazy',
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(src);

  if (!resolved || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || 'Saree showcase image'}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F6F0E8] via-[#EDE3D7] to-[#E9D7DB] text-[#5A1221] p-4 text-center ${className}`}
      >
        <Sparkles className="h-6 w-6 opacity-50 mb-2" aria-hidden="true" />
        {fallbackTitle ? (
          <span className="font-serif text-base font-medium leading-tight max-w-[16rem] text-[#3F0A15]">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt || fallbackTitle}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ objectPosition }}
      className={className}
    />
  );
}
