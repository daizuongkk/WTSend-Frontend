import { useAuthStore } from "@/stores/useAuthStore";
import { Navigate, Outlet } from "react-router";

const PublicRoute = () => {
  const { accessToken, authInitialized, user } = useAuthStore();

  if (!authInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (accessToken && user?.emailVerified) {
    return <Navigate to="/" replace />;
  }

  if (accessToken && user && !user.emailVerified) {
    return <Navigate to="/email-verify" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
