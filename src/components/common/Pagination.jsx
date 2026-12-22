import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalPages <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <nav
      className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E4D8CA] pt-4 text-sm text-[#5F4B51]"
      aria-label="Pagination"
    >
      <p className="tabular-nums text-xs">
        Showing <span className="font-medium text-[#24161A]">{start}</span>–
        <span className="font-medium text-[#24161A]">{end}</span> of{' '}
        <span className="font-medium text-[#24161A]">{totalItems}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E4D8CA] bg-white text-[#24161A] rounded-sm hover:bg-[#F6F0E8] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Previous
        </button>
        <span className="px-2 text-xs tabular-nums text-[#5F4B51]">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E4D8CA] bg-white text-[#24161A] rounded-sm hover:bg-[#F6F0E8] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
