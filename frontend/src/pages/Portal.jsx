import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, formatApiError, hasUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useConfig } from "@/hooks/useConfig";
import { PortalHeader } from "@/components/portal/PortalHeader";
import { AppTile } from "@/components/portal/AppTile";
import { AppInfoPanel } from "@/components/portal/AppInfoPanel";
import { ChipRow } from "@/components/portal/FilterChips";
import { AppIcon } from "@/components/isct/AppIcon";
import { Eyebrow } from "@/components/isct/Primitives";
import { FullLoader } from "@/components/isct/ProtectedRoute";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const RecentRow = ({ apps, onOpen, onInfo }) => (
  <section className="mt-12" data-testid="recent-row">
    <Eyebrow>Recently opened</Eyebrow>
    <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
      {apps.map((a) => (
        <button key={a.id} onClick={() => (hasUrl(a.url) ? onOpen(a, true) : onInfo(a))} data-testid={`recent-app-${a.slug}`}
          className="flex shrink-0 items-center gap-3 rounded-xl border border-v-line bg-v-surface py-2 pl-2 pr-4 text-left transition-colors hover:border-v-orange">
          <AppIcon app={a} size="sm" />
          <span className="max-w-[180px] truncate text-sm font-semibold text-v-text">{a.name}</span>
        </button>
      ))}
    </div>
  </section>
);

export default function Portal() {
  const { user } = useAuth();
  const { stages, statuses } = useConfig();
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState(null);
  const [status, setStatus] = useState(null);
  const [info, setInfo] = useState(null);

  useEffect(() => {
    api.get("/portal/apps").then(({ data: d }) => setData(d)).catch((e) => toast.error(formatApiError(e)));
  }, []);

  const visible = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    const list = data.apps.filter((a) =>
      (!stage || a.stage === stage) && (!status || a.status === status) &&
      (!q || [a.name, a.short_name, a.eyebrow, a.tagline].join(" ").toLowerCase().includes(q)));
    const fav = (a) => (data.favorites.includes(a.id) ? 0 : 1);
    return [...list].sort((a, b) => fav(a) - fav(b) || a.order - b.order);
  }, [data, search, stage, status]);

  if (!data) return <FullLoader />;
  const recentApps = data.recent.map((id) => data.apps.find((a) => a.id === id)).filter(Boolean);

  const toggleFav = async (app) => {
    const { data: r } = await api.post(`/portal/favorites/${app.id}`);
    setData((d) => ({ ...d, favorites: r.favorites }));
  };
  const markOpened = async (app, navigate = false) => {
    if (navigate) window.open(app.url, "_blank", "noopener,noreferrer");
    const { data: r } = await api.post(`/portal/opened/${app.id}`);
    setData((d) => ({ ...d, recent: r.recent }));
  };

  return (
    <div className="min-h-screen bg-v-ink" data-testid="portal-page">
      <PortalHeader search={search} onSearch={setSearch} />
      <main className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <section className="pt-12 sm:pt-16">
          <Eyebrow>ISCT · Infrastructure Solutions Control Tower</Eyebrow>
          <h1 className="heading mt-4 text-4xl text-v-text sm:text-5xl" data-testid="portal-greeting">
            {greeting()}, <span className="text-v-orange">{user.name.split(" ")[0]}.</span>
          </h1>
          <p className="mt-3 text-base text-v-mute">{data.apps.length} apps. Star the ones you use most and they’ll stay at the front.</p>
        </section>
        {recentApps.length > 0 && <RecentRow apps={recentApps} onOpen={markOpened} onInfo={setInfo} />}
        <section className="mt-12 space-y-3" data-testid="portal-filters">
          <ChipRow label="Stage" options={stages} value={stage} onChange={setStage} prefix="stage" />
          <ChipRow label="Status" options={statuses} value={status} onChange={setStatus} prefix="status" />
        </section>
        <section className="mt-8 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4" data-testid="app-grid">
          {visible.map((a) => (
            <AppTile key={a.id} app={a} favorite={data.favorites.includes(a.id)} onFavorite={toggleFav} onInfo={setInfo} onOpen={markOpened} />
          ))}
        </section>
        {visible.length === 0 && <p className="mt-10 text-v-mute" data-testid="portal-empty">No apps match these filters.</p>}
      </main>
      <AppInfoPanel app={info} onClose={() => setInfo(null)} onOpen={markOpened} />
    </div>
  );
}
