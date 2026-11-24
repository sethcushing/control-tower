export const Eyebrow = ({ children, light = false, className = "", ...rest }) => (
  <p className={`eyebrow ${light ? "text-v-orange2" : "text-v-orange"} ${className}`} {...rest}>
    {children}
  </p>
);

export const StatusPill = ({ status, detail, testId }) => (
  <span
    data-testid={testId}
    className="inline-flex items-center whitespace-nowrap rounded-full bg-v-orange px-3 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-v-ink"
  >
    {status}
    {detail && <span className="ml-1.5 font-semibold normal-case tracking-normal">· {detail}</span>}
  </span>
);

export const Callout = ({ label, children, light = false, testId }) => (
  <div
    data-testid={testId}
    className={`rounded-r-xl border-l-4 border-v-orange py-4 pl-5 pr-4 ${light ? "bg-v-card" : "bg-v-surface"}`}
  >
    <Eyebrow light={light}>{label}</Eyebrow>
    <p className={`mt-2 text-base font-medium leading-relaxed ${light ? "text-v-dtext" : "text-v-text"}`}>{children}</p>
  </div>
);

export const SectionTitle = ({ eyebrow, title, light = false, className = "" }) => (
  <div className={className}>
    {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
    <h2 className={`heading mt-4 text-4xl sm:text-5xl lg:text-6xl ${light ? "text-v-dtext" : "text-v-text"}`}>{title}</h2>
  </div>
);

export const VertivMark = ({ className = "" }) => (
  <span className={`inline-flex items-center gap-2 align-middle ${className}`} role="img" aria-label="Vertiv" data-testid="vertiv-logo">
    <svg viewBox="0 0 100 100" className="h-6 w-6 shrink-0" aria-hidden="true">
      <defs>
        <mask id="vertiv-mark-cut">
          <rect width="100" height="100" fill="white" />
          <polygon points="3,32 35,32 50,47 65,32 97,32 50,77" fill="black" />
          <polygon points="50,77 17,112 83,112" fill="black" />
        </mask>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#F2F1EE" mask="url(#vertiv-mark-cut)" />
    </svg>
    <span className="text-[17px] font-extrabold leading-none tracking-[1.5px] text-v-text">VERTIV</span>
  </span>
);

export const ProductName = () => (
  <span className="hidden text-sm font-semibold text-v-mute md:inline">
    <span className="font-extrabold text-v-text">ISCT</span> · Infrastructure Solutions Control Tower
  </span>
);
