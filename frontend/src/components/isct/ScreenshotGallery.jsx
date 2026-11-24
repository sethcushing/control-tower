import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { fileUrl } from "@/lib/api";
import { PlaceholderFrame } from "./PlaceholderFrame";

const altFor = (shot, name, i) => shot.caption || `${name} screenshot ${i + 1}`;

const Lightbox = ({ shots, index, setIndex, open, setOpen, name, testPrefix }) => {
  const go = (d) => setIndex((index + d + shots.length) % shots.length);
  const shot = shots[index];
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        data-testid={`${testPrefix}-lightbox`}
        className="max-w-[96vw] border-v-line bg-v-ink p-3 sm:p-5 lg:max-w-6xl"
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      >
        <DialogTitle className="pr-8 text-sm font-semibold text-v-mute">{name} · {index + 1} / {shots.length}</DialogTitle>
        <img src={fileUrl(shot.path)} alt={altFor(shot, name, index)} className="max-h-[78vh] w-full rounded-xl object-contain" />
        {shot.caption && <p className="text-sm text-v-text">{shot.caption}</p>}
        {shots.length > 1 && (
          <div className="flex justify-end gap-2">
            <button data-testid={`${testPrefix}-lightbox-prev`} onClick={() => go(-1)} className="btn-outline px-4 py-2" aria-label="Previous screenshot"><ChevronLeft size={16} /></button>
            <button data-testid={`${testPrefix}-lightbox-next`} onClick={() => go(1)} className="btn-outline px-4 py-2" aria-label="Next screenshot"><ChevronRight size={16} /></button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export const ScreenshotGallery = ({ app, testPrefix }) => {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const shots = app.screenshots || [];
  if (!shots.length) return <PlaceholderFrame name={app.name} testId={`${testPrefix}-placeholder`} />;
  const i = Math.min(index, shots.length - 1);
  const shot = shots[i];
  return (
    <div>
      <button
        data-testid={`${testPrefix}-main-shot`}
        onClick={() => setOpen(true)}
        aria-label={`View full screen: ${altFor(shot, app.name, i)}`}
        className="group block w-full overflow-hidden rounded-2xl border border-v-line bg-v-surface"
      >
        <img src={fileUrl(shot.path)} alt={altFor(shot, app.name, i)} loading="lazy" className="aspect-video w-full object-cover object-left-top transition-transform duration-500 group-hover:scale-[1.02]" />
      </button>
      {shot.caption && <p className="mt-3 text-sm text-v-mute">{shot.caption}</p>}
      {shots.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {shots.map((s, n) => (
            <button
              key={s.path}
              data-testid={`${testPrefix}-thumb-${n}`}
              onClick={() => setIndex(n)}
              aria-pressed={n === i}
              aria-label={`Show ${altFor(s, app.name, n)}`}
              className={`shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${n === i ? "border-v-orange" : "border-v-line hover:border-v-mute"}`}
            >
              <img src={fileUrl(s.path)} alt={altFor(s, app.name, n)} loading="lazy" className="h-14 w-24 object-cover object-top" />
            </button>
          ))}
        </div>
      )}
      <Lightbox shots={shots} index={i} setIndex={setIndex} open={open} setOpen={setOpen} name={app.name} testPrefix={testPrefix} />
    </div>
  );
};
