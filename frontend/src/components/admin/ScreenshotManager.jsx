import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { fileUrl, formatApiError, uploadImage } from "@/lib/api";

const move = (list, from, to) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

const ShotRow = ({ shot, i, count, onCaption, onMove, onRemove, drag }) => (
  <li
    draggable
    onDragStart={() => drag.start(i)}
    onDragOver={(e) => e.preventDefault()}
    onDrop={() => drag.drop(i)}
    data-testid={`screenshot-row-${i}`}
    className="flex items-center gap-3 rounded-xl border border-v-line bg-v-ink p-2"
  >
    <GripVertical size={16} className="shrink-0 cursor-grab text-v-mute" aria-hidden="true" />
    <img src={fileUrl(shot.path)} alt={shot.caption || `Screenshot ${i + 1}`} className="h-14 w-24 shrink-0 rounded-md object-cover object-top" />
    <input aria-label={`Caption for screenshot ${i + 1}`} data-testid={`screenshot-caption-${i}`} className="field" placeholder="Caption (used as alt text)" value={shot.caption} onChange={(e) => onCaption(i, e.target.value)} />
    <div className="flex shrink-0">
      <button type="button" disabled={i === 0} onClick={() => onMove(i, i - 1)} aria-label="Move up" data-testid={`screenshot-up-${i}`} className="p-2 text-v-mute hover:text-v-text disabled:opacity-30"><ArrowUp size={15} /></button>
      <button type="button" disabled={i === count - 1} onClick={() => onMove(i, i + 1)} aria-label="Move down" data-testid={`screenshot-down-${i}`} className="p-2 text-v-mute hover:text-v-text disabled:opacity-30"><ArrowDown size={15} /></button>
      <button type="button" onClick={() => onRemove(i)} aria-label="Remove screenshot" data-testid={`screenshot-remove-${i}`} className="p-2 text-v-mute hover:text-red-300"><Trash2 size={15} /></button>
    </div>
  </li>
);

export const ScreenshotManager = ({ shots, onChange }) => {
  const [busy, setBusy] = useState(false);
  const dragFrom = useRef(null);
  const input = useRef(null);

  const upload = async (files) => {
    setBusy(true);
    try {
      const added = [];
      for (const f of files) added.push({ path: await uploadImage(f), caption: "" });
      onChange([...shots, ...added]);
    } catch (e) {
      toast.error(formatApiError(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const drag = { start: (i) => { dragFrom.current = i; }, drop: (i) => { if (dragFrom.current !== null) onChange(move(shots, dragFrom.current, i)); dragFrom.current = null; } };

  return (
    <div data-testid="screenshot-manager">
      <ul className="space-y-2">
        {shots.map((s, i) => (
          <ShotRow key={s.path} shot={s} i={i} count={shots.length} drag={drag}
            onCaption={(n, caption) => onChange(shots.map((x, k) => (k === n ? { ...x, caption } : x)))}
            onMove={(a, b) => onChange(move(shots, a, b))}
            onRemove={(n) => onChange(shots.filter((_, k) => k !== n))} />
        ))}
      </ul>
      <label className="btn-outline mt-3 cursor-pointer">
        <ImagePlus size={16} /> {busy ? "Uploading…" : "Upload screenshots"}
        <input ref={input} type="file" accept="image/*" multiple className="sr-only" data-testid="screenshot-upload-input" disabled={busy} onChange={(e) => upload([...e.target.files])} />
      </label>
      {shots.length > 1 && <p className="mt-2 text-xs text-v-mute">Drag rows or use the arrows to reorder. The first screenshot is the main image.</p>}
    </div>
  );
};

export const IconUploader = ({ app, value, onChange }) => {
  const [busy, setBusy] = useState(false);
  const upload = async (file) => {
    setBusy(true);
    try { onChange(await uploadImage(file)); } catch (e) { toast.error(formatApiError(e)); } finally { setBusy(false); }
  };
  return (
    <div className="flex items-center gap-4" data-testid="icon-uploader">
      {value ? <img src={fileUrl(value)} alt="" className="h-16 w-16 rounded-xl object-cover" /> : (
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-v-line text-[10px] text-v-mute">Initials</div>
      )}
      <label className="btn-outline cursor-pointer px-4 py-2">
        {busy ? "Uploading…" : value ? "Replace icon" : "Upload icon"}
        <input type="file" accept="image/*" className="sr-only" data-testid="icon-upload-input" onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
      </label>
      {value && <button type="button" onClick={() => onChange("")} data-testid="icon-remove-button" className="text-sm font-semibold text-v-mute hover:text-v-text">Use initials</button>}
    </div>
  );
};
