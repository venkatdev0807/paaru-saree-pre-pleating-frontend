import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, MessageCircle } from 'lucide-react';
import Button from '../../../components/common/Button.jsx';
import { submitInquiry } from '../services/inquiryApi.js';
import { getServices } from '../../services/services/serviceApi.js';
import { useBusiness } from '../../../context/BusinessContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { ENV } from '../../../config/env.js';
import { BRAND_FALLBACK } from '../../../utils/constants.js';
import { buildWhatsAppUrl } from '../../../utils/whatsapp.js';
import { validateInquiryForm } from '../../../utils/validators.js';

export default function InquiryForm({ preselectedServiceId = '' }) {
  const toast = useToast();
  const { business } = useBusiness();

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState('');

  const [values, setValues] = useState({
    customerName: '',
    phone: '',
    serviceId: preselectedServiceId || '',
    sareeQuantity: '1',
    eventDate: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    let active = true;
    setServicesLoading(true);
    getServices()
      .then((list) => {
        if (!active) return;
        const activeList = list.filter((s) => s.isActive);
        setServices(activeList);
        setServicesError('');
        if (!preselectedServiceId && activeList.length === 1) {
          setValues((prev) => ({ ...prev, serviceId: String(activeList[0].id) }));
        }
      })
      .catch((err) => {
        if (active) setServicesError(err.message || 'Could not load services list.');
      })
      .finally(() => {
        if (active) setServicesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [preselectedServiceId]);

  useEffect(() => {
    if (preselectedServiceId) {
      setValues((prev) => ({ ...prev, serviceId: String(preselectedServiceId) }));
    }
  }, [preselectedServiceId]);

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (serverError) setServerError('');
  };

  const selectedService = services.find((s) => String(s.id) === String(values.serviceId));
  const fallbackWhatsappNumber = business?.whatsappNumber || ENV.WHATSAPP_NUMBER;
  const directWhatsappUrl = buildWhatsAppUrl(
    fallbackWhatsappNumber,
    `Hello ${business?.businessName || BRAND_FALLBACK.name}, I would like to enquire${
      selectedService ? ` about ${selectedService.serviceName}` : ' about saree pre-pleating'
    }${values.sareeQuantity ? ` (${values.sareeQuantity} saree${Number(values.sareeQuantity) > 1 ? 's' : ''})` : ''}.`
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateInquiryForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      const response = await submitInquiry({
        ...values,
        whatsapp: values.phone,
        email: '',
      });
      if (!response.success) {
        setServerError(response.message || 'Unable to save inquiry. Please try again.');
        return;
      }

      setSubmittedRecord({
        inquiryId: response.inquiryId,
        customerName: values.customerName.trim(),
        whatsappUrl: response.whatsappUrl || directWhatsappUrl,
      });

      toast.success(response.message || 'Inquiry submitted!');

      const targetUrl = response.whatsappUrl || directWhatsappUrl;
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      setServerError(err.message || 'Unable to submit your inquiry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setValues({
      customerName: '',
      phone: '',
      serviceId: '',
      sareeQuantity: '1',
      eventDate: '',
      message: '',
    });
    setErrors({});
    setServerError('');
  };

  if (submittedRecord) {
    return (
      <div className="bg-white border border-[#E4D8CA] rounded-sm p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#24161A]">Inquiry Saved</h3>
            <p className="mt-1 text-sm text-[#5F4B51]">
              Thank you, <span className="font-medium text-[#24161A]">{submittedRecord.customerName}</span>. Tap below
              and press <strong className="text-[#24161A]">Send</strong> in WhatsApp to confirm your slot.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={submittedRecord.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B6B45] hover:bg-[#155637] rounded-sm transition-colors"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Open WhatsApp
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <Button variant="secondary" onClick={handleReset}>
            New Inquiry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#E4D8CA] rounded-sm p-6 sm:p-8 space-y-5" noValidate>
      <div>
        <h3 className="font-serif text-2xl font-semibold text-[#24161A]">Quick Inquiry</h3>
        <p className="mt-1 text-sm text-[#5F4B51]">Takes less than 30 seconds — opens WhatsApp after saving.</p>
      </div>

      {serverError ? (
        <div
          className="px-4 py-3 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-sm"
          role="alert"
        >
          {serverError}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="inq-name" className="block text-sm font-medium text-[#24161A] mb-1.5">
            Name *
          </label>
          <input
            id="inq-name"
            type="text"
            autoComplete="name"
            value={values.customerName}
            onChange={(e) => handleChange('customerName', e.target.value)}
            placeholder="Your name"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
          />
          {errors.customerName ? <p className="mt-1 text-xs text-[#991B1B]">{errors.customerName}</p> : null}
        </div>

        <div>
          <label htmlFor="inq-phone" className="block text-sm font-medium text-[#24161A] mb-1.5">
            Mobile Number *
          </label>
          <input
            id="inq-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none tabular-nums"
          />
          {errors.phone ? <p className="mt-1 text-xs text-[#991B1B]">{errors.phone}</p> : null}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="inq-service" className="block text-sm font-medium text-[#24161A] mb-1.5">
            Service *
          </label>
          <select
            id="inq-service"
            value={values.serviceId}
            disabled={servicesLoading}
            onChange={(e) => handleChange('serviceId', e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none disabled:opacity-60"
          >
            <option value="">{servicesLoading ? 'Loading services…' : 'Select a service'}</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.serviceName}
              </option>
            ))}
          </select>
          {servicesError ? <p className="mt-1 text-xs text-[#991B1B]">{servicesError}</p> : null}
          {errors.serviceId ? <p className="mt-1 text-xs text-[#991B1B]">{errors.serviceId}</p> : null}
        </div>

        <div>
          <label htmlFor="inq-count" className="block text-sm font-medium text-[#24161A] mb-1.5">
            Number of Sarees
          </label>
          <input
            id="inq-count"
            type="number"
            min="1"
            max="200"
            inputMode="numeric"
            value={values.sareeQuantity}
            onChange={(e) => handleChange('sareeQuantity', e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none tabular-nums"
          />
          {errors.sareeQuantity ? <p className="mt-1 text-xs text-[#991B1B]">{errors.sareeQuantity}</p> : null}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="inq-date" className="block text-sm font-medium text-[#24161A] mb-1.5">
            Event Date <span className="text-[#826D73] font-normal">(optional)</span>
          </label>
          <input
            id="inq-date"
            type="date"
            value={values.eventDate}
            onChange={(e) => handleChange('eventDate', e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="inq-message" className="block text-sm font-medium text-[#24161A] mb-1.5">
            Additional Message <span className="text-[#826D73] font-normal">(optional)</span>
          </label>
          <input
            id="inq-message"
            type="text"
            value={values.message}
            onChange={(e) => handleChange('message', e.target.value)}
            placeholder="Fabric type, timing, or notes"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
          />
        </div>
      </div>

      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
        <a
          href={directWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#1B6B45] border border-[#1B6B45]/40 hover:bg-[#F0FAF4] rounded-sm transition-colors"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Enquire on WhatsApp
        </a>
        <Button type="submit" size="lg" loading={submitting} disabled={servicesLoading}>
          Submit &amp; Open WhatsApp
        </Button>
      </div>
    </form>
  );
}
