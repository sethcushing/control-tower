import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export const AuditPanel = () => {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api.get("/admin/audit").then(({ data }) => setRows(data));
  }, []);

  return (
    <div className="overflow-x-auto rounded-2xl border border-v-line bg-v-surface" data-testid="admin-audit-panel">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead><tr className="border-b border-v-line text-xs uppercase tracking-[2px] text-v-mute">
          <th className="px-4 py-3">When</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Target</th><th className="px-4 py-3">Details</th>
        </tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-v-mute">No admin changes yet.</td></tr>}
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-v-line last:border-0" data-testid="audit-row">
              <td className="whitespace-nowrap px-4 py-3 text-v-mute">{new Date(r.at).toLocaleString()}</td>
              <td className="px-4 py-3 text-v-text">{r.actor}</td>
              <td className="px-4 py-3 font-mono text-xs text-v-orange">{r.action}</td>
              <td className="px-4 py-3 text-v-text">{r.target}</td>
              <td className="max-w-xs truncate px-4 py-3 text-v-mute" title={r.details}>{r.details}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
