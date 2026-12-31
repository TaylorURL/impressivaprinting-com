import { useState } from 'react';
import { FileText, UploadCloud, X } from 'lucide-react';
import { MAX_QUOTE_FILES, QUOTE_FILE_ACCEPT } from '@constants/quotes/QuoteConstants.js';
import { addQuoteFiles } from '@utils/quotes/QuoteFormUtility.js';
import { formatBytes } from '@utils/files/FileUtility.js';

export default function QuoteFileField({ files, onChange }) {
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  const add = (list) => {
    const result = addQuoteFiles(files, list);
    setError(result.error);
    onChange(result.files);
  };

  return (
    <div>
      <p className="mb-1.5 text-base font-600 text-ink-950/85" id="quote-files-label">
        Artwork
      </p>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          add(event.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center border-2 border-dashed px-5 py-6 text-center focus-within:border-flare hover:border-flare ${
          dragging ? 'border-flare bg-flare/5' : 'border-ink-950/35'
        }`}
      >
        <UploadCloud className="h-7 w-7 text-flare-deep" aria-hidden />
        <span className="mt-2 text-base font-700 text-ink-950">Choose files or drop them here</span>
        <span className="mt-1 text-sm text-ink-950/75">
          PDF, AI, EPS, PSD, SVG, PNG or JPG. Up to {MAX_QUOTE_FILES} files, 25 MB each.
        </span>
        <input
          type="file"
          multiple
          accept={QUOTE_FILE_ACCEPT}
          aria-labelledby="quote-files-label"
          className="sr-only"
          onChange={(event) => {
            add(event.target.files);
            event.target.value = '';
          }}
        />
      </label>
      {error ? (
        <p role="alert" className="mt-2 text-base font-600 text-flare-deep">
          {error}
        </p>
      ) : null}
      {files.length ? (
        <ul className="mt-3 space-y-2">
          {files.map((file, i) => (
            <li
              key={`${file.name}-${file.lastModified}-${i}`}
              className="flex items-center gap-3 border border-ink-950/20 bg-white pl-3 text-base text-ink-950"
            >
              <FileText className="h-4 w-4 shrink-0 text-flare-deep" aria-hidden />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-sm text-ink-950/75">{formatBytes(file.size)}</span>
              <button
                type="button"
                onClick={() => onChange(files.filter((_, index) => index !== i))}
                aria-label={`Remove ${file.name}`}
                className="grid h-11 w-11 shrink-0 place-items-center hover:text-flare-deep"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
