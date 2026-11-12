const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, "-");

const Chip = ({ active, onClick, children, testId }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    data-testid={testId}
    className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
      active ? "border-v-orange bg-v-orange text-v-ink" : "border-v-line text-v-mute hover:border-v-mute hover:text-v-text"
    }`}
  >
    {children}
  </button>
);

export const ChipRow = ({ label, options, value, onChange, prefix }) => (
  <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
    <span className="eyebrow mr-2 w-16 text-v-mute">{label}</span>
    <Chip active={!value} onClick={() => onChange(null)} testId={`${prefix}-chip-all`}>All</Chip>
    {options.map((o) => (
      <Chip key={o} active={value === o} onClick={() => onChange(value === o ? null : o)} testId={`${prefix}-chip-${slug(o)}`}>{o}</Chip>
    ))}
  </div>
);
