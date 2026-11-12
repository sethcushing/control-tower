import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useConfig } from "@/hooks/useConfig";
import { SiteFooter, SiteHeader } from "@/components/isct/SiteHeader";
import { FullLoader } from "@/components/isct/ProtectedRoute";
import { Hero, StatStrip } from "@/components/landing/Hero";
import { CoreItFlow } from "@/components/landing/CoreItFlow";
import { StageFlow } from "@/components/landing/StageFlow";
import { AppShowcase } from "@/components/landing/AppShowcase";
import { RoadmapTable } from "@/components/landing/RoadmapTable";

export default function Landing() {
  const [apps, setApps] = useState(null);
  const { stages } = useConfig();

  useEffect(() => {
    api.get("/public/apps").then(({ data }) => setApps(data)).catch(() => setApps([]));
  }, []);

  if (apps === null) return <FullLoader />;
  return (
    <div className="min-h-screen bg-v-ink" data-testid="landing-page">
      <SiteHeader />
      <main>
        <Hero />
        <StatStrip appCount={apps.length} />
        <CoreItFlow />
        <StageFlow stages={stages} apps={apps} />
        <AppShowcase apps={apps} />
        <div className="h-24" />
        <RoadmapTable apps={apps} />
      </main>
      <SiteFooter />
    </div>
  );
}
