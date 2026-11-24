import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { api, formatApiError, hasUrl } from "@/lib/api";
import { AppIcon } from "@/components/isct/AppIcon";
import { AppEditor, blankApp } from "./AppEditor";
import { DesignBriefButton } from "./DesignBriefButton";

const Row = ({ app, onEdit, onDelete }) => (
  <tr className="border-b border-v-line last:border-0" data-testid={`admin-app-row-${app.slug}`}>
    <td className="px-4 py-3 text-v-mute">{app.order}</td>
    <td className="px-4 py-3">
      <div className="flex items-center gap-3"><AppIcon app={app} size="sm" /><span className="font-semibold text-v-text">{app.name}</span></div>
    </td>
    <td className="hidden px-4 py-3 text-v-mute md:table-cell">{app.stage}</td>
    <td className="hidden px-4 py-3 text-v-mute sm:table-cell">{app.status}</td>
    <td className="hidden px-4 py-3 text-v-mute lg:table-cell">{hasUrl(app.url) ? "Set" : "Placeholder"}</td>
    <td className="px-4 py-3 text-v-mute">{app.visible ? <Eye size={16} aria-label="Visible" /> : <EyeOff size={16} aria-label="Hidden" />}</td>
    <td className="px-4 py-3 text-right">
      <button onClick={() => onEdit(app)} data-testid={`admin-edit-${app.slug}`} aria-label={`Edit ${app.name}`} className="p-2 text-v-mute hover:text-v-orange"><Pencil size={16} /></button>
      <button onClick={() => onDelete(app)} data-testid={`admin-delete-${app.slug}`} aria-label={`Delete ${app.name}`} className="p-2 text-v-mute hover:text-red-300"><Trash2 size={16} /></button>
    </td>
  </tr>
);

export const AppsAdmin = () => {
  const [apps, setApps] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const load = useCallback(() => api.get("/admin/apps").then(({ data }) => setApps(data)), []);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    try {
      await api.delete(`/admin/apps/${deleting.id}`);
      toast.success(`${deleting.name} deleted`);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
    setDeleting(null);
  };

  if (apps === null) return <p className="text-sm text-v-mute" data-testid="admin-apps-loading">Loading apps…</p>;
  if (editing) return <AppEditor initial={editing} onDone={(saved) => { setEditing(null); if (saved) load(); }} />;

  return (
    <div data-testid="admin-apps-panel">
      <div className="flex items-center justify-between">
        <p className="text-sm text-v-mute">{apps.length} apps · sorted by display order</p>
        <div className="flex flex-wrap gap-2">
          <DesignBriefButton />
          <button onClick={() => setEditing(blankApp(apps.length + 1))} data-testid="admin-new-app" className="btn-orange px-5 py-2"><Plus size={16} /> New app</button>
        </div>
      </div>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-v-line bg-v-surface">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-v-line text-xs uppercase tracking-[2px] text-v-mute">
            <th className="px-4 py-3">#</th><th className="px-4 py-3">App</th><th className="hidden px-4 py-3 md:table-cell">Stage</th>
            <th className="hidden px-4 py-3 sm:table-cell">Status</th><th className="hidden px-4 py-3 lg:table-cell">URL</th><th className="px-4 py-3">Landing</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th>
          </tr></thead>
          <tbody>{apps.map((a) => <Row key={a.id} app={a} onEdit={setEditing} onDelete={setDeleting} />)}</tbody>
        </table>
      </div>
      <AlertDialog open={!!deleting} onOpenChange={(o) => { if (!o) setDeleting(null); }}>
        <AlertDialogContent className="border-v-line bg-v-surface">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>This removes the app from the landing page and portal. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="delete-cancel">Cancel</AlertDialogCancel>
            <AlertDialogAction data-testid="delete-confirm" onClick={confirmDelete} className="bg-red-600 text-white hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
