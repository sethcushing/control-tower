import { Link } from "react-router-dom";
import { pad2 } from "@/lib/api";
import { Eyebrow } from "./Primitives";

export const ModuleList = ({ modules = [], testPrefix }) => (
  <ol className="grid gap-x-6 gap-y-5 sm:grid-cols-2" data-testid={`${testPrefix}-modules`}>
    {modules.filter((m) => m.title).map((m, i) => (
      <li key={i} className="border-t border-v-line pt-4">
        <span className="text-xs font-bold tracking-[3px] text-v-orange">{pad2(i + 1)}</span>
        <p className="mt-1.5 text-base font-bold text-v-text">{m.title}</p>
        {m.text && <p className="mt-1 text-sm leading-relaxed text-v-mute">{m.text}</p>}
      </li>
    ))}
  </ol>
);

export const StatGrid = ({ stats = [], testPrefix }) => (
  <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid={`${testPrefix}-stats`}>
    {stats.filter((s) => s.value).map((s, i) => (
      <div key={i} className="rounded-xl border border-v-line bg-v-surface p-4">
        <dt className="sr-only">{s.label}</dt>
        <dd className="heading text-3xl text-v-text sm:text-4xl" style={{ letterSpacing: "-1.5px" }}>{s.value}</dd>
        <dd className="mt-1.5 text-xs font-medium leading-snug text-v-mute">{s.label}</dd>
      </div>
    ))}
  </dl>
);

export const ReplacesList = ({ app, testPrefix }) => {
  if (!app.replaces?.length) return null;
  return (
    <div data-testid={`${testPrefix}-replaces`}>
      <Eyebrow>{app.replaces_heading || "What it replaces"}</Eyebrow>
      <ul className="mt-3 space-y-2">
        {app.replaces.map((r, i) => (
          <li key={i} className="flex gap-3 text-sm text-v-text">
            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-v-orange" />
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
};

export const AppActions = ({ app, testPrefix }) => (
  <div className="flex flex-wrap items-center gap-3">
    <Link data-testid={`${testPrefix}-learn-more`} to={`/apps/${app.slug}`} className="btn-outline">Learn more</Link>
  </div>
);
