import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Maximize, Minimize, X } from "lucide-react";
import { api, pad2 } from "@/lib/api";
import { useConfig } from "@/hooks/useConfig";
import { FullLoader } from "@/components/isct/ProtectedRoute";
import { VertivMark } from "@/components/isct/Primitives";
import { AppSlide, ClosingSlide, CoreSlide, CoverSlide, StagesSlide } from "@/components/present/Slides";

const useFullscreen = () => {
  const [on, setOn] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const handler = () => setOn(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);
  const toggle = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}));
  return [on, toggle];
};

const Controls = ({ index, total, prev, next, fs, toggleFs }) => (
  <div className="pointer-events-auto absolute bottom-4 right-4 flex items-center gap-1 rounded-full border border-v-line bg-v-surface/90 p-1 backdrop-blur-xl" data-testid="present-controls">
    <button onClick={prev} disabled={index === 0} data-testid="present-prev" aria-label="Previous slide" className="rounded-full p-2 text-v-text hover:bg-v-ink disabled:opacity-30"><ChevronLeft size={18} /></button>
    <span className="px-2 text-xs font-bold tabular-nums text-v-mute" data-testid="present-counter">{pad2(index + 1)} / {pad2(total)}</span>
    <button onClick={next} disabled={index === total - 1} data-testid="present-next" aria-label="Next slide" className="rounded-full p-2 text-v-text hover:bg-v-ink disabled:opacity-30"><ChevronRight size={18} /></button>
    <button onClick={toggleFs} data-testid="present-fullscreen" aria-label={fs ? "Exit full screen" : "Full screen"} className="rounded-full p-2 text-v-text hover:bg-v-ink">{fs ? <Minimize size={16} /> : <Maximize size={16} />}</button>
    <Link to="/" data-testid="present-exit" aria-label="Exit presentation" className="rounded-full p-2 text-v-text hover:bg-v-ink"><X size={16} /></Link>
  </div>
);

export default function Present() {
  const [apps, setApps] = useState(null);
  const [index, setIndex] = useState(0);
  const { stages } = useConfig();
  const [fs, toggleFs] = useFullscreen();

  useEffect(() => {
    api.get("/public/apps").then(({ data }) => setApps(data)).catch(() => setApps([]));
  }, []);

  const slides = useMemo(() => {
    if (!apps) return [];
    return [
      <CoverSlide key="cover" count={apps.length} />,
      <CoreSlide key="core" />,
      <StagesSlide key="stages" stages={stages} apps={apps} />,
      ...apps.map((a, i) => <AppSlide key={a.id} app={a} index={i + 1} />),
      <ClosingSlide key="closing" />,
    ];
  }, [apps, stages]);

  const total = slides.length;
  const go = useCallback((d) => setIndex((i) => Math.min(Math.max(i + d, 0), Math.max(total - 1, 0))), [total]);

  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(1); }
      if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
      if (e.key === "Home") setIndex(0);
      if (e.key === "End") setIndex(total - 1);
      if (e.key.toLowerCase() === "f") toggleFs();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, total, toggleFs]);

  if (!apps) return <FullLoader />;
  return (
    <div className="fixed inset-0 overflow-hidden bg-v-ink" data-testid="present-page">
      <div className="absolute left-0 top-0 z-10 h-1 bg-v-orange transition-[width] duration-300" style={{ width: `${((index + 1) / total) * 100}%` }} />
      <div className="absolute left-[5vw] top-[3vh] z-10 flex items-center gap-4 text-sm">
        <VertivMark />
        <span className="text-v-mute">ISCT · Infrastructure Solutions Control Tower</span>
      </div>
      <div key={index} className="h-full w-full animate-rise">{slides[index]}</div>
      <Controls index={index} total={total} prev={() => go(-1)} next={() => go(1)} fs={fs} toggleFs={toggleFs} />
    </div>
  );
}
