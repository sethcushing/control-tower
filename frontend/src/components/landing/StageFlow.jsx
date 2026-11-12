import { pad2 } from "@/lib/api";
import { SectionTitle } from "@/components/isct/Primitives";

const stageId = (s) => s.toLowerCase().replace(/[^a-z]+/g, "-");

export const StageFlow = ({ stages, apps }) => (
  <section className="bg-v-paper" data-testid="stage-flow-section">
    <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionTitle light eyebrow="The value chain" title="From Drawing To Data Hall." />
      <ol className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {stages.map((stage, i) => {
          const inStage = apps.filter((a) => a.stage === stage);
          return (
            <li key={stage} className="relative flex flex-col rounded-2xl border border-v-linel bg-v-card p-6" data-testid={`stage-${stageId(stage)}`}>
              <span className="eyebrow text-v-orange2">Stage {pad2(i + 1)}</span>
              <p className="heading mt-4 text-2xl text-v-dtext" style={{ letterSpacing: "-1px" }}>{stage}</p>
              <div aria-hidden="true" className="my-5 h-1 w-10 rounded-full bg-v-orange" />
              <ul className="space-y-2">
                {inStage.length === 0 && <li className="text-sm text-v-dmute">No apps yet</li>}
                {inStage.map((a) => (
                  <li key={a.id}>
                    <a href={`#app-${a.slug}`} data-testid={`stage-app-link-${a.slug}`} className="text-sm font-semibold text-v-dtext underline-offset-4 transition-colors hover:text-v-orange2 hover:underline">
                      {a.short_name && a.short_name.length <= 5 && a.name.length > 24 ? a.short_name : a.name.split(" \u2014 ")[0]}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  </section>
);
