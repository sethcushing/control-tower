import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { fileUrl, pad2 } from "@/lib/api";
import { Eyebrow, StatusPill } from "@/components/isct/Primitives";
import { PlaceholderFrame } from "@/components/isct/PlaceholderFrame";
import { PILLARS, STACK, TAKEAWAY_TEXT } from "@/components/isct/content";

const Shell = ({ children, glow = false, testId }) => (
  <div data-testid={testId} className={`flex h-full w-full flex-col justify-center px-[5vw] py-[7vh] ${glow ? "hero-glow" : "bg-v-ink"}`}>{children}</div>
);

const Title = ({ children }) => <h2 className="heading mt-4 text-[clamp(2rem,4.2vw,4.5rem)] text-v-text">{children}</h2>;

export const CoverSlide = ({ count }) => (
  <Shell glow testId="slide-cover">
    <Eyebrow>Vertiv · Infrastructure Solutions</Eyebrow>
    <h1 className="heading mt-6 max-w-[70vw] text-[clamp(3rem,7vw,8rem)] text-v-text">Infrastructure Solutions <span className="text-v-orange">Control Tower.</span></h1>
    <p className="mt-8 max-w-[50vw] text-[clamp(1rem,1.6vw,1.6rem)] text-v-mute">One front door to the apps that run Pelzer 27, from drawing to data hall.</p>
    <div className="mt-[8vh] flex gap-[5vw]">
      {[[count, "Apps in the portfolio"], ["Pelzer 1–4", "Program footprint"], ["Read · Enrich · Support", "Operating model"]].map(([v, l]) => (
        <div key={l}><p className="heading text-[clamp(1.5rem,2.6vw,3rem)] text-v-text">{v}</p><p className="eyebrow mt-2 text-v-mute">{l}</p></div>
      ))}
    </div>
  </Shell>
);

const FLOW = [
  ["CORE IT", "System of record.", "Oracle EBS, PD Cloud, BOM Convergence, ERP. Transactions live here."],
  ["01", "Read", "Pull live data from core systems."],
  ["02", "Enrich", "Add the process around it: tier boards, RAID, staging, docks, field progress."],
  ["03", "Support", "Catch errors before they reach a transaction."],
  ["BACK IN CORE IT", "Accurate transactions.", "Entered by their owners, in the systems that own them."],
];

export const CoreSlide = () => (
  <Shell testId="slide-core">
    <Eyebrow>How ISCT works</Eyebrow>
    <Title>Built Beside Core IT, Not Inside It.</Title>
    <div className="mt-[6vh] flex items-stretch gap-3">
      {FLOW.map(([tag, title, text], i) => (
        <div key={tag} className="flex flex-1 items-center gap-3">
          <div className={`h-full flex-1 rounded-2xl border p-[1.5vw] ${i === 0 ? "border-v-orange bg-v-orange text-v-ink" : i === 4 ? "border-v-orange/70 text-v-text" : "border-v-line bg-v-surface text-v-text"}`}>
            <span className={`eyebrow ${i === 0 ? "text-v-ink" : "text-v-orange"}`}>{tag}</span>
            <p className="heading mt-4 text-[clamp(1.1rem,1.8vw,2rem)]" style={{ letterSpacing: "-1px" }}>{title}</p>
            <p className={`mt-3 text-[clamp(0.8rem,1vw,1.1rem)] leading-relaxed ${i === 0 ? "text-v-ink" : "text-v-mute"}`}>{text}</p>
          </div>
          {i < 4 && <ArrowRight className="shrink-0 text-v-orange" size={22} aria-hidden="true" />}
        </div>
      ))}
    </div>
    <div className="mt-[5vh] max-w-[60vw] border-l-4 border-v-orange bg-v-surface py-4 pl-6 pr-4">
      <Eyebrow>Takeaway</Eyebrow>
      <p className="mt-2 text-[clamp(1rem,1.3vw,1.4rem)] font-medium text-v-text">No ISCT app posts transactions to core IT. Orders, receipts, BOMs and financials stay in the systems that own them.</p>
    </div>
  </Shell>
);

export const StagesSlide = ({ stages, apps }) => {
  const ent = apps.filter((a) => a.enterprise);
  return (
    <Shell testId="slide-stages">
      <Eyebrow>The value chain</Eyebrow>
      <Title>From Drawing To Data Hall.</Title>
      <div className="mt-[5vh] grid grid-cols-3 gap-4">
        {stages.map((s, i) => (
          <div key={s} className="rounded-2xl border border-v-line bg-v-surface p-[1.6vw]">
            <span className="eyebrow text-v-orange">Stage {pad2(i + 1)}</span>
            <p className="heading mt-3 text-[clamp(1.2rem,2vw,2.2rem)] text-v-text" style={{ letterSpacing: "-1px" }}>{s}</p>
            <ul className="mt-4 space-y-1.5">
              {apps.filter((a) => a.stage === s && !a.enterprise).map((a) => <li key={a.id} className="text-[clamp(0.85rem,1.1vw,1.2rem)] font-semibold text-v-text">{a.name.split(" \u2014 ")[0]}</li>)}
            </ul>
          </div>
        ))}
      </div>
      {ent.length > 0 && (
        <div className="mt-4 rounded-2xl border border-v-orange/60 p-[1.6vw]">
          <span className="eyebrow text-v-orange">Across every stage · End to End Visibility.</span>
          <div className="mt-3 grid grid-cols-3 gap-6">
            {ent.map((a) => <div key={a.id}><p className="font-bold text-v-text">{a.name}</p><p className="mt-1 text-sm text-v-mute">{a.tagline}</p></div>)}
          </div>
        </div>
      )}
    </Shell>
  );
};

