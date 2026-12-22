import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, Scissors } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { usePagination } from '../../../hooks/usePagination.js';
import { deleteService, getServices, updateService } from '../../services/services/serviceApi.js';
import { formatCurrency } from '../../../utils/formatters.js';
import Button from '../../../components/common/Button.jsx';
import StatusText from '../../../components/common/StatusText.jsx';
import ConfirmDialog from '../../../components/common/ConfirmDialog.jsx';
import ErrorState from '../../../components/common/ErrorState.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import { TableSkeleton } from '../../../components/common/LoadingSkeleton.jsx';
import ImageWithFallback from '../../../components/common/ImageWithFallback.jsx';

export default function AdminServicesPage() {
  useDocumentTitle('Manage Services');
  const toast = useToast();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getServices();
      setServices(list);
    } catch (err) {
      setError(err);
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter(
      (s) =>
        !q ||
        s.serviceName.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q)
    );
  }, [services, search]);

  const { page, setPage, totalPages, totalItems, pageSize, paginatedItems, resetPage } =
    usePagination(filtered, 8);

  const handleToggleActive = async (service) => {
    setTogglingId(service.id);
    try {
      await updateService(service.id, { ...service, isActive: !service.isActive });
      toast.success(`Service marked as ${!service.isActive ? 'active' : 'inactive'}.`);
      await loadServices();
    } catch (err) {
      toast.error(err.message || 'Could not update service status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteService(deleteTarget.id);
      toast.success('Service deleted successfully.');
      setDeleteTarget(null);
      await loadServices();
    } catch (err) {
      toast.error(err.message || 'Failed to delete service.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#24161A]">Services</h1>
          <p className="mt-1 text-sm text-[#5F4B51]">
            Manage saree pre-pleating services, pricing, duration, and active visibility.
          </p>
        </div>
        <Link
          to="/admin/services/create"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#5A1221] hover:bg-[#3F0A15] rounded-sm whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Service
        </Link>
      </div>

      <div className="relative w-full sm:w-72">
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
          className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-[#D8C8B6] rounded-sm focus:border-[#5A1221] focus:outline-none"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : error ? (
        <ErrorState title="Could not load services" message={error.message} onRetry={loadServices} />
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          icon={Scissors}
          title="No services found"
          description="Create your first saree pre-pleating service to display it on the public website."
          action={
            <Link
              to="/admin/services/create"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#5A1221] hover:bg-[#3F0A15] rounded-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Service
            </Link>
          }
        />
      ) : (
        <div className="bg-white border border-[#E4D8CA] rounded-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FCF9F5] border-b border-[#E4D8CA] text-xs font-medium text-[#826D73]">
                <tr>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Duration</th>
                  <th className="px-5 py-3 text-right">Price</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D7]">
                {paginatedItems.map((service) => (
                  <tr key={service.id} className="hover:bg-[#FCF9F5] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-14 rounded-sm overflow-hidden bg-[#F6F0E8] border border-[#E4D8CA] shrink-0">
                          <ImageWithFallback
                            src={service.image}
                            alt={service.serviceName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="font-medium text-[#24161A] truncate max-w-[260px]">
                          {service.serviceName}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#5F4B51] whitespace-nowrap">
                      {service.duration || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums font-medium text-[#24161A] whitespace-nowrap">
                      {formatCurrency(service.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusText status={service.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={togglingId === service.id}
                          onClick={() => handleToggleActive(service)}
                        >
                          {service.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Link
                          to={`/admin/services/edit/${service.id}`}
                          aria-label={`Edit ${service.serviceName}`}
                          className="p-2 text-[#5F4B51] hover:text-[#5A1221] hover:bg-[#F6F0E8] rounded-sm transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(service)}
                          aria-label={`Delete ${service.serviceName}`}
                          className="p-2 text-[#5F4B51] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-sm transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Service"
        message={`Are you sure you want to delete "${deleteTarget?.serviceName || ''}"? This cannot be undone.`}
        confirmLabel="Delete Service"
        loading={deleting}
      />
    </div>
  );
}
