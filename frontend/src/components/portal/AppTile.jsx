import { Info, Star } from "lucide-react";
import { hasUrl } from "@/lib/api";
import { AppIcon } from "@/components/isct/AppIcon";
import { StatusPill } from "@/components/isct/Primitives";

const TileBody = ({ app, live }) => (
  <>
    <AppIcon app={app} size="lg" />
    <div className="mt-5">
      <p className="text-base font-bold leading-snug text-v-text">{app.name}</p>
      <p className="mt-1 text-xs font-medium text-v-mute">{app.eyebrow}</p>
    </div>
    <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
      {live ? <StatusPill status={app.status} /> : (
        <span className="rounded-full border border-v-line px-3 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-v-mute">Coming soon</span>
      )}
    </div>
  </>
);

export const AppTile = ({ app, favorite, onFavorite, onInfo, onOpen }) => {
  const live = hasUrl(app.url);
  const base = "flex h-full flex-col rounded-2xl border border-v-line bg-v-surface p-5 pr-14 text-left";
  return (
    <div className="group relative h-full" data-testid={`app-tile-${app.slug}`}>
      {live ? (
        <a href={app.url} target="_blank" rel="noopener noreferrer" onClick={() => onOpen(app)} data-testid={`app-tile-open-${app.slug}`}
          className={`${base} transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-v-orange`}
          aria-label={`Open ${app.name} in a new tab`}>
          <TileBody app={app} live />
        </a>
      ) : (
        <div className={`${base} opacity-80`} aria-disabled="true" data-testid={`app-tile-disabled-${app.slug}`}>
          <TileBody app={app} live={false} />
        </div>
      )}
      <div className="absolute right-3 top-3 flex flex-col gap-1.5">
        <button onClick={() => onFavorite(app)} data-testid={`app-tile-fav-${app.slug}`} aria-pressed={favorite}
          aria-label={favorite ? `Remove ${app.name} from favorites` : `Add ${app.name} to favorites`}
          className="flex h-9 w-9 items-center justify-center rounded-full text-v-mute transition-colors hover:bg-v-ink hover:text-v-orange">
          <Star size={17} className={favorite ? "fill-v-orange text-v-orange" : ""} />
        </button>
        <button onClick={() => onInfo(app)} data-testid={`app-tile-info-${app.slug}`} aria-label={`About ${app.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-full text-v-mute transition-colors hover:bg-v-ink hover:text-v-text">
          <Info size={17} />
        </button>
      </div>
    </div>
  );
};
