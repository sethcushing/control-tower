import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileDown } from "lucide-react";
import { api, API } from "@/lib/api";
import { Callout, Eyebrow, StatusPill } from "@/components/isct/Primitives";
import { SiteFooter, SiteHeader } from "@/components/isct/SiteHeader";
import { FullLoader } from "@/components/isct/ProtectedRoute";
import { ScreenshotGallery } from "@/components/isct/ScreenshotGallery";
import { ModuleList, ReplacesList, StatGrid } from "@/components/isct/AppParts";

const Roadmap = ({ app }) => (
  <div className="grid gap-3 sm:grid-cols-2">
    {[["Status", [app.status, app.status_detail].filter(Boolean).join(" · ")], ["Built today", app.built_today]].filter(([, v]) => v).map(([k, v]) => (
      <div key={k} className="rounded-xl border border-v-line bg-v-surface p-5">
        <Eyebrow>{k}</Eyebrow>
        <p className="mt-2 text-base font-semibold text-v-text">{v}</p>
      </div>
    ))}
  </div>
);

const NotFound = () => (
  <div className="mx-auto max-w-3xl px-5 py-32 text-center" data-testid="app-not-found">
    <h1 className="heading text-5xl text-v-text">App not found.</h1>
    <Link to="/" className="btn-outline mt-8">Back to ISCT</Link>
  </div>
);

export default function AppDetail() {
  const { slug } = useParams();
  const [app, setApp] = useState(undefined);

  useEffect(() => {
    window.scrollTo(0, 0);
    api.get(`/apps/${slug}`).then(({ data }) => setApp(data)).catch(() => setApp(null));
  }, [slug]);

  if (app === undefined) return <FullLoader />;
  const tp = "detail";
  return (
    <div className="min-h-screen bg-v-ink" data-testid="app-detail-page">
      <SiteHeader />
      {app === null ? <NotFound /> : (
        <main>
          <section className="hero-glow">
            <div className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
              <Link to="/#apps" data-testid="detail-back-link" className="inline-flex items-center gap-2 text-sm font-semibold text-v-mute hover:text-v-text">
                <ArrowLeft size={16} /> All apps
              </Link>
              <Eyebrow className="mt-10">{app.eyebrow} · {app.stage}</Eyebrow>
              <h1 className="heading mt-5 max-w-4xl text-4xl text-v-text sm:text-5xl lg:text-6xl" data-testid="detail-app-name">{app.name}.</h1>
              <div className="mt-5"><StatusPill status={app.status} detail={app.status_detail} testId="detail-status" /></div>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-v-mute sm:text-xl">{app.tagline}</p>
              {app.visible && (
                <a href={`${API}/export/pdf?slug=${app.slug}`} data-testid="detail-export-pdf-btn" className="btn-outline mt-8">
                  Export PDF <FileDown size={16} />
                </a>
              )}
            </div>
          </section>
          <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-24 sm:px-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <ScreenshotGallery app={app} testPrefix={tp} />
              <StatGrid stats={app.stats} testPrefix={tp} />
            </div>
            <div className="space-y-10 lg:col-span-5">
              {app.long_description && <Callout label="Purpose" testId="detail-purpose">{app.long_description}</Callout>}
              <div><Eyebrow>Core modules</Eyebrow><div className="mt-4"><ModuleList modules={app.modules} testPrefix={tp} /></div></div>
              <ReplacesList app={app} testPrefix={tp} />
              <Roadmap app={app} />
            </div>
          </section>
        </main>
      )}
      <SiteFooter />
    </div>
  );
}
