import { useAuthStore } from "@/stores/useAuthStore";
import { Navigate, Outlet } from "react-router";

const PublicRoute = () => {
  const { accessToken, authInitialized } = useAuthStore();

  if (!authInitialized) return "Loading...	";

  if (accessToken) return <Navigate to="/" replace />;

  return <Outlet />;
};

export default PublicRoute;
