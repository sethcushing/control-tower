import { Star } from "lucide-react";
import { AppIcon } from "@/components/isct/AppIcon";
import { StatusPill } from "@/components/isct/Primitives";

export const AppTile = ({ app, favorite, onFavorite, onInfo }) => (
  <div className="group relative h-full" data-testid={`app-tile-${app.slug}`}>
    <button
      type="button"
      onClick={() => onInfo(app)}
      data-testid={`app-tile-open-${app.slug}`}
      aria-label={`About ${app.name}`}
      className="flex h-full w-full flex-col rounded-2xl border border-v-line bg-v-surface p-5 pr-14 text-left transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-v-orange"
    >
      <AppIcon app={app} size="lg" />
      <div className="mt-5">
        <p className="text-base font-bold leading-snug text-v-text">{app.name}</p>
        <p className="mt-1 text-xs font-medium text-v-mute">{app.eyebrow}</p>
      </div>
      <div className="mt-auto pt-5"><StatusPill status={app.status} /></div>
    </button>
    <button onClick={() => onFavorite(app)} data-testid={`app-tile-fav-${app.slug}`} aria-pressed={favorite}
      aria-label={favorite ? `Remove ${app.name} from favorites` : `Add ${app.name} to favorites`}
      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-v-mute transition-colors hover:bg-v-ink hover:text-v-orange">
      <Star size={17} className={favorite ? "fill-v-orange text-v-orange" : ""} />
    </button>
  </div>
);
