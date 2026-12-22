import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { checkHealth } from '../../../services/businessApi.js';
import { getServices } from '../../services/services/serviceApi.js';
import { getInquiries } from '../../inquiries/services/inquiryApi.js';
import { getAdminReviews } from '../../reviews/services/reviewApi.js';
import { getAdminPosts } from '../../my-works/services/postApi.js';
import { getAdminConversations } from '../../chat/services/chatApi.js';
import { formatDate } from '../../../utils/formatters.js';
import Button from '../../../components/common/Button.jsx';
import StatusText from '../../../components/common/StatusText.jsx';

export default function AdminDashboardPage() {
  useDocumentTitle('Admin Dashboard');

  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState({ ok: null, message: '' });
  const [counts, setCounts] = useState({
    services: 0,
    inquiries: 0,
    newInquiries: 0,
    pendingReviews: 0,
    publishedPosts: 0,
    openChats: 0,
  });
  const [recentInquiries, setRecentInquiries] = useState([]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    const [healthRes, servicesRes, inquiriesRes, reviewsRes, postsRes, chatsRes] =
      await Promise.allSettled([
        checkHealth(),
        getServices(),
        getInquiries(),
        getAdminReviews(),
        getAdminPosts(),
        getAdminConversations(),
      ]);

    if (healthRes.status === 'fulfilled') {
      setHealth({
        ok: Boolean(healthRes.value?.success ?? true),
        message: healthRes.value?.message || 'Connected',
      });
    } else {
      setHealth({ ok: false, message: 'Server unreachable' });
    }

    const servicesList = servicesRes.status === 'fulfilled' ? servicesRes.value : [];
    const inquiriesList = inquiriesRes.status === 'fulfilled' ? inquiriesRes.value : [];
    const reviewsList = reviewsRes.status === 'fulfilled' ? reviewsRes.value : [];
    const postsList = postsRes.status === 'fulfilled' ? postsRes.value : [];
    const chatsList = chatsRes.status === 'fulfilled' ? chatsRes.value : [];

    setCounts({
      services: servicesList.length,
      inquiries: inquiriesList.length,
      newInquiries: inquiriesList.filter((i) => i.status === 'new').length,
      pendingReviews: reviewsList.filter((r) => r.status === 'pending').length,
      publishedPosts: postsList.filter((p) => p.isPublished).length,
      openChats: chatsList.filter((c) => c.status === 'open').length,
    });

    setRecentInquiries(inquiriesList.slice(0, 6));
    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const overviewCards = [
    { label: 'Active Services', value: counts.services, to: '/admin/services' },
    { label: 'Total Inquiries', value: counts.inquiries, to: '/admin/inquiries' },
    { label: 'New Inquiries', value: counts.newInquiries, to: '/admin/inquiries?status=new' },
    { label: 'Pending Reviews', value: counts.pendingReviews, to: '/admin/reviews' },
    { label: 'Published Works', value: counts.publishedPosts, to: '/admin/my-works' },
    { label: 'Open Chats', value: counts.openChats, to: '/admin/chat' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#24161A]">Studio Overview</h1>
          <p className="mt-1 text-sm text-[#5F4B51]">
            Live totals aggregated directly from your backend records.
            {health.ok !== null ? (
              <span className="ml-2 text-xs text-[#826D73]">
                · Server status:{' '}
                <span className={health.ok ? 'font-medium text-[#166534]' : 'font-medium text-[#991B1B]'}>
                  {health.ok ? 'Connected' : 'Unreachable'}
                </span>
              </span>
            ) : null}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={loadDashboard} loading={loading}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {overviewCards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="bg-white border border-[#E4D8CA] rounded-sm p-5 hover:border-[#5A1221]/40 transition-colors"
          >
            <p className="text-xs text-[#826D73]">{card.label}</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#3F0A15] tabular-nums">
              {loading ? '—' : card.value}
            </p>
          </Link>
        ))}
      </div>

      <section className="bg-white border border-[#E4D8CA] rounded-sm">
        <div className="px-6 py-4 border-b border-[#E4D8CA] flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-semibold text-[#24161A]">Recent Inquiries</h2>
          <Link
            to="/admin/inquiries"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#5A1221] hover:underline whitespace-nowrap"
          >
            View all
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <p className="px-6 py-10 text-sm text-[#826D73] text-center">Loading inquiries…</p>
        ) : recentInquiries.length === 0 ? (
          <p className="px-6 py-10 text-sm text-[#5F4B51] text-center">
            No inquiries received yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FCF9F5] border-b border-[#E4D8CA] text-xs font-medium text-[#826D73]">
                <tr>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Service</th>
                  <th className="px-6 py-3">Event Date</th>
                  <th className="px-6 py-3 text-right">Qty</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D7]">
                {recentInquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[#FCF9F5] transition-colors">
                    <td className="px-6 py-3.5 font-medium text-[#24161A] whitespace-nowrap">
                      {inq.customerName}
                    </td>
                    <td className="px-6 py-3.5 text-[#5F4B51]">{inq.serviceName || '—'}</td>
                    <td className="px-6 py-3.5 text-[#5F4B51] tabular-nums whitespace-nowrap">
                      {formatDate(inq.eventDate)}
                    </td>
                    <td className="px-6 py-3.5 text-right tabular-nums text-[#24161A]">
                      {inq.sareeQuantity || 1}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusText status={inq.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/admin/inquiries/${inq.id}`}
                        className="text-xs font-medium text-[#5A1221] hover:underline whitespace-nowrap"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
