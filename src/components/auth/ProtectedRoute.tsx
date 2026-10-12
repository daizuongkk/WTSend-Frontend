import { useAuthStore } from "@/stores/useAuthStore";
import { Navigate, Outlet, useLocation } from "react-router";

const ProtectedRoute = () => {
  const { accessToken, authInitialized, user } = useAuthStore();
  const location = useLocation();

  if (!authInitialized) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        <p>Đang tải...</p>
      </div>
    );
  }

  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user && !user.emailVerified) {
    return <Navigate to="/email-verify" replace />;
  }
  return <Outlet />;
};

export default ProtectedRoute;
