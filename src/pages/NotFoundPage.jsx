import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 py-20 text-center">
      <p className="font-mono text-xs text-[#9A7432] tracking-wider mb-3">404</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#3F0A15] leading-tight">
        This page could not be found
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[#5F4B51] max-w-md leading-relaxed">
        The link may be outdated or moved. Explore our saree pre-pleating services or return to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-white bg-[#5A1221] hover:bg-[#3F0A15] rounded-sm transition-colors"
        >
          Back to Home
        </Link>
        <Link
          to="/services"
          className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-[#5A1221] border border-[#5A1221]/35 hover:bg-[#F6E7EA] rounded-sm transition-colors"
        >
          Browse Services
        </Link>
      </div>
    </div>
  );
}
