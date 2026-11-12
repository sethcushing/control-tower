import { useCallback, useEffect, useState } from "react";
import { KeyRound, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Eyebrow } from "@/components/isct/Primitives";

const genPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const arr = new Uint32Array(12);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join("");
};

const InviteForm = ({ onInvited }) => {
  const [f, setF] = useState({ email: "", name: "", role: "viewer", temp_password: genPassword() });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/users", f);
      toast.success(`Invited ${f.email}. Share the temporary password: ${f.temp_password}`, { duration: 15000 });
      setF({ email: "", name: "", role: "viewer", temp_password: genPassword() });
      onInvited();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };
  return (
    <form onSubmit={submit} className="rounded-2xl border border-v-line bg-v-surface p-5 sm:p-6" data-testid="invite-form">
      <Eyebrow>Invite user</Eyebrow>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input aria-label="Email" data-testid="invite-email" type="email" required placeholder="Email" className="field lg:col-span-2" value={f.email} onChange={set("email")} />
        <input aria-label="Name" data-testid="invite-name" placeholder="Name" className="field" value={f.name} onChange={set("name")} />
        <select aria-label="Role" data-testid="invite-role" className="field" value={f.role} onChange={set("role")}><option value="viewer">Viewer</option><option value="admin">Admin</option></select>
        <input aria-label="Temporary password" data-testid="invite-temp-password" required minLength={8} className="field font-mono" value={f.temp_password} onChange={set("temp_password")} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" data-testid="invite-submit" className="btn-orange px-5 py-2"><UserPlus size={16} /> Invite</button>
        <p className="text-xs text-v-mute">They must change this temporary password at first sign-in.</p>
      </div>
    </form>
  );
};

const ResetDialog = ({ target, onClose }) => {
  const [pw, setPw] = useState(genPassword());
  const submit = async () => {
    try {
      await api.post(`/admin/users/${target.id}/reset-password`, { temp_password: pw });
      toast.success(`Temporary password for ${target.email || target.username}: ${pw}`, { duration: 15000 });
      onClose();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };
  return (
    <Dialog open={!!target} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="border-v-line bg-v-surface" data-testid="reset-dialog">
        <DialogTitle>Reset password</DialogTitle>
        <DialogDescription>Issue a new temporary password for {target?.email || target?.username}.</DialogDescription>
        <input aria-label="New temporary password" data-testid="reset-password-input" className="field font-mono" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button onClick={submit} disabled={pw.length < 8} data-testid="reset-password-submit" className="btn-orange disabled:opacity-50">Reset password</button>
      </DialogContent>
    </Dialog>
  );
};

export const UsersPanel = () => {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [resetting, setResetting] = useState(null);
  const load = useCallback(() => api.get("/admin/users").then(({ data }) => setUsers(data)), []);

  useEffect(() => {
    load();
  }, [load]);

  const patch = async (u, body) => {
    try {
      await api.patch(`/admin/users/${u.id}`, body);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  return (
    <div className="space-y-5" data-testid="admin-users-panel">
      <InviteForm onInvited={load} />
      <div className="overflow-x-auto rounded-2xl border border-v-line bg-v-surface">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className="border-b border-v-line text-xs uppercase tracking-[2px] text-v-mute">
            <th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Last sign-in</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th>
          </tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-v-line last:border-0" data-testid={`user-row-${u.email || u.username}`}>
                <td className="px-4 py-3"><p className="font-semibold text-v-text">{u.name}</p><p className="text-xs text-v-mute">{u.username ? `${u.username} · ` : ""}{u.email}</p></td>
                <td className="px-4 py-3">
                  <select aria-label={`Role for ${u.name}`} data-testid={`user-role-${u.id}`} disabled={u.id === me.id} className="field py-1.5" value={u.role} onChange={(e) => patch(u, { role: e.target.value })}>
                    <option value="viewer">Viewer</option><option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-4 py-3"><span className={u.active ? "text-v-text" : "text-v-mute"}>{u.active ? (u.must_change_password ? "Invited" : "Active") : "Deactivated"}</span></td>
                <td className="px-4 py-3 text-v-mute">{u.last_login ? new Date(u.last_login).toLocaleString() : "Never"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button onClick={() => setResetting(u)} data-testid={`user-reset-${u.id}`} className="mr-2 inline-flex items-center gap-1 text-xs font-semibold text-v-mute hover:text-v-text"><KeyRound size={13} /> Reset</button>
                  {u.id !== me.id && (
                    <button onClick={() => patch(u, { active: !u.active })} data-testid={`user-toggle-active-${u.id}`} className="text-xs font-semibold text-v-orange hover:underline">
                      {u.active ? "Deactivate" : "Reactivate"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {resetting && <ResetDialog target={resetting} onClose={() => setResetting(null)} />}
    </div>
  );
};
