import { Link, useNavigate } from "react-router-dom";
import { KeyRound, LogOut, Search, Shield, User } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";
import { VertivMark } from "@/components/isct/Primitives";

export const UserMenu = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => {
    navigate("/");
    await logout();
  };
  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger data-testid="user-menu-trigger" className="flex items-center gap-2 rounded-full border border-v-line px-3 py-2 text-sm font-semibold text-v-text transition-colors hover:border-v-orange">
          <User size={16} /> <span className="hidden max-w-[140px] truncate sm:inline">{user.name}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 border-v-line bg-v-surface">
          <DropdownMenuLabel className="text-xs font-medium text-v-mute">{user.email || user.username} · {user.role}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {user.role === "admin" && (
            <DropdownMenuItem asChild data-testid="user-menu-admin"><Link to="/admin"><Shield size={14} className="mr-2" /> Admin</Link></DropdownMenuItem>
          )}
          <DropdownMenuItem asChild data-testid="user-menu-portal"><Link to="/portal"><User size={14} className="mr-2" /> Portal</Link></DropdownMenuItem>
          <DropdownMenuItem asChild data-testid="user-menu-change-password"><Link to="/change-password"><KeyRound size={14} className="mr-2" /> Change password</Link></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button onClick={signOut} data-testid="sign-out-button" className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-v-mute transition-colors hover:text-v-text" aria-label="Sign out">
        <LogOut size={16} /> <span className="hidden lg:inline">Sign out</span>
      </button>
    </div>
  );
};

export const PortalHeader = ({ search, onSearch, title = "ISCT" }) => (
  <header className="sticky top-0 z-40 border-b border-v-line bg-v-ink/80 backdrop-blur-xl">
    <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-8">
      <Link to="/" data-testid="portal-home-link" className="flex shrink-0 items-center gap-3">
        <VertivMark />
        <span aria-hidden="true" className="hidden h-4 w-px bg-v-line sm:block" />
        <span className="hidden text-sm font-extrabold text-v-text sm:inline">{title}</span>
      </Link>
      <div className="flex-1">
        {onSearch && (
          <label className="relative mx-auto block max-w-md">
            <span className="sr-only">Search apps</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-v-mute" />
            <input data-testid="portal-search-input" value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search apps" className="field rounded-full py-2 pl-9" />
          </label>
        )}
      </div>
      <UserMenu />
    </div>
  </header>
);
