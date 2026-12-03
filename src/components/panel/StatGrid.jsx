import { CARD_CLASS } from '@constants/panel/PanelConstants.js';

const STAT_COLS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
};

// Static numbers. A dashboard reports; it doesn't animate.
export function StatGrid({ stats }) {
  return (
    <div
      className={`grid grid-cols-2 overflow-hidden ${CARD_CLASS} ${STAT_COLS[stats.length] || 'sm:grid-cols-4'}`}
    >
      {stats.map((s, i) => (
        <div key={s.label} className={`px-4 py-3 ${i !== 0 ? 'border-l border-paper-100/8' : ''}`}>
          <p className="font-head text-2xl font-700 tabular-nums text-paper-100">{s.value}</p>
          <p className="mt-1 text-xs text-paper-100/50">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
