import { useAuthStore } from "@/stores/useAuthStore";
import { Navigate, Outlet } from "react-router";

const VerifyEmailRoute = () => {
  const { authInitialized, user } = useAuthStore();

  if (!authInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }
  if (user?.emailVerified) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default VerifyEmailRoute;
