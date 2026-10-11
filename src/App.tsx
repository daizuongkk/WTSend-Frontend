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

  // One boolean, not the token itself, and that is the whole point. With
  // accessToken in the dependency list, every rotation -- one every few
  // minutes, since the access token lives five -- ran the cleanup and tore the
  // socket down, and each teardown announces the user offline to all their
  // friends. `user` was also read here without being in the list, so a first
  // login on a device (token set first, user set after an awaited fetch) ran
  // the effect while user was still null, skipped the body, and never re-ran:
  // no socket at all until something else changed the token.
  const canConnect = !!accessToken && !!user?.emailVerified;

  useEffect(() => {
    if (canConnect) connectSocket();

    return () => disconnectSocket();
    // fetchMessages() used to be called here too. It takes no argument, so it
    // falls back to activeConversationId, which is not persisted -- on a reload
    // it returned immediately every time.
  }, [canConnect, connectSocket, disconnectSocket]);

  // A backgrounded tab can miss realtime frames without the socket ever
  // reporting a disconnect -- a sleeping laptop, a throttled mobile tab. Coming
  // back into view is the other moment worth re-reading from the server.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (!useAuthStore.getState().accessToken) return;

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
