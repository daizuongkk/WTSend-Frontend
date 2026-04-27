import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Toaster } from "sonner";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";
import HomePage from "./pages/HomePage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import { useAuthStore } from "./stores/useAuthStore";
import { useSocketStore } from "./stores/useSocketStore";
import { useThemeStore } from "./stores/useThemeStore";
import { useChatStore } from "./stores/useChatStore";
function App() {
  const { isDark, setTheme } = useThemeStore();
  const { accessToken, initAuth, authInitialized } = useAuthStore();
  const { fetchMessages } = useChatStore();
  useEffect(() => {
    void initAuth();
  }, [initAuth]);

  useEffect(() => {
    setTheme(isDark);
  }, [isDark]);

  const { connectSocket, disconnectSocket } = useSocketStore();
  useEffect(() => {
    if (accessToken) {
      connectSocket();
      fetchMessages();
    }

    return () => disconnectSocket();
  }, [accessToken, connectSocket, disconnectSocket]);

  if (!authInitialized) return "Loading...";

  return (
    <>
      <Toaster richColors />
      <BrowserRouter>
        <Routes>
          <Route element={<PublicRoute />}>
            {" "}
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/signup" element={<SignUpPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<HomePage />} />
          </Route>
        </Routes>{" "}
      </BrowserRouter>
    </>
  );
}

export default App;
