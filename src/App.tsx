import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Toaster } from "sonner";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";

import HomePage from "./pages/HomePage";
import LoadingScreen from "./pages/LoadingScreen";
import AuthPage from "./pages/AuthPage";

import { useAuthStore } from "./stores/useAuthStore";
import { useChatStore } from "./stores/useChatStore";
import { useSocketStore } from "./stores/useSocketStore";
import { useThemeStore } from "./stores/useThemeStore";
import VerifyEmailRoute from "./components/auth/VerifyEmailRoute";

function App() {
  const [showSplash, setShowSplash] = useState(true);

  const { isDark, setTheme } = useThemeStore();
  const { accessToken, initAuth, authInitialized, user } = useAuthStore();
  const { fetchMessages } = useChatStore();
  const { connectSocket, disconnectSocket } = useSocketStore();

  useEffect(() => {
    void initAuth();

    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [initAuth]);

  useEffect(() => {
    setTheme(isDark);
  }, [isDark, setTheme]);

  useEffect(() => {
    if (accessToken && user?.emailVerified) {
      connectSocket();
      fetchMessages();
    }

    return () => disconnectSocket();
  }, [accessToken, connectSocket, disconnectSocket, fetchMessages]);

  // A backgrounded tab can miss realtime frames without the socket ever
  // reporting a disconnect -- a sleeping laptop, a throttled mobile tab. Coming
  // back into view is the other moment worth re-reading from the server.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (!useAuthStore.getState().accessToken) return;

      void useChatStore.getState().fetchConversations();
      void useChatStore.getState().refreshActiveConversation();
    };

    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  if (showSplash || !authInitialized) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Toaster richColors position="top-right" />


      <BrowserRouter>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<AuthPage tab="login" />} />
            <Route path="/register" element={<AuthPage tab="register" />} />
            <Route
              path="/forgot-password"
              element={<AuthPage tab="forgot-password" />}
            />
            {/* Reached from the emailed link, so it has to be public. */}
            <Route
              path="/reset-password"
              element={<AuthPage tab="reset-password" />}
            />
          </Route>

          <Route element={<VerifyEmailRoute />}>
            <Route
              path="/email-verify"
              element={<AuthPage tab="email-verify" />}
            />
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
