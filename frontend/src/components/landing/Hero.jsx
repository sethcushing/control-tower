import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, FileDown } from "lucide-react";
import { API } from "@/lib/api";
import { toast } from "sonner";
import { Eyebrow } from "@/components/isct/Primitives";

export const Hero = () => {
  const scrollToApps = () => document.getElementById("apps")?.scrollIntoView({ behavior: "smooth" });
  return (
    <section className="hero-glow relative overflow-hidden" data-testid="hero-section">
      <div
        aria-hidden="true"
        className="outline-letters pointer-events-none absolute -right-10 top-1/2 hidden -translate-y-1/2 select-none text-[16vw] opacity-80 xl:block font-extrabold leading-none tracking-[-0.06em] lg:block"
      >
        ISCT
      </div>
      <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28 lg:pb-40 lg:pt-36">
        <Eyebrow className="animate-rise">Vertiv · Infrastructure Solutions</Eyebrow>
        <h1 className="heading mt-6 max-w-4xl animate-rise text-5xl text-v-text [animation-delay:80ms] sm:text-6xl lg:text-8xl" data-testid="hero-headline">
          Infrastructure Solutions <span className="text-v-orange">Control Tower.</span>
        </h1>
        <p className="mt-8 max-w-xl animate-rise text-lg leading-relaxed text-v-mute [animation-delay:160ms] sm:text-xl">
          One front door to the apps that run Pelzer 27, from drawing to data hall.
        </p>
        <div className="mt-10 flex animate-rise flex-wrap gap-3 [animation-delay:240ms]">
          <Link to="/portal" data-testid="hero-open-portal-btn" className="btn-orange">
            Open the Portal <ArrowRight size={16} />
          </Link>
          <button type="button" onClick={scrollToApps} data-testid="hero-see-apps-btn" className="btn-outline">
            See the apps <ArrowDown size={16} />
          </button>
          <a href={`${API}/export/pdf`} onClick={() => toast("Preparing your PDF… it downloads in a few seconds")} data-testid="hero-export-pdf-btn" className="btn-outline">
            Export PDF <FileDown size={16} />
          </a>
        </div>
      </div>
    </section>
  );
};

export const StatStrip = ({ appCount }) => {
  const items = [
    { value: appCount, label: "Apps in the portfolio", id: "apps" },
    { value: "Pelzer 1–4", label: "Program footprint", id: "pelzer" },
    { value: "Read · Enrich · Support", label: "Operating model", id: "model" },
  ];
  return (
    <section className="border-y border-v-line bg-v-surface" data-testid="stat-strip">
      <div className="mx-auto grid max-w-7xl divide-y divide-v-line px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0">
        {items.map((s) => (
          <div key={s.id} className="py-8 md:px-8 md:first:pl-0">
            <p className="heading text-3xl text-v-text sm:text-4xl" style={{ letterSpacing: "-1.5px" }} data-testid={`stat-${s.id}-value`}>{s.value}</p>
            <p className="eyebrow mt-3 text-v-mute">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
