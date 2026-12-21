import { useState } from 'react';
import { QUOTE_STATUSES } from '@constants/quotes/QuoteConstants.js';
import { listQuotes, listSiteEvents } from '@/services/quotes/QuoteAdminService.js';
import { useStoreQuery } from '@hooks/store/useStoreQuery.js';
import { plural } from '@utils/format/FormatUtility.js';
import InquiryTable from '@components/quotes/InquiryTable.jsx';
import PanelPage from '@components/panel/PanelPage.jsx';
import QuoteCard from '@components/quotes/QuoteCard.jsx';
import { EmptyState } from '@components/panel/EmptyState.jsx';
import { FilterTabs } from '@components/panel/FilterTabs.jsx';
import { PanelError } from '@components/panel/PanelError.jsx';
import { PanelLoading } from '@components/panel/PanelLoading.jsx';

const REPORT_DAYS = 30;

export default function AdminQuotesView() {
  const [status, setStatus] = useState('all');
  const { data, loading, error, reload } = useStoreQuery(async () => {
    const since = new Date(Date.now() - REPORT_DAYS * 86400000).toISOString();
    const [quotes, events] = await Promise.all([listQuotes(), listSiteEvents(since)]);
    return { quotes, events, since };
  }, []);

  // A reload after a save keeps the list up, so an open note is not lost.
  if (!data) {
    return (
      <PanelPage title="Quotes">
        {loading ? <PanelLoading /> : <PanelError message={error} onRetry={reload} />}
      </PanelPage>
    );
  }

  const { quotes, events, since } = data;
  const shown = status === 'all' ? quotes : quotes.filter((quote) => quote.status === status);
  const options = [{ value: 'all', label: 'All' }, ...QUOTE_STATUSES].map((option) => ({
    ...option,
    count:
      option.value === 'all'
        ? quotes.length
        : quotes.filter((quote) => quote.status === option.value).length,
  }));

  return (
    <PanelPage title="Quotes" meta={`${quotes.length} ${plural(quotes.length, 'request')}`}>
      <div className="space-y-6">
        <InquiryTable
          quotes={quotes.filter((quote) => Date.parse(quote.createdAt) >= Date.parse(since))}
          events={events}
          days={REPORT_DAYS}
        />
        <FilterTabs options={options} value={status} onChange={setStatus} />
        {shown.length ? (
          shown.map((quote) => <QuoteCard key={quote.id} quote={quote} onChanged={reload} />)
        ) : (
          <EmptyState title="No quote requests here." />
        )}
      </div>
    </PanelPage>
  );
}
