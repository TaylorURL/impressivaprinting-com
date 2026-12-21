export const QUOTE_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'won', label: 'Won' },
  { value: 'closed', label: 'Closed' },
];

export const quoteStatusLabel = (value) =>
  QUOTE_STATUSES.find((status) => status.value === value)?.label || value;

export const QUOTE_BUCKET = 'quote-artwork';
export const MAX_QUOTE_FILES = 6;
export const MAX_QUOTE_FILE_BYTES = 25 * 1024 * 1024;

// The bucket checks the type, and browsers report none for most design files, so it comes
// from the extension.
export const QUOTE_FILE_TYPES = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  gif: 'image/gif',
  heic: 'image/heic',
  ai: 'application/postscript',
  eps: 'application/postscript',
  psd: 'image/vnd.adobe.photoshop',
};

export const QUOTE_FILE_ACCEPT = Object.keys(QUOTE_FILE_TYPES)
  .map((extension) => `.${extension}`)
  .join(',');
