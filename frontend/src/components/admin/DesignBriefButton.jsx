import { useState } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { api, formatApiError } from "@/lib/api";

export const DesignBriefButton = () => {
  const [text, setText] = useState(null);

  const open = async () => {
    try {
      const { data } = await api.get("/admin/design-brief");
      setText(data.text);
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Design brief copied");
    } catch (e) {
      toast.error("Copy blocked by the browser. Select the text and copy it manually.");
    }
  };

  return (
    <>
      <button onClick={open} data-testid="admin-design-brief" className="btn-outline px-5 py-2"><Sparkles size={16} /> Claude Design brief</button>
      <Dialog open={text !== null} onOpenChange={(o) => { if (!o) setText(null); }}>
        <DialogContent className="max-w-3xl border-v-line bg-v-surface" data-testid="design-brief-dialog">
          <DialogTitle>Claude Design brief</DialogTitle>
          <DialogDescription>Built from the current app records. Paste it into a Claude Design session whenever you add or change apps.</DialogDescription>
          <textarea readOnly value={text || ""} rows={18} data-testid="design-brief-text" className="field font-mono text-xs" />
          <button onClick={copy} data-testid="design-brief-copy" className="btn-orange">Copy to clipboard</button>
        </DialogContent>
      </Dialog>
    </>
  );
};
