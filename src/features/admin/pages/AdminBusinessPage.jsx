import { useEffect, useState } from 'react';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useBusiness } from '../../../context/BusinessContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { createBusiness, updateBusiness } from '../../../services/businessApi.js';
import { validateBusinessForm } from '../../../utils/validators.js';
import { BRAND_ASSETS } from '../../../config/assets.js';
import { resolveMediaUrl } from '../../../config/env.js';
import Button from '../../../components/common/Button.jsx';

export default function AdminBusinessPage() {
  useDocumentTitle('Business Profile');
  const { business, refreshBusiness, loading } = useBusiness();
  const toast = useToast();

  const [values, setValues] = useState({
    businessName: '',
    description: '',
    phone: '',
    whatsappNumber: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    openingHours: '',
    profileImage: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!business) return;
    setValues({
      businessName: business.businessName || '',
      description: business.description || '',
      phone: business.phone || '',
      whatsappNumber: business.whatsappNumber || '',
      email: business.email || '',
      address: business.address || '',
      city: business.city || '',
      state: business.state || '',
      pincode: business.pincode || '',
      openingHours: business.openingHours || '',
      profileImage: business.profileImage || '',
    });
  }, [business]);

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateBusinessForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    // test
    setSaving(true);
    setServerError('');
    try {
      if (business?.id) {
        await updateBusiness(business.id, values);
      } else {
        await createBusiness(values);
      }
      toast.success('Business profile saved successfully.');
      await refreshBusiness();
    } catch (err) {
      setServerError(err.message || 'Could not save business profile.');
    } finally {
      setSaving(false);
    }
  };

  const logoPreview = values.profileImage
    ? resolveMediaUrl(values.profileImage)
    : BRAND_ASSETS.logo;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#24161A]">Business Profile</h1>
        <p className="mt-1 text-sm text-[#5F4B51]">
          {business?.id
            ? 'Updates are saved to the live business profile and immediately reflected across the public website.'
            : 'Create your business profile to display contact details, address, and opening hours publicly.'}
        </p>
      </div>

      {loading ? (
        <div className="bg-white border border-[#E4D8CA] rounded-sm p-8 animate-pulse space-y-4">
          <div className="h-6 w-48 bg-[#EDE3D7]" />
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

          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#EDE3D7]">
            <img
              src={logoPreview}
              alt="Business logo preview"
              className="h-20 w-20 rounded-full object-cover border border-[#C8A45D]/50 bg-white shrink-0"
            />
            <div className="flex-1 min-w-0">
              <label htmlFor="biz-image" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Profile Image / Logo URL (optional)
              </label>
              <input
                id="biz-image"
                type="text"
                value={values.profileImage}
                onChange={(e) => handleChange('profileImage', e.target.value)}
                placeholder="https://... or /uploads/logo.png (leave blank for official studio logo)"
                className="w-full px-3.5 py-2 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
              {errors.profileImage ? (
                <p className="mt-1 text-xs text-[#991B1B]">{errors.profileImage}</p>
              ) : (
                <p className="mt-1 text-xs text-[#826D73]">
                  Backend stores profile_image as a URL field (no separate logo file upload endpoint).
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="biz-name" className="block text-sm font-medium text-[#24161A] mb-1.5">
              Business Name *
            </label>
            <input
              id="biz-name"
              type="text"
              value={values.businessName}
              onChange={(e) => handleChange('businessName', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
            />
            {errors.businessName ? <p className="mt-1 text-xs text-[#991B1B]">{errors.businessName}</p> : null}
          </div>

          <div>
            <label htmlFor="biz-description" className="block text-sm font-medium text-[#24161A] mb-1.5">
              Description
            </label>
            <textarea
              id="biz-description"
              rows={4}
              value={values.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="biz-phone" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Phone
              </label>
              <input
                id="biz-phone"
                type="tel"
                value={values.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none tabular-nums"
              />
              {errors.phone ? <p className="mt-1 text-xs text-[#991B1B]">{errors.phone}</p> : null}
            </div>

            <div>
              <label htmlFor="biz-whatsapp" className="block text-sm font-medium text-[#24161A] mb-1.5">
                WhatsApp Number (with country code)
              </label>
              <input
                id="biz-whatsapp"
                type="tel"
                value={values.whatsappNumber}
                onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                placeholder="917842201307"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none tabular-nums"
              />
              {errors.whatsappNumber ? (
                <p className="mt-1 text-xs text-[#991B1B]">{errors.whatsappNumber}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="biz-email" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Email
              </label>
              <input
                id="biz-email"
                type="email"
                value={values.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
              {errors.email ? <p className="mt-1 text-xs text-[#991B1B]">{errors.email}</p> : null}
            </div>

            <div>
              <label htmlFor="biz-hours" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Opening Hours
              </label>
              <input
                id="biz-hours"
                type="text"
                value={values.openingHours}
                onChange={(e) => handleChange('openingHours', e.target.value)}
                placeholder="Mon-Sat, 10 AM - 7 PM"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="biz-address" className="block text-sm font-medium text-[#24161A] mb-1.5">
              Street Address
            </label>
            <input
              id="biz-address"
              type="text"
              value={values.address}
              onChange={(e) => handleChange('address', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="biz-city" className="block text-sm font-medium text-[#24161A] mb-1.5">
                City
              </label>
              <input
                id="biz-city"
                type="text"
                value={values.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="biz-state" className="block text-sm font-medium text-[#24161A] mb-1.5">
                State
              </label>
              <input
                id="biz-state"
                type="text"
                value={values.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="biz-pincode" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Pincode
              </label>
              <input
                id="biz-pincode"
                type="text"
                value={values.pincode}
                onChange={(e) => handleChange('pincode', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" loading={saving}>
              {business?.id ? 'Update Business Profile' : 'Create Business Profile'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
