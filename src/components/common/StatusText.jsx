import { getStatusLabel } from '../../utils/formatters.js';

const COLOR_MAP = {
  approved: 'text-[#166534]',
  completed: 'text-[#166534]',
  published: 'text-[#166534]',
  active: 'text-[#166534]',
  open: 'text-[#166534]',
  new: 'text-[#92400E]',
  pending: 'text-[#92400E]',
  contacted: 'text-[#7B2234]',
  unpublished: 'text-[#5F4B51]',
  inactive: 'text-[#5F4B51]',
  closed: 'text-[#5F4B51]',
  rejected: 'text-[#991B1B]',
  cancelled: 'text-[#991B1B]',
};

export default function StatusText({ status, className = '' }) {
  const key = String(status || '').toLowerCase();
  const color = COLOR_MAP[key] || 'text-[#5F4B51]';
  return (
    <span className={`text-xs font-semibold ${color} whitespace-nowrap ${className}`}>
      {getStatusLabel(status)}
    </span>
  );
}
