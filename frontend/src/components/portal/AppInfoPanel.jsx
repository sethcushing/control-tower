import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AppIcon } from "@/components/isct/AppIcon";
import { Eyebrow, StatusPill } from "@/components/isct/Primitives";
import { ScreenshotGallery } from "@/components/isct/ScreenshotGallery";
import { OpenAppButton } from "@/components/isct/AppParts";

export const AppInfoPanel = ({ app, onClose, onOpen }) => (
  <Sheet open={!!app} onOpenChange={(o) => { if (!o) onClose(); }}>
    <SheetContent data-testid="app-info-panel" className="w-full overflow-y-auto border-v-line bg-v-ink sm:max-w-lg">
      {app && (
        <>
          <SheetHeader className="text-left">
            <AppIcon app={app} size="md" />
            <Eyebrow className="pt-4">{app.eyebrow} · {app.stage}</Eyebrow>
            <SheetTitle className="heading text-3xl text-v-text" style={{ letterSpacing: "-1.5px" }}>{app.name}.</SheetTitle>
            <div><StatusPill status={app.status} detail={app.status_detail} /></div>
            <SheetDescription className="pt-2 text-base leading-relaxed text-v-mute">{app.tagline}</SheetDescription>
          </SheetHeader>
          {app.long_description && <p className="mt-4 text-sm leading-relaxed text-v-text">{app.long_description}</p>}
          <div className="mt-6"><ScreenshotGallery app={app} testPrefix="info-panel" /></div>
          <div className="mt-8 flex flex-wrap gap-3">
            <OpenAppButton app={app} testId="info-panel-open-app" onOpen={() => onOpen(app)} />
            <Link to={`/apps/${app.slug}`} data-testid="info-panel-learn-more" className="btn-outline">Learn more</Link>
          </div>
        </>
      )}
    </SheetContent>
  </Sheet>
);
