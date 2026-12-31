import { QUOTE_STATUSES } from '@constants/quotes/QuoteConstants.js';

export const quoteStatusLabel = (value) =>
  QUOTE_STATUSES.find((status) => status.value === value)?.label || value;
