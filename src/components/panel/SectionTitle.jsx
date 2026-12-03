export function SectionTitle({ children, aside, className = '' }) {
  return (
    <div className={`mb-3 flex items-baseline justify-between ${className}`}>
      <span className="text-[13px] font-600 text-paper-100/80">{children}</span>
      {aside ? <span className="text-xs text-paper-100/40">{aside}</span> : null}
    </div>
  );
}
