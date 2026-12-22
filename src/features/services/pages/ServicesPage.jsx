import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Scissors } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { usePagination } from '../../../hooks/usePagination.js';
import { getServices } from '../services/serviceApi.js';
import ServiceCard from '../components/ServiceCard.jsx';
import { CardSkeleton } from '../../../components/common/LoadingSkeleton.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Pagination from '../../../components/common/Pagination.jsx';

export default function ServicesPage() {
  useDocumentTitle('Services');

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getServices();
      setServices(list.filter((s) => s.isActive));
    } catch (err) {
      setError(err);
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((item) => {
      if (!q) return true;
      return (
        item.serviceName.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.duration || '').toLowerCase().includes(q)
      );
    });
  }, [services, search]);

  const { page, setPage, totalPages, totalItems, pageSize, paginatedItems, resetPage } = usePagination(filtered, 6);

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-[#E4D8CA]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#9A7432] mb-2">Studio Menu</p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#3F0A15] leading-tight">
              Saree Pre-Pleating Services
            </h1>
            <p className="mt-3 text-[15px] text-[#5F4B51] leading-relaxed">
              Browse all currently active pre-pleating, folding, and draping services.
            </p>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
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
              placeholder="Search services..."
              aria-label="Search services"
              className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-white border border-[#D8C8B6] rounded-sm focus:border-[#5A1221] focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <CardSkeleton count={6} />
        ) : error ? (
          <ErrorState title="Could not load services" message={error.message} onRetry={fetchServices} />
        ) : paginatedItems.length === 0 ? (
          <EmptyState
            icon={Scissors}
            title={search ? 'No matching services found' : 'No active services available'}
            description={
              search
                ? 'Try clearing your search term to view all services.'
                : 'Active services added by the studio admin will appear here.'
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {paginatedItems.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
