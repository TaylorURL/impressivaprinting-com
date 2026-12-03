import { ORDER_STATUSES } from '@constants/orders/OrderConstants.js';

export function StatusChip({ status, pulse = false, className = '' }) {
  const meta = ORDER_STATUSES[status] || {
    label: status,
    badge: 'bg-paper-100/5 text-paper-100/50 border-paper-100/15',
  };
  return (
    <span
      className={`spec inline-flex items-center whitespace-nowrap rounded-full border px-2 py-1 text-[10px] uppercase tracking-[0.1em] ${meta.badge} ${className}`}
    >
      <span
        className={`mr-2 inline-block h-1.5 w-1.5 rounded-full bg-current ${pulse ? 'animate-bar-pulse' : ''}`}
      />
      {meta.label}
    </span>
  );
}
