import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { AuthShell, FormError } from "./Login";

const PwField = ({ id, label, value, onChange, testId }) => (
  <div>
    <label htmlFor={id} className="mb-2 block text-sm font-semibold text-v-text">{label}</label>
    <input id={id} type="password" data-testid={testId} className="field" value={value} onChange={(e) => onChange(e.target.value)} required />
  </div>
);

export default function ChangePassword() {
  const { user, reload } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const set = (k) => (v) => setForm({ ...form, [k]: v });

  const submit = async (e) => {
    e.preventDefault();
    if (form.next.length < 8) return setError("New password must be at least 8 characters.");
    if (form.next !== form.confirm) return setError("New passwords do not match.");
    try {
      await api.post("/auth/change-password", { current_password: form.current, new_password: form.next });
      await reload();
      toast.success("Password updated");
      navigate("/portal", { replace: true });
    } catch (err) {
      setError(formatApiError(err));
    }
  };

  return (
    <AuthShell title="Set your password.">
      {user?.must_change_password && <p className="mt-3 text-sm text-v-mute">Your administrator issued a temporary password. Choose a new one to continue.</p>}
      <form onSubmit={submit} className="mt-8 space-y-5" data-testid="change-password-form">
        <PwField id="current" label="Current password" value={form.current} onChange={set("current")} testId="current-password-input" />
        <PwField id="next" label="New password (8+ characters)" value={form.next} onChange={set("next")} testId="new-password-input" />
        <PwField id="confirm" label="Confirm new password" value={form.confirm} onChange={set("confirm")} testId="confirm-password-input" />
        <FormError message={error} />
        <button type="submit" data-testid="change-password-submit" className="btn-orange w-full">Update password</button>
      </form>
    </AuthShell>
  );
}
