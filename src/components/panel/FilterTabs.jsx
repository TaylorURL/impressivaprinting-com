export function FilterTabs({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`pressable rounded-md px-3 py-1 text-xs font-500 transition-colors ${
            value === opt.value
              ? 'bg-flare/10 text-flare shadow-tab-active'
              : 'text-paper-100/50 hover:bg-paper-100/5 hover:text-paper-100'
          }`}
        >
          {opt.label}
          {typeof opt.count === 'number' ? (
            <span className={`ml-1 ${value === opt.value ? 'text-flare/60' : 'text-paper-100/30'}`}>
              {opt.count}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}
