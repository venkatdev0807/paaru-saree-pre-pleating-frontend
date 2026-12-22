import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Phone, Mail, Calendar } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { getInquiryById, updateInquiryStatus } from '../../inquiries/services/inquiryApi.js';
import { INQUIRY_STATUSES } from '../../../utils/constants.js';
import { formatDate, formatDateTime } from '../../../utils/formatters.js';
import { buildTelUrl, buildWhatsAppUrl } from '../../../utils/whatsapp.js';
import StatusText from '../../../components/common/StatusText.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';

export default function AdminInquiryDetailPage() {
  const { id } = useParams();
  useDocumentTitle(`Inquiry #${id}`);
  const toast = useToast();

  const [inquiry, setInquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadInquiry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getInquiryById(id);
      if (data) {
        setInquiry(data);
      } else {
        setError({ message: 'Inquiry not found.' });
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadInquiry();
  }, [loadInquiry]);

  const handleStatusChange = async (status) => {
    if (!inquiry) return;
    setUpdating(true);
    try {
      await updateInquiryStatus(inquiry.id, status);
      toast.success(`Inquiry marked as ${status}.`);
      await loadInquiry();
    } catch (err) {
      toast.error(err.message || 'Could not update status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#E4D8CA] rounded-sm p-8 animate-pulse space-y-4 max-w-3xl">
        <div className="h-6 w-48 bg-[#EDE3D7]" />
        <div className="h-24 w-full bg-[#F6F0E8]" />
      </div>
    );
  }

  if (error || !inquiry) {
    return (
      <ErrorState
        title="Inquiry unavailable"
        message={error?.message || 'Could not find this inquiry.'}
        onRetry={loadInquiry}
      />
    );
  }

  const whatsappUrl = buildWhatsAppUrl(
    inquiry.whatsappNumber || inquiry.phone,
    `Namaste ${inquiry.customerName}, thank you for your inquiry (#${inquiry.id}) at Paaru's Saree Pre-Pleating regarding ${inquiry.serviceName || 'our services'}.`
  );

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        to="/admin/inquiries"
        className="inline-flex items-center gap-2 text-sm text-[#5F4B51] hover:text-[#5A1221]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Inquiries
      </Link>

      <div className="bg-white border border-[#E4D8CA] rounded-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#EDE3D7]">
          <div>
            <p className="font-mono text-xs text-[#826D73]">Reference #{inquiry.id}</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#24161A]">
              {inquiry.customerName}
            </h1>
            <div className="mt-2 flex items-center gap-2 text-xs text-[#826D73]">
              <StatusText status={inquiry.status} />
              {inquiry.createdAt ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Received {formatDateTime(inquiry.createdAt)}</span>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1B6B45] hover:bg-[#155637] rounded-sm transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Open WhatsApp
            </a>
            <a
              href={buildTelUrl(inquiry.phone)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#F6F0E8] hover:bg-[#EDE3D7] text-[#24161A] border border-[#E4D8CA] rounded-sm transition-colors"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              Call Customer
            </a>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
          <div>
            <dt className="text-xs text-[#826D73]">Phone</dt>
            <dd className="mt-1 font-medium text-[#24161A] tabular-nums">{inquiry.phone || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#826D73]">WhatsApp</dt>
            <dd className="mt-1 font-medium text-[#24161A] tabular-nums">
              {inquiry.whatsappNumber || inquiry.phone || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#826D73]">Email</dt>
            <dd className="mt-1 font-medium text-[#24161A] flex items-center gap-1.5">
              {inquiry.email ? (
                <>
                  <Mail className="h-3.5 w-3.5 text-[#826D73]" aria-hidden="true" />
                  <a href={`mailto:${inquiry.email}`} className="hover:text-[#5A1221]">
                    {inquiry.email}
                  </a>
                </>
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#826D73]">Service Requested</dt>
            <dd className="mt-1 font-medium text-[#24161A]">{inquiry.serviceName || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#826D73]">Event Date</dt>
            <dd className="mt-1 font-medium text-[#24161A] flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-[#826D73]" aria-hidden="true" />
              {formatDate(inquiry.eventDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#826D73]">Saree Quantity</dt>
            <dd className="mt-1 font-medium text-[#24161A] tabular-nums">{inquiry.sareeQuantity || 1}</dd>
          </div>
        </dl>

        <div className="pt-5 border-t border-[#EDE3D7]">
          <p className="text-xs text-[#826D73] mb-2">Customer Message</p>
          <p className="text-sm text-[#24161A] leading-relaxed bg-[#FCF9F5] border border-[#EDE3D7] rounded-sm p-4">
            {inquiry.message || 'No additional notes provided.'}
          </p>
        </div>

        <div className="pt-5 border-t border-[#EDE3D7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#24161A]">Update Booking Status</p>
            <p className="text-xs text-[#826D73]">Select the current handling stage for this inquiry.</p>
          </div>
          <select
            value={inquiry.status}
            disabled={updating}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="px-4 py-2 text-sm bg-white border border-[#D8C8B6] rounded-sm focus:border-[#5A1221] focus:outline-none"
          >
            {INQUIRY_STATUSES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
