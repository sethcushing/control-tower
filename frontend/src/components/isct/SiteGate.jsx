import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { FullLoader } from "./ProtectedRoute";
import { AuthShell, FormError } from "@/pages/Login";

const GateForm = ({ onUnlock }) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/gate", { password });
      onUnlock();
    } catch (err) {
      setError(formatApiError(err));
    }
  };
  return (
    <AuthShell title="Restricted.">
      <p className="mt-3 text-sm text-v-mute">Enter the Pelzer 27 access password to view the ISCT app portfolio.</p>
      <form onSubmit={submit} className="mt-8 space-y-5" data-testid="site-gate-form">
        <div>
          <label htmlFor="site-password" className="mb-2 block text-sm font-semibold text-v-text">Access password</label>
          <input id="site-password" type="password" data-testid="site-gate-password-input" className="field" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />
        </div>
        <FormError message={error} />
        <button type="submit" data-testid="site-gate-submit" className="btn-orange w-full"><Lock size={16} /> Unlock</button>
        <p className="text-xs text-v-mute">Have an account? <Link to="/login" data-testid="site-gate-signin-link" className="font-semibold text-v-orange hover:underline">Sign in</Link></p>
      </form>
    </AuthShell>
  );
};

export const SiteGate = ({ children }) => {
  const [ok, setOk] = useState(null);

  useEffect(() => {
    api.get("/gate").then(({ data }) => setOk(data.ok)).catch(() => setOk(false));
  }, []);

  if (ok === null) return <FullLoader />;
  if (!ok) return <GateForm onUnlock={() => setOk(true)} />;
  return children;
};
