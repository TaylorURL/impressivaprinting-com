import { Link } from 'react-router-dom';

// Named as the storefront's Button names them, so a variant reads the same on
// either side of the app.
const BTN_VARIANTS = {
  flare: 'bg-flare text-white hover:bg-flare-deep',
  outline:
    'border border-paper-100/15 bg-ink-850 text-paper-100/80 hover:border-paper-100/30 hover:text-paper-100',
};
// Heights come from the shared control token rather than from padding, so a
// button lands on the same baseline as the input beside it.
const BTN_SIZES = {
  sm: 'control-sm px-3 py-1',
  md: 'control-sm px-4 py-2',
};

export function PanelButton({
  as = 'button',
  to,
  variant = 'flare',
  size = 'md',
  full = false,
  className = '',
  children,
  ...rest
}) {
  const cls = [
    'pressable inline-flex items-center justify-center gap-2 rounded-md text-[13px] font-600 transition-colors',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare/60 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950',
    'disabled:pointer-events-none disabled:opacity-40',
    BTN_VARIANTS[variant] || BTN_VARIANTS.flare,
    BTN_SIZES[size] || BTN_SIZES.md,
    full ? 'w-full' : '',
    className,
  ].join(' ');
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {children}
      </Link>
    );
  }
  const Tag = as;
  return (
    <Tag className={cls} {...rest}>
      {children}
    </Tag>
  );
}
