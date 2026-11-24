import { useState } from "react";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api";

export const ExportPdfButton = ({ slug, testId, className = "" }) => {
  const [open, setOpen] = useState(false);
  const [preparedFor, setPreparedFor] = useState("");
  const [busy, setBusy] = useState(false);

  const download = async (e) => {
    e.preventDefault();
    setBusy(true);
    const params = {};
    if (slug) params.slug = slug;
    if (preparedFor.trim()) params.prepared_for = preparedFor.trim();
    try {
      const res = await api.get("/export/pdf", { params, responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = slug ? `ISCT_${slug}.pdf` : "ISCT_Portfolio.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded");
      setOpen(false);
    } catch (err) {
      toast.error("Could not create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} data-testid={testId} className={`btn-outline ${className}`}>
        Export PDF <FileDown size={16} />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md border-v-line bg-v-surface" data-testid="export-pdf-dialog">
          <DialogTitle>Export PDF</DialogTitle>
          <DialogDescription>The cover shows today’s date. Add who it’s prepared for, or leave it blank.</DialogDescription>
          <form onSubmit={download} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-v-mute">Prepared for (optional)</span>
              <input data-testid="export-prepared-for-input" className="field" maxLength={80} placeholder="e.g. IS Leadership Review" value={preparedFor} onChange={(e) => setPreparedFor(e.target.value)} />
            </label>
            <button type="submit" disabled={busy} data-testid="export-pdf-download" className="btn-orange w-full disabled:opacity-60"><FileDown size={16} /> {busy ? "Preparing PDF…" : "Download PDF"}</button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
