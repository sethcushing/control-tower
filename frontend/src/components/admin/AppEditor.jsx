import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { api, formatApiError } from "@/lib/api";
import { useConfig } from "@/hooks/useConfig";
import { Eyebrow } from "@/components/isct/Primitives";
import { IconUploader, ScreenshotManager } from "./ScreenshotManager";

const four = (list, blank) => [0, 1, 2, 3].map((i) => ({ ...blank, ...(list?.[i] || {}) }));

export const blankApp = (order) => ({
  name: "", slug: "", short_name: "", eyebrow: "", stage: "Plan to Build", status: "Prototype", status_detail: "",
  tagline: "", long_description: "", modules: [], stats: [], replaces_heading: "What it replaces", replaces: [],
  built_today: "", next: "", url: "", url_note: "", icon: "", screenshots: [], order, visible: true, enterprise: false,
});

const Field = ({ label, children, className = "" }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-xs font-semibold text-v-mute">{label}</span>
    {children}
  </label>
);

const Card = ({ title, children }) => (
  <section className="rounded-2xl border border-v-line bg-v-surface p-5 sm:p-6">
    <Eyebrow>{title}</Eyebrow>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
  </section>
);

const Pairs = ({ items, keys, labels, onChange, prefix }) => items.map((it, i) => (
  <div key={i} className="grid grid-cols-[2rem_1fr] items-start gap-3 sm:col-span-2 sm:grid-cols-[2rem_1fr_2fr]">
    <span className="pt-2.5 text-xs font-bold text-v-orange">{String(i + 1).padStart(2, "0")}</span>
    <input aria-label={`${labels[0]} ${i + 1}`} data-testid={`${prefix}-${keys[0]}-${i}`} className="field" placeholder={labels[0]} value={it[keys[0]]} onChange={(e) => onChange(i, keys[0], e.target.value)} />
    <input aria-label={`${labels[1]} ${i + 1}`} data-testid={`${prefix}-${keys[1]}-${i}`} className="field col-start-2 sm:col-start-3" placeholder={labels[1]} value={it[keys[1]]} onChange={(e) => onChange(i, keys[1], e.target.value)} />
  </div>
));

export const AppEditor = ({ initial, onDone }) => {
  const { stages, statuses } = useConfig();
  const [f, setF] = useState({ ...initial, modules: four(initial.modules, { title: "", text: "" }), stats: four(initial.stats, { value: "", label: "" }), replacesText: (initial.replaces || []).join("\n") });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e?.target ? e.target.value : e });
  const setRow = (key) => (i, field, value) => setF({ ...f, [key]: f[key].map((r, n) => (n === i ? { ...r, [field]: value } : r)) });
  const input = (k, props = {}) => <input data-testid={`editor-${k}`} className="field" value={f[k]} onChange={set(k)} {...props} />;

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { replacesText, id, created_at, updated_at, ...rest } = f;
    const body = { ...rest, order: Number(f.order) || 0,
      modules: f.modules.filter((m) => m.title.trim() || m.text.trim()),
      stats: f.stats.filter((s) => s.value.trim() || s.label.trim()),
      replaces: replacesText.split("\n").map((s) => s.trim()).filter(Boolean) };
    try {
      if (initial.id) await api.put(`/admin/apps/${initial.id}`, body);
      else await api.post("/admin/apps", body);
      toast.success(`${f.name} saved`);
      onDone(true);
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const select = (k, opts) => (
    <select data-testid={`editor-${k}`} className="field" value={f[k]} onChange={set(k)}>{opts.map((o) => <option key={o}>{o}</option>)}</select>
  );

  return (
    <form onSubmit={save} className="space-y-5" data-testid="app-editor">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => onDone(false)} data-testid="editor-back" className="inline-flex items-center gap-2 text-sm font-semibold text-v-mute hover:text-v-text"><ArrowLeft size={16} /> All apps</button>
        <button type="submit" disabled={saving} data-testid="editor-save" className="btn-orange disabled:opacity-60">{saving ? "Saving…" : initial.id ? "Save changes" : "Create app"}</button>
      </div>
      <h2 className="heading text-3xl text-v-text" style={{ letterSpacing: "-1.5px" }}>{initial.id ? `Edit ${initial.name}.` : "New app."}</h2>
      <Card title="Identity">
        <Field label="Name">{input("name", { required: true })}</Field>
        <Field label="Slug (used in /apps/:slug)">{input("slug", { required: true, pattern: "[a-z0-9]+(-[a-z0-9]+)*", title: "lowercase letters, numbers and dashes" })}</Field>
        <Field label="Short name">{input("short_name")}</Field>
        <Field label="Eyebrow / domain">{input("eyebrow")}</Field>
        <Field label="Stage">{select("stage", stages)}</Field>
        <Field label="Status">{select("status", statuses)}</Field>
        <Field label="Status detail (optional, e.g. DS9, 72 SmartRuns)">{input("status_detail")}</Field>
        <Field label="Display order">{input("order", { type: "number" })}</Field>
        <Field label="Icon" className="sm:col-span-2"><IconUploader value={f.icon} onChange={set("icon")} /></Field>
        <div className="flex items-center gap-3 sm:col-span-2">
          <Switch id="visible" checked={f.visible} onCheckedChange={set("visible")} data-testid="editor-visible" />
          <label htmlFor="visible" className="text-sm font-semibold text-v-text">Visible on landing page</label>
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <Switch id="enterprise" checked={!!f.enterprise} onCheckedChange={set("enterprise")} data-testid="editor-enterprise" />
          <label htmlFor="enterprise" className="text-sm font-semibold text-v-text">Enterprise layer (spans every stage on the landing page)</label>
        </div>
      </Card>
      <Card title="Story">
        <Field label="One-line description" className="sm:col-span-2">{input("tagline")}</Field>
        <Field label="Long description (shown as Purpose)" className="sm:col-span-2">
          <textarea data-testid="editor-long_description" rows={4} className="field" value={f.long_description} onChange={set("long_description")} />
        </Field>
      </Card>
      <Card title="Core modules"><Pairs items={f.modules} keys={["title", "text"]} labels={["Module title", "Module text"]} onChange={setRow("modules")} prefix="editor-module" /></Card>
      <Card title="Stats"><Pairs items={f.stats} keys={["value", "label"]} labels={["Number", "Label"]} onChange={setRow("stats")} prefix="editor-stat" /></Card>
      <Card title="Replaces / prevents">
        <Field label="Heading" className="sm:col-span-2">{input("replaces_heading")}</Field>
        <Field label="Items (one per line)" className="sm:col-span-2">
          <textarea data-testid="editor-replaces" rows={4} className="field" value={f.replacesText} onChange={set("replacesText")} />
        </Field>
      </Card>
      <Card title="Roadmap & access">
        <Field label="Built today">{input("built_today")}</Field>
        <Field label="Next">{input("next")}</Field>
        <Field label="App URL (https://… — anything else shows Coming soon)">{input("url")}</Field>
        <Field label="Access note (e.g. VPN required)">{input("url_note")}</Field>
      </Card>
      <section className="rounded-2xl border border-v-line bg-v-surface p-5 sm:p-6">
        <Eyebrow>Screenshots</Eyebrow>
        <div className="mt-5"><ScreenshotManager shots={f.screenshots} onChange={set("screenshots")} /></div>
      </section>
    </form>
  );
};
