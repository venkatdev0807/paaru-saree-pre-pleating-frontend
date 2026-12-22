export function isValidEmail(email) {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidOptionalUrl(url) {
  if (!url || !String(url).trim()) return true;
  const val = String(url).trim();
  return /^https?:\/\//i.test(val) || val.startsWith('/');
}

export function validateInquiryForm(values) {
  const errors = {};
  if (!values.customerName?.trim()) {
    errors.customerName = 'Please enter your full name.';
  }
  if (!values.phone?.trim()) {
    errors.phone = 'Please enter a phone number.';
  } else if (!isValidPhone(values.phone)) {
    errors.phone = 'Enter a valid 10–15 digit phone number.';
  }
  if (values.whatsapp?.trim() && !isValidPhone(values.whatsapp)) {
    errors.whatsapp = 'Enter a valid WhatsApp number.';
  }
  if (values.email?.trim() && !isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.serviceId) {
    errors.serviceId = 'Please select a service.';
  }
  if (values.sareeQuantity !== '' && values.sareeQuantity !== undefined) {
    const count = Number(values.sareeQuantity);
    if (Number.isNaN(count) || count < 1 || count > 200) {
      errors.sareeQuantity = 'Enter a quantity between 1 and 200.';
    }
  }
  return errors;
}

export function validateServiceForm(values) {
  const errors = {};
  if (!values.serviceName?.trim()) {
    errors.serviceName = 'Service name is required.';
  }
  if (!values.description?.trim()) {
    errors.description = 'Please provide a service description.';
  }
  if (values.price !== '' && values.price !== undefined && values.price !== null) {
    const num = Number(values.price);
    if (Number.isNaN(num) || num < 0) {
      errors.price = 'Price must be a valid non-negative number.';
    }
  }
  if (!isValidOptionalUrl(values.image)) {
    errors.image = 'Enter a valid image URL (http/https) or relative path starting with /.';
  }
  return errors;
}

export function validateReviewForm(values) {
  const errors = {};
  if (!values.customerName?.trim()) {
    errors.customerName = 'Please enter your name.';
  }
  const rating = Number(values.rating);
  if (!rating || rating < 1 || rating > 5) {
    errors.rating = 'Please select a rating from 1 to 5 stars.';
  }
  if (!values.reviewText?.trim() || values.reviewText.trim().length < 5) {
    errors.reviewText = 'Please share a brief comment about your experience.';
  }
  return errors;
}

export function validateBusinessForm(values) {
  const errors = {};
  if (!values.businessName?.trim()) errors.businessName = 'Business name is required.';
  if (values.phone?.trim() && !isValidPhone(values.phone)) errors.phone = 'Enter a valid phone number.';
  if (values.whatsappNumber?.trim() && !isValidPhone(values.whatsappNumber)) {
    errors.whatsappNumber = 'Enter a valid WhatsApp number.';
  }
  if (values.email?.trim() && !isValidEmail(values.email)) errors.email = 'Enter a valid email address.';
  if (!isValidOptionalUrl(values.profileImage)) {
    errors.profileImage = 'Enter a valid URL (http/https) or relative path starting with /.';
  }
  return errors;
}

export function validatePostForm(values, { requireMedia = false } = {}) {
  const errors = {};
  if (!values.title?.trim()) errors.title = 'Post title is required.';
  if (requireMedia && !values.file) errors.media = 'Please choose an image or video file to upload.';
  return errors;
}
