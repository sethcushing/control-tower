import { pad2 } from "@/lib/api";
import { Eyebrow, StatusPill } from "@/components/isct/Primitives";
import { ScreenshotGallery } from "@/components/isct/ScreenshotGallery";
import { AppActions, ModuleList, ReplacesList, StatGrid } from "@/components/isct/AppParts";

export const AppSection = ({ app, index }) => {
  const flip = index % 2 === 1;
  const tp = `app-${app.slug}`;
  return (
    <article id={`app-${app.slug}`} className="scroll-mt-20 border-t border-v-line py-20 sm:py-28" data-testid={`app-section-${app.slug}`}>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
          <ScreenshotGallery app={app} testPrefix={tp} />
          <div className="mt-6"><StatGrid stats={app.stats} testPrefix={tp} /></div>
        </div>
        <div className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
          <div className="flex items-baseline gap-4">
            <span className="heading text-5xl text-v-orange" aria-hidden="true">{pad2(index + 1)}</span>
            <Eyebrow>{app.eyebrow}</Eyebrow>
          </div>
          <h3 className="heading mt-5 text-3xl text-v-text sm:text-4xl" style={{ letterSpacing: "-1.5px" }}>{app.name}.</h3>
          <div className="mt-4"><StatusPill status={app.status} detail={app.status_detail} testId={`${tp}-status`} /></div>
          <p className="mt-6 text-lg leading-relaxed text-v-mute">{app.tagline}</p>
          <div className="mt-8"><ModuleList modules={app.modules} testPrefix={tp} /></div>
          <div className="mt-8"><ReplacesList app={app} testPrefix={tp} /></div>
          <div className="mt-10"><AppActions app={app} testPrefix={tp} /></div>
        </div>
      </div>
    </article>
  );
};

export const AppShowcase = ({ apps }) => (
  <section id="apps" className="scroll-mt-16" data-testid="app-showcase">
    <div className="mx-auto max-w-7xl px-5 pt-24 sm:px-8 sm:pt-32">
      <Eyebrow>The portfolio</Eyebrow>
      <h2 className="heading mt-4 text-4xl text-v-text sm:text-5xl lg:text-6xl">Every App, One Front Door.</h2>
      <div className="mt-12">
        {apps.map((app, i) => <AppSection key={app.id} app={app} index={i} />)}
      </div>
    </div>
  </section>
);