export const AppSlide = ({ app, index }) => {
  const [shot, setShot] = useState(0);
  const shots = app.screenshots || [];
  const cur = shots[shot];
  return (
    <Shell testId={`slide-app-${app.slug}`}>
      <div className="grid h-full grid-cols-12 items-center gap-[3vw]">
        <div className="col-span-5">
          <div className="flex items-baseline gap-4"><span className="heading text-[clamp(2rem,3.5vw,4rem)] text-v-orange">{pad2(index)}</span><Eyebrow>{app.eyebrow}</Eyebrow></div>
          <h2 className="heading mt-4 text-[clamp(1.8rem,3vw,3.6rem)] text-v-text" style={{ letterSpacing: "-1.5px" }}>{app.name}.</h2>
          <div className="mt-4"><StatusPill status={app.status} detail={app.status_detail} /></div>
          <p className="mt-5 text-[clamp(0.95rem,1.25vw,1.4rem)] leading-relaxed text-v-mute">{app.tagline}</p>
          <ol className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
            {app.modules.filter((m) => m.title).slice(0, 4).map((m, i) => (
              <li key={i} className="border-t border-v-line pt-3">
                <span className="text-xs font-bold tracking-[3px] text-v-orange">{pad2(i + 1)}</span>
                <p className="mt-1 text-[clamp(0.85rem,1.05vw,1.15rem)] font-bold text-v-text">{m.title}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="col-span-7">
          {cur ? (
            <img src={fileUrl(cur.path)} alt={cur.caption || `${app.name} screenshot`} className="max-h-[52vh] w-full rounded-2xl border border-v-line bg-v-surface object-contain" />
          ) : <PlaceholderFrame name={app.name} />}
          {shots.length > 1 && (
            <div className="mt-3 flex gap-2">
              {shots.slice(0, 8).map((s, i) => (
                <button key={s.path} onClick={() => setShot(i)} aria-label={`Show ${s.caption || `screenshot ${i + 1}`}`} data-testid={`slide-thumb-${i}`}
                  className={`h-2 flex-1 rounded-full transition-colors ${i === shot ? "bg-v-orange" : "bg-v-line hover:bg-v-mute"}`} />
              ))}
            </div>
          )}
          <dl className="mt-5 grid grid-cols-4 gap-3">
            {app.stats.filter((s) => s.value).slice(0, 4).map((s, i) => (
              <div key={i} className="rounded-xl border border-v-line bg-v-surface p-[1vw]">
                <dt className="sr-only">{s.label}</dt>
                <dd className="heading text-[clamp(1.3rem,2.2vw,2.6rem)] text-v-text" style={{ letterSpacing: "-1px" }}>{s.value}</dd>
                <dd className="mt-1 text-[clamp(0.7rem,0.85vw,0.95rem)] text-v-mute">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Shell>
  );
};

export const ClosingSlide = () => (
  <Shell glow testId="slide-closing">
    <div className="grid grid-cols-12 gap-[4vw]">
      <div className="col-span-7">
        <Eyebrow>Takeaway</Eyebrow>
        <h2 className="heading mt-5 text-[clamp(2.4rem,5vw,6rem)] text-v-text">Built fast. Built secure. <span className="text-v-orange">Built with the floor.</span></h2>
        <p className="mt-6 text-[clamp(1rem,1.3vw,1.45rem)] leading-relaxed text-v-mute">{TAKEAWAY_TEXT}</p>
        <ul className="mt-8 flex flex-wrap gap-2">
          {PILLARS.map(({ icon: Icon, label }) => (
            <li key={label} className="inline-flex items-center gap-2 rounded-full border border-v-line bg-v-surface/80 px-4 py-2 text-xs font-bold uppercase tracking-[1.5px] text-v-text"><Icon size={14} className="text-v-orange" aria-hidden="true" />{label}</li>
          ))}
        </ul>
      </div>
      <div className="col-span-5 rounded-2xl border border-v-line bg-v-ink/80 p-[2vw]">
        <Eyebrow>Architecture</Eyebrow>
        <p className="heading mt-3 text-[clamp(1.4rem,2.2vw,2.6rem)] text-v-text" style={{ letterSpacing: "-1.5px" }}>One Stack. Every App.</p>
        <ul className="mt-5 space-y-2">
          {STACK.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 rounded-xl border border-v-line bg-v-surface px-4 py-2.5 text-[clamp(0.8rem,1vw,1.1rem)] font-semibold text-v-text"><Icon size={18} className="shrink-0 text-v-orange" aria-hidden="true" />{label}</li>
          ))}
        </ul>
      </div>
    </div>
  </Shell>
);
