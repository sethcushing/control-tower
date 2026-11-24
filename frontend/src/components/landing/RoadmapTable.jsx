import { Link } from "react-router-dom";
import { Cloud, Database, KeyRound, Layers, RefreshCcw, Server, ShieldCheck, Users, Zap } from "lucide-react";
import { SectionTitle } from "@/components/isct/Primitives";

const STACK = [
  { icon: Layers, label: "React UI" },
  { icon: Server, label: "FastAPI · Python" },
  { icon: Cloud, label: "AWS infrastructure" },
  { icon: Database, label: "Read-only: Oracle ERP · PD Cloud · Snowflake" },
  { icon: KeyRound, label: "Okta tile integrated" },
];

const PILLARS = [
  { icon: Zap, label: "Speed" },
  { icon: ShieldCheck, label: "Security-first" },
  { icon: RefreshCcw, label: "Self-healing" },
  { icon: Layers, label: "Reusable by design" },
  { icon: Users, label: "Real users, real time" },
];

const StatusTable = ({ apps }) => (
  <div className="overflow-hidden rounded-2xl border border-v-linel bg-v-card">
    <table className="w-full text-left text-sm" data-testid="roadmap-table">
      <thead>
        <tr className="border-b border-v-linel">
          {["App", "Status"].map((h) => <th key={h} scope="col" className="eyebrow px-6 py-4 text-v-orange2">{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {apps.map((a) => (
          <tr key={a.id} className="border-b border-v-linel last:border-0" data-testid={`roadmap-row-${a.slug}`}>
            <th scope="row" className="px-6 py-4 align-top font-bold">
              <Link to={`/apps/${a.slug}`} className="text-v-dtext hover:text-v-orange2">{a.name}</Link>
            </th>
            <td className="px-6 py-4 align-top text-v-dtext">
              <span className="font-semibold">{a.status}</span>
              {a.status_detail && <span className="text-v-dmute"> · {a.status_detail}</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Architecture = () => (
  <div className="rounded-2xl bg-v-ink p-6 sm:p-8" data-testid="architecture-card">
    <span className="eyebrow text-v-orange">Architecture</span>
    <p className="heading mt-4 text-3xl text-v-text" style={{ letterSpacing: "-1.5px" }}>One Stack. Every App.</p>
    <ul className="mt-6 space-y-3">
      {STACK.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-3 rounded-xl border border-v-line bg-v-surface px-4 py-3 text-sm font-semibold text-v-text">
          <Icon size={18} className="shrink-0 text-v-orange" aria-hidden="true" /> {label}
        </li>
      ))}
    </ul>
  </div>
);

const BigTakeaway = () => (
  <div className="hero-glow relative mt-12 overflow-hidden rounded-2xl border-l-4 border-v-orange p-8 sm:p-12" data-testid="roadmap-takeaway">
    <span className="eyebrow text-v-orange">Takeaway</span>
    <p className="heading mt-5 max-w-4xl text-4xl text-v-text sm:text-5xl">
      Built fast. Built secure. <span className="text-v-orange">Built with the floor.</span>
    </p>
    <p className="mt-6 max-w-3xl text-lg leading-relaxed text-v-mute">
      These apps move at prototype speed with an enterprise mindset: security first, reusable by design, and automated, self-healing software. Nothing here competes with core IT. It validates, in real time and with real users, exactly what the future system needs, defined inside today’s process.
    </p>
    <ul className="mt-8 flex flex-wrap gap-2">
      {PILLARS.map(({ icon: Icon, label }) => (
        <li key={label} className="inline-flex items-center gap-2 rounded-full border border-v-line bg-v-surface/80 px-4 py-2 text-xs font-bold uppercase tracking-[1.5px] text-v-text">
          <Icon size={14} className="text-v-orange" aria-hidden="true" /> {label}
        </li>
      ))}
    </ul>
  </div>
);

export const RoadmapTable = ({ apps }) => (
  <section className="bg-v-paper" data-testid="roadmap-section">
    <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionTitle light eyebrow="Roadmap" title="From Prototype To Enterprise." />
      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7"><StatusTable apps={apps} /></div>
        <div className="lg:col-span-5"><Architecture /></div>
      </div>
      <BigTakeaway />
    </div>
  </section>
);
