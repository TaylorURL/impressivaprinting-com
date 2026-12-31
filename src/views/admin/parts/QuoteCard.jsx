import { useEffect, useRef, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { QUOTE_STATUSES } from '@constants/quotes/QuoteConstants.js';
import { serviceName } from '@utils/services/ServiceUtility.js';
import { FIELD } from '@constants/panel/PanelConstants.js';
import {
  quoteFileUrl,
  removeQuote,
  saveQuoteNote,
  setQuoteStatus,
} from '@/services/quotes/QuoteAdminService.js';
import { useSaveQueue } from '@hooks/store/useSaveQueue.js';
import { formatDateTime } from '@utils/format/FormatUtility.js';
import { formatBytes } from '@utils/files/FileUtility.js';
import { PanelButton } from '@components/panel/PanelButton.jsx';
import { PanelCard } from '@components/panel/PanelCard.jsx';
import { SpecList } from '@components/panel/SpecList.jsx';

const LINK = 'text-flare underline underline-offset-4';

export default function QuoteCard({ quote, onChanged }) {
  const [note, setNote] = useState(quote.shopNote || '');
  // The last values this card knows are saved: its own saves, or what a reload brought.
  const seenNote = useRef(quote.shopNote);
  const seenStatus = useRef(quote.status);
  const enqueue = useSaveQueue();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  const run = async (work) => {
    setError('');
    try {
      if ((await enqueue(work)) !== false) onChanged();
    } catch (problem) {
      setError(problem.message);
    }
  };

  // A reload brings in a note saved elsewhere, unless a draft here is still unsaved.
  useEffect(() => {
    if (note !== (seenNote.current || '')) return;
    seenNote.current = quote.shopNote;
    setNote(quote.shopNote || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote.shopNote]);

  useEffect(() => {
    seenStatus.current = quote.status;
  }, [quote.status]);

  // Compared when its turn comes, so undoing an edit that is still saving is saved too.
  const saveNote = async () => {
    if (note === (seenNote.current || '')) return false;
    await saveQuoteNote(quote.id, note, seenNote.current);
    seenNote.current = note;
    return true;
  };

  const saveStatus = async (status) => {
    await setQuoteStatus(quote.id, status, seenStatus.current);
    seenStatus.current = status;
  };

  const openFile = async (file) => {
    setError('');
    try {
      window.location.assign(await quoteFileUrl(file));
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <PanelCard
      title={`${quote.number} · ${quote.quantity} × ${serviceName(quote.service)}`}
      aside={formatDateTime(quote.createdAt)}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <SpecList
          items={[
            { k: 'Name', value: quote.name },
            { k: 'Company', value: quote.company || null },
            {
              k: 'Phone',
              value: (
                <a className={LINK} href={`tel:${quote.phone}`}>
                  {quote.phone}
                </a>
              ),
            },
            {
              k: 'Email',
              value: (
                <a className={LINK} href={`mailto:${quote.email}`}>
                  {quote.email}
                </a>
              ),
            },
            { k: 'Garment color', value: quote.garmentColors || null },
            { k: 'Sizes', value: quote.sizes || null },
            { k: 'Locations', value: quote.placements.join(', ') || null },
            { k: 'Needed by', value: quote.neededBy },
          ]}
        />
        <div className="space-y-4">
          {quote.notes ? (
            <p className="whitespace-pre-wrap break-words text-sm text-paper-100/85">
              {quote.notes}
            </p>
          ) : null}
          {quote.files.length ? (
            <ul className="space-y-2">
              {quote.files.map((file) => (
                <li key={file.path}>
                  <button
                    type="button"
                    onClick={() => openFile(file)}
                    className="flex min-h-11 w-full items-center gap-3 rounded-md border border-paper-100/15 px-3 text-left text-sm text-paper-100 hover:border-flare"
                  >
                    <Download className="h-4 w-4 shrink-0 text-flare" aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{file.name}</span>
                    <span className="shrink-0 text-paper-100/75">{formatBytes(file.size)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <label className="block text-sm text-paper-100/85">
            Shop note
            <textarea
              rows={2}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              onBlur={() => run(saveNote)}
              className={`${FIELD} mt-1.5`}
            />
          </label>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex-1 text-sm text-paper-100/85">
              Status
              <select
                value={quote.status}
                onChange={(event) => {
                  const { value } = event.target;
                  run(() => saveStatus(value));
                }}
                className={`${FIELD} mt-1.5`}
              >
                {QUOTE_STATUSES.map((status) => (
                  <option key={status.value} value={status.value} className="bg-ink-900">
                    {status.label}
                  </option>
                ))}
              </select>
            </label>
            {confirming ? (
              <>
                <PanelButton type="button" onClick={() => run(() => removeQuote(quote))}>
                  Delete Quote and Files
                </PanelButton>
                <PanelButton type="button" variant="outline" onClick={() => setConfirming(false)}>
                  Keep
                </PanelButton>
              </>
            ) : (
              <PanelButton type="button" variant="outline" onClick={() => setConfirming(true)}>
                <Trash2 className="h-4 w-4" aria-hidden /> Delete
              </PanelButton>
            )}
          </div>
          {error ? (
            <p role="alert" className="text-sm text-flare">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </PanelCard>
  );
}
