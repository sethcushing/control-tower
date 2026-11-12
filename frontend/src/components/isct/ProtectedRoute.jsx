import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export const FullLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-v-ink" data-testid="page-loader">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-v-line border-t-v-orange" aria-label="Loading" />
  </div>
);

export const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();
  const location = useLocation();
  if (user === null) return <FullLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.must_change_password && location.pathname !== "/change-password") return <Navigate to="/change-password" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/portal" replace />;
  return children;
};
