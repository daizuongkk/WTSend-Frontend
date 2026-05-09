import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Toaster } from "sonner";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";

import HomePage from "./pages/HomePage";
import LoadingScreen from "./pages/LoadingScreen";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";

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

  // Hiện splash screen khi app mới mở
  if (showSplash || !authInitialized) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Toaster richColors />

      <BrowserRouter>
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
