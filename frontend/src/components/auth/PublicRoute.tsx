import { useAuthStore } from "@/stores/useAuthStore";
import { Navigate, Outlet } from "react-router";

const PublicRoute = () => {
  const { accessToken, loading } = useAuthStore();

  if (loading) return "Loading...	";

  if (accessToken) return <Navigate to="/" replace />;

  return <Outlet />;
};

export default PublicRoute;
