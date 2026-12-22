import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#5A1221] text-white hover:bg-[#3F0A15] border border-[#5A1221] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A1221]',
  secondary:
    'bg-[#F6F0E8] text-[#24161A] hover:bg-[#EDE3D7] border border-[#E4D8CA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A1221]',
  outline:
    'bg-transparent text-[#5A1221] hover:bg-[#F6E7EA] border border-[#5A1221]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A1221]',
  ghost:
    'bg-transparent text-[#24161A] hover:bg-[#F6F0E8] border border-transparent',
  danger:
    'bg-[#991B1B] text-white hover:bg-[#7F1D1D] border border-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B]',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3 text-sm',
};

const Button = forwardRef(function Button(
  {
    type = 'button',
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    className = '',
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
});

export default Button;
