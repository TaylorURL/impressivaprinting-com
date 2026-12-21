import { PanelCard } from '@components/panel/PanelCard.jsx';
import { SERVICES } from '@constants/services/ServiceConstants.js';

const CELL = 'py-2 text-right text-sm tabular-nums text-paper-100';

export default function InquiryTable({ quotes, events, days }) {
  const rows = [...SERVICES, { id: null, name: 'Other Pages' }]
    .map((service) => ({
      name: service.name,
      quotes: quotes.filter((quote) => quote.service === service.id).length,
      calls: events.filter((event) => event.kind === 'call' && event.service === service.id).length,
      directions: events.filter(
        (event) => event.kind === 'directions' && event.service === service.id,
      ).length,
    }))
    .filter((row) => row.quotes || row.calls || row.directions)
    .sort((a, b) => b.quotes + b.calls - (a.quotes + a.calls));

  return (
    <PanelCard title="Inquiries by Service" aside={`Last ${days} days`}>
      {rows.length ? (
        <table className="w-full">
          <thead>
            <tr className="border-b border-paper-100/15 text-sm text-paper-100/80">
              <th className="py-2 text-left font-500">Service</th>
              <th className="py-2 text-right font-500">Quotes</th>
              <th className="py-2 text-right font-500">Calls</th>
              <th className="py-2 text-right font-500">Directions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-b border-paper-100/8 last:border-b-0">
                <td className="py-2 text-sm text-paper-100">{row.name}</td>
                <td className={CELL}>{row.quotes}</td>
                <td className={CELL}>{row.calls}</td>
                <td className={CELL}>{row.directions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-paper-100/80">No quotes or calls in this period.</p>
      )}
    </PanelCard>
  );
}
