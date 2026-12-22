import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button.jsx';

export default function ErrorState({
  title = 'Unable to load content',
  message = 'Something went wrong while contacting the server.',
  onRetry,
  actionLabel = 'Try again',
  extraAction,
  compact = false,
}) {
  return (
    <div
      className={`border border-[#E4D8CA] bg-white rounded-sm text-center ${compact ? 'px-5 py-6' : 'px-6 py-12'}`}
      role="alert"
    >
      <AlertCircle className="h-6 w-6 mx-auto text-[#991B1B] mb-3" aria-hidden="true" />
      <h3 className="font-serif text-xl font-semibold text-[#24161A]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#5F4B51] max-w-md mx-auto leading-relaxed">{message}</p>
      {(onRetry || extraAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {onRetry ? (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              {actionLabel}
            </Button>
          ) : null}
          {extraAction}
        </div>
      )}
    </div>
  );
}
