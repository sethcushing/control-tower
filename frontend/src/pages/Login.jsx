import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/lib/api";
import { Eyebrow, VertivMark } from "@/components/isct/Primitives";

export const AuthShell = ({ title, children }) => (
  <div className="hero-glow flex min-h-screen flex-col">
    <header className="mx-auto flex w-full max-w-7xl items-center px-5 py-6 sm:px-8">
      <Link to="/" data-testid="auth-home-link"><VertivMark /></Link>
    </header>
    <main className="flex flex-1 items-center justify-center px-5 pb-20">
      <div className="w-full max-w-md rounded-2xl border border-v-line bg-v-surface/90 p-8 backdrop-blur-xl sm:p-10">
        <Eyebrow>ISCT · Portal</Eyebrow>
        <h1 className="heading mt-4 text-4xl text-v-text">{title}</h1>
        {children}
      </div>
    </main>
  </div>
);

export const FormError = ({ message }) =>
  message ? <p role="alert" data-testid="auth-error" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">{message}</p> : null;

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.must_change_password ? "/change-password" : location.state?.from || "/portal"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(identifier, password);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Sign in.">
      <form onSubmit={submit} className="mt-8 space-y-5" data-testid="login-form">
        <div>
          <label htmlFor="identifier" className="mb-2 block text-sm font-semibold text-v-text">Username or email</label>
          <input id="identifier" data-testid="login-identifier-input" className="field" autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-semibold text-v-text">Password</label>
          <input id="password" type="password" data-testid="login-password-input" className="field" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <FormError message={error} />
        <button type="submit" disabled={busy} data-testid="login-submit-button" className="btn-orange w-full disabled:opacity-60">
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-xs leading-relaxed text-v-mute">Accounts are issued by your ISCT administrator.</p>
      </form>
    </AuthShell>
  );
}
