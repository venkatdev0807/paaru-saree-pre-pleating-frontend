import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Inbox, Phone, MessageCircle } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { usePagination } from '../../../hooks/usePagination.js';
import { getInquiries, updateInquiryStatus } from '../../inquiries/services/inquiryApi.js';
import { INQUIRY_STATUSES } from '../../../utils/constants.js';
import { formatDate } from '../../../utils/formatters.js';
import { buildTelUrl, buildWhatsAppUrl } from '../../../utils/whatsapp.js';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import { TableSkeleton } from '../../../components/common/LoadingSkeleton.jsx';

export default function AdminInquiriesPage() {
  useDocumentTitle('Inquiries');
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialStatus = searchParams.get('status') || 'all';
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [updatingId, setUpdatingId] = useState(null);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getInquiries();
      setInquiries(list);
    } catch (err) {
      setError(err);
      setInquiries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((inq) => {
      const matchStatus = statusFilter === 'all' || inq.status === statusFilter;
      const matchSearch =
        !q ||
        inq.customerName.toLowerCase().includes(q) ||
        (inq.phone || '').includes(q) ||
        (inq.serviceName || '').toLowerCase().includes(q) ||
        String(inq.id || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [inquiries, search, statusFilter]);

  const { page, setPage, totalPages, totalItems, pageSize, paginatedItems, resetPage } =
    usePagination(filtered, 10);

  const handleStatusChange = async (inq, nextStatus) => {
    setUpdatingId(inq.id);
    try {
      await updateInquiryStatus(inq.id, nextStatus);
      toast.success(`Inquiry status updated to ${nextStatus}.`);
      await loadInquiries();
    } catch (err) {
      toast.error(err.message || 'Could not update inquiry status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const changeFilter = (next) => {
    setStatusFilter(next);
    resetPage();
    if (next === 'all') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', next);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#24161A]">Customer Inquiries</h1>
        <p className="mt-1 text-sm text-[#5F4B51]">
          Review booking requests, update status, and contact customers via WhatsApp or phone.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDE3D7]/60 rounded-sm w-fit">
          {[{ value: 'all', label: 'All' }, ...INQUIRY_STATUSES].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => changeFilter(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer transition-colors whitespace-nowrap ${
                statusFilter === opt.value
                  ? 'bg-white text-[#5A1221] shadow-xs'
                  : 'text-[#5F4B51] hover:text-[#24161A]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="h-4 w-4 text-[#826D73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
            placeholder="Search name, phone, service..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-[#D8C8B6] rounded-sm focus:border-[#5A1221] focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : error ? (
        <ErrorState title="Could not load inquiries" message={error.message} onRetry={loadInquiries} />
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No inquiries match this view"
          description="New customer inquiries submitted from the Contact page will appear here."
        />
      ) : (
        <div className="bg-white border border-[#E4D8CA] rounded-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FCF9F5] border-b border-[#E4D8CA] text-xs font-medium text-[#826D73]">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Event Date</th>
                  <th className="px-5 py-3 text-right">Qty</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D7]">
                {paginatedItems.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[#FCF9F5] transition-colors">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/admin/inquiries/${inq.id}`}
                        className="font-medium text-[#24161A] hover:text-[#5A1221]"
                      >
                        {inq.customerName}
                      </Link>
                      <p className="text-xs text-[#826D73] tabular-nums">{inq.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[#5F4B51]">{inq.serviceName || '—'}</td>
                    <td className="px-5 py-3.5 text-[#5F4B51] tabular-nums whitespace-nowrap">
                      {formatDate(inq.eventDate)}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-[#24161A]">
                      {inq.sareeQuantity || 1}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        aria-label={`Update status for ${inq.customerName}`}
                        value={inq.status}
                        disabled={updatingId === inq.id}
                        onChange={(e) => handleStatusChange(inq, e.target.value)}
                        className="text-xs bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm px-2 py-1 focus:border-[#5A1221] focus:outline-none"
                      >
                        {INQUIRY_STATUSES.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={buildWhatsAppUrl(
                            inq.whatsappNumber || inq.phone,
                            `Namaste ${inq.customerName}, thank you for contacting Paaru's Saree Pre-Pleating regarding ${inq.serviceName || 'your booking'}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${inq.customerName}`}
                          className="p-2 text-[#1B6B45] hover:bg-[#F0FAF4] rounded-sm transition-colors"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                        <a
                          href={buildTelUrl(inq.phone)}
                          aria-label={`Call ${inq.customerName}`}
                          className="p-2 text-[#5F4B51] hover:text-[#5A1221] hover:bg-[#F6F0E8] rounded-sm transition-colors"
                        >
                          <Phone className="h-4 w-4" />
                        </a>
                        <Link
                          to={`/admin/inquiries/${inq.id}`}
                          className="text-xs font-medium text-[#5A1221] hover:underline whitespace-nowrap pl-1"
                        >
                          Details
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4">
            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
