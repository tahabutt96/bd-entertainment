import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { Splash } from "../components/Splash";

export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { account, user, loading, isAdmin } = useAuth();
  if (loading) return <Splash />;
  if (!account) return <Navigate to="/signin" replace />;
  if (!account.verified) return <Navigate to="/verify" replace />;
  if (!user) return <Navigate to="/welcome" replace />;
  if (user.status !== "approved") return <Navigate to="/pending" replace />;
  if (admin && !isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}
