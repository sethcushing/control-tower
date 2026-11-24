import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { ProductName, VertivMark } from "./Primitives";

export const SiteHeader = () => {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-v-line/70 bg-v-ink/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" data-testid="header-home-link" className="flex items-center gap-4">
          <VertivMark />
          <span aria-hidden="true" className="hidden h-4 w-px bg-v-line md:block" />
          <ProductName />
        </Link>
        <nav className="flex items-center gap-2">
          <a href="/#apps" data-testid="header-apps-link" className="hidden px-3 py-2 text-sm font-semibold text-v-mute transition-colors hover:text-v-text sm:inline">Apps</a>
          <Link to={user ? "/portal" : "/login"} data-testid="header-portal-link" className="btn-orange px-5 py-2">
            {user ? "Open the Portal" : "Sign in"}
          </Link>
        </nav>
      </div>
    </header>
  );
};

export const SiteFooter = () => (
  <footer className="border-t border-v-line bg-v-ink" data-testid="site-footer">
    <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p className="text-sm font-semibold text-v-text">Vertiv · Pelzer 27 · Infrastructure Solutions Control Tower</p>
      <p className="text-sm text-v-mute">Internal. Screenshots may show sample data.</p>
    </div>
  </footer>
);
