import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Toaster } from "sonner";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";

import HomePage from "./pages/HomePage";
import LoadingScreen from "./pages/LoadingScreen";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";

import { Loader2 } from "lucide-react";
import { useAuthStore } from "./stores/useAuthStore";
import { useChatStore } from "./stores/useChatStore";
import { useSocketStore } from "./stores/useSocketStore";
import { useThemeStore } from "./stores/useThemeStore";

function App() {
  const [showSplash, setShowSplash] = useState(true);

  const { isDark, setTheme } = useThemeStore();
  const { accessToken, initAuth, authInitialized } = useAuthStore();
  const { fetchMessages } = useChatStore();
  const { connectSocket, disconnectSocket } = useSocketStore();

  useEffect(() => {
    void initAuth();

    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1000); // 1s

    return () => clearTimeout(timer);
  }, [initAuth]);

  useEffect(() => {
    setTheme(isDark);
  }, [isDark, setTheme]);

  useEffect(() => {
    if (accessToken) {
      connectSocket();
      fetchMessages();
    }

    return () => disconnectSocket();
  }, [accessToken, connectSocket, disconnectSocket, fetchMessages]);

  if (showSplash || !authInitialized) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Toaster richColors />

      <BrowserRouter>
        {!authInitialized && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/50 backdrop-blur-[1px]">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="animate-spin size-6 text-primary" />
              <span className="text-xs font-medium">Đang đăng nhập...</span>
            </div>
          </div>
        )}
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/signup" element={<SignUpPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<HomePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
