export default function SectionHeading({ kicker, title, tone = 'ink', className = '', children }) {
  const ruleClass = tone === 'paper' ? 'border-ink-950/20' : 'border-paper-100/20';
  const dim = tone === 'paper' ? 'text-ink-950/75' : 'text-paper-100/80';
  const strong = tone === 'paper' ? 'text-ink-950' : 'text-paper-100';

  return (
    <div className={className}>
      <div className={`flex items-center justify-between gap-4 border-b ${ruleClass} pb-3`}>
        <span className={`kicker ${dim}`}>{kicker}</span>
        {children ? <span className={`text-sm font-600 ${dim}`}>{children}</span> : null}
      </div>
      <h2 className={`display mt-4 text-4xl sm:text-5xl md:text-6xl ${strong}`}>{title}</h2>
    </div>
  );
}
