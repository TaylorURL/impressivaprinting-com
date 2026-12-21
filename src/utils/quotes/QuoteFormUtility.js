import {
  MAX_QUOTE_FILES,
  MAX_QUOTE_FILE_BYTES,
  QUOTE_FILE_TYPES,
} from '@constants/quotes/QuoteConstants.js';

export const EMPTY_QUOTE = {
  name: '',
  company: '',
  phone: '',
  email: '',
  service: '',
  quantity: '',
  garmentColors: '',
  sizes: '',
  placements: [],
  neededBy: '',
  notes: '',
};

export function fileExtension(name) {
  const dot = name.lastIndexOf('.');
  return dot < 0 ? '' : name.slice(dot + 1).toLowerCase();
}

export function validateQuote(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (values.phone.replace(/\D/g, '').length < 10) {
    errors.phone = 'Enter a phone number with area code.';
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email.trim())) {
    errors.email = 'Enter an email address like name@example.com.';
  }
  if (!values.service) errors.service = 'Choose a product.';
  const quantity = Number(values.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000000) {
    errors.quantity = 'Enter how many you need. A rough number is fine.';
  }
  return errors;
}

export function addQuoteFiles(current, fileList) {
  const files = [...current];
  let error = '';
  for (const file of Array.from(fileList || [])) {
    if (!QUOTE_FILE_TYPES[fileExtension(file.name)]) {
      error = `${file.name} is not a supported file type.`;
    } else if (file.size > MAX_QUOTE_FILE_BYTES) {
      error = `${file.name} is over 25 MB. Email it to the shop instead.`;
    } else if (files.length >= MAX_QUOTE_FILES) {
      error = `Attach up to ${MAX_QUOTE_FILES} files.`;
    } else {
      files.push(file);
    }
  }
  return { files, error };
}
