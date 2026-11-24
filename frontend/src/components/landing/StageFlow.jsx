import { pad2 } from "@/lib/api";
import { SectionTitle } from "@/components/isct/Primitives";

const stageId = (s) => s.toLowerCase().replace(/[^a-z]+/g, "-");
const label = (a) => (a.short_name && a.short_name.length <= 5 && a.name.length > 24 ? a.short_name : a.name.split(" \u2014 ")[0]);

const AppLink = ({ app, dark = false }) => (
  <a href={`#app-${app.slug}`} data-testid={`stage-app-link-${app.slug}`}
    className={`text-sm font-semibold underline-offset-4 transition-colors hover:underline ${dark ? "text-v-text hover:text-v-orange" : "text-v-dtext hover:text-v-orange2"}`}>
    {label(app)}
  </a>
);

const EnterpriseCard = ({ apps }) => (
  <div className="mt-3 rounded-2xl border border-v-ink bg-v-ink p-6 sm:p-8" data-testid="stage-enterprise">
    <span className="eyebrow text-v-orange">Across every stage</span>
    <p className="heading mt-4 text-2xl text-v-text" style={{ letterSpacing: "-1px" }}>End to End Visibility.</p>
    <p className="mt-2 text-sm text-v-mute">Supports Plan, Clear and Ready to Build.</p>
    <ul className="mt-6 grid gap-3 md:grid-cols-3">
      {apps.map((a) => (
        <li key={a.id} className="rounded-xl border border-v-line bg-v-surface p-5" data-testid={`enterprise-app-${a.slug}`}>
          <AppLink app={a} dark />
          <p className="mt-2 text-sm leading-relaxed text-v-mute">{a.tagline}</p>
        </li>
      ))}
    </ul>
  </div>
);

export const StageFlow = ({ stages, apps }) => {
  const enterprise = apps.filter((a) => a.enterprise);
  return (
    <section className="bg-v-paper" data-testid="stage-flow-section">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <SectionTitle light eyebrow="The value chain" title="From Drawing To Data Hall." />
        <ol className="mt-14 grid gap-3 md:grid-cols-3">
          {stages.map((stage, i) => {
            const inStage = apps.filter((a) => a.stage === stage && !a.enterprise);
            return (
              <li key={stage} className="relative flex flex-col rounded-2xl border border-v-linel bg-v-card p-6" data-testid={`stage-${stageId(stage)}`}>
                <span className="eyebrow text-v-orange2">Stage {pad2(i + 1)}</span>
                <p className="heading mt-4 text-2xl text-v-dtext" style={{ letterSpacing: "-1px" }}>{stage}</p>
                <div aria-hidden="true" className="my-5 h-1 w-10 rounded-full bg-v-orange" />
                <ul className="space-y-2">
                  {inStage.length === 0 && <li className="text-sm text-v-dmute">No apps yet</li>}
                  {inStage.map((a) => <li key={a.id}><AppLink app={a} /></li>)}
                </ul>
              </li>
            );
          })}
        </ol>
        {enterprise.length > 0 && <EnterpriseCard apps={enterprise} />}
      </div>
    </section>
  );
};
