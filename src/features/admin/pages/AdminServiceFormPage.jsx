import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { createService, getServiceById, updateService } from '../../services/services/serviceApi.js';
import { validateServiceForm } from '../../../utils/validators.js';
import Button from '../../../components/common/Button.jsx';
import ImageWithFallback from '../../../components/common/ImageWithFallback.jsx';

const EMPTY_FORM = {
  serviceName: '',
  description: '',
  price: '',
  duration: '',
  image: '',
  isActive: true,
};

export default function AdminServiceFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  useDocumentTitle(isEdit ? 'Edit Service' : 'Create Service');

  const navigate = useNavigate();
  const toast = useToast();

  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    setLoading(true);
    getServiceById(id)
      .then((service) => {
        if (!active) return;
        if (!service) {
          setServerError('Service not found in active services.');
          return;
        }
        setValues({
          serviceName: service.serviceName || '',
          description: service.description || '',
          price: service.price ?? '',
          duration: service.duration || '',
          image: service.image || '',
          isActive: Boolean(service.isActive),
        });
      })
      .catch((err) => {
        if (active) setServerError(err.message || 'Unable to load service details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateServiceForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSaving(true);
    setServerError('');
    try {
      if (isEdit) {
        await updateService(id, values);
        toast.success('Service updated successfully.');
      } else {
        await createService(values);
        toast.success('Service created successfully.');
      }
      navigate('/admin/services');
    } catch (err) {
      setServerError(err.message || 'Unable to save service.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        to="/admin/services"
        className="inline-flex items-center gap-2 text-sm text-[#5F4B51] hover:text-[#5A1221]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Services
      </Link>

      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#24161A]">
          {isEdit ? 'Edit Service' : 'Create New Service'}
        </h1>
        <p className="mt-1 text-sm text-[#5F4B51]">
          Fields match the backend service API (<span className="font-mono text-xs">service_name, description, price, duration, image</span>).
        </p>
      </div>

      {loading ? (
        <div className="bg-white border border-[#E4D8CA] rounded-sm p-8 animate-pulse space-y-4">
          <div className="h-5 w-48 bg-[#EDE3D7]" />
          <div className="h-10 w-full bg-[#F6F0E8]" />
          <div className="h-24 w-full bg-[#F6F0E8]" />
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E4D8CA] rounded-sm p-6 sm:p-8 space-y-6"
          noValidate
        >
          {serverError ? (
            <div
              className="px-4 py-3 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-sm"
              role="alert"
            >
              {serverError}
            </div>
          ) : null}

          <div>
            <label htmlFor="svc-name" className="block text-sm font-medium text-[#24161A] mb-1.5">
              Service Name *
            </label>
            <input
              id="svc-name"
              type="text"
              value={values.serviceName}
              onChange={(e) => handleChange('serviceName', e.target.value)}
              placeholder="e.g., Saree Pre-Pleating"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
            />
            {errors.serviceName ? <p className="mt-1 text-xs text-[#991B1B]">{errors.serviceName}</p> : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="svc-price" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Price (INR)
              </label>
              <input
                id="svc-price"
                type="number"
                min="0"
                step="1"
                value={values.price}
                onChange={(e) => handleChange('price', e.target.value)}
                placeholder="250"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none tabular-nums"
              />
              {errors.price ? <p className="mt-1 text-xs text-[#991B1B]">{errors.price}</p> : null}
            </div>

            <div>
              <label htmlFor="svc-duration" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Duration
              </label>
              <input
                id="svc-duration"
                type="text"
                value={values.duration}
                onChange={(e) => handleChange('duration', e.target.value)}
                placeholder="e.g., 30 minutes"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="svc-desc" className="block text-sm font-medium text-[#24161A] mb-1.5">
              Description *
            </label>
            <textarea
              id="svc-desc"
              rows={5}
              value={values.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Professional saree pre-pleating with perfect finishing."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none resize-y"
            />
            {errors.description ? <p className="mt-1 text-xs text-[#991B1B]">{errors.description}</p> : null}
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="svc-image" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Image URL (optional)
              </label>
              <input
                id="svc-image"
                type="text"
                value={values.image}
                onChange={(e) => handleChange('image', e.target.value)}
                placeholder="https://... or /uploads/service.jpg"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
              {errors.image ? (
                <p className="mt-1 text-xs text-[#991B1B]">{errors.image}</p>
              ) : (
                <p className="mt-1 text-xs text-[#826D73]">
                  The backend accepts image as a URL field in JSON (no separate service image upload endpoint exists).
                </p>
              )}
            </div>

            {values.image ? (
              <div className="aspect-[4/3] max-w-xs border border-[#E4D8CA] rounded-sm overflow-hidden bg-[#F6F0E8]">
                <ImageWithFallback
                  src={values.image}
                  alt={values.serviceName || 'Service image preview'}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : null}
          </div>

          {isEdit ? (
            <label className="inline-flex items-center gap-2.5 text-sm text-[#24161A] cursor-pointer">
              <input
                type="checkbox"
                checked={values.isActive}
                onChange={(e) => handleChange('isActive', e.target.checked)}
                className="h-4 w-4 accent-[#5A1221]"
              />
              Active (visible on public website)
            </label>
          ) : null}

          <div className="pt-4 border-t border-[#EDE3D7] flex items-center justify-end gap-3">
            <Link
              to="/admin/services"
              className="px-5 py-2.5 text-sm font-medium bg-[#F6F0E8] hover:bg-[#EDE3D7] text-[#24161A] border border-[#E4D8CA] rounded-sm transition-colors"
            >
              Cancel
            </Link>
            <Button type="submit" loading={saving}>
              {isEdit ? 'Save Changes' : 'Create Service'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
