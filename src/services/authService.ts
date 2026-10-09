import api from "@/lib/axios";

export const authService = {
  register: async (email: string, password: string) => {
    const res = await api.post(
      "auth/register",
      {
        email,
        password,
      },
      {
        withCredentials: true,
      },
    );

    return res.data;
  },

  sendVerifyEmail: async () => {
    const res = await api.post("/send-verify-email", {
      withCredentials: true,
    });
    return res.data;
  },

  verifyEmail: async (token: string) => {
    const res = await api.post(`/verify-email?token=${token}`, {
      withCredentials: true,
    });
    return res.data;
  },

  login: async (email: string, password: string) => {
    const res = await api.post(
      "/auth/login",
      { email, password },
      { withCredentials: true },
    );
    return res.data;
  },

  // An OAuth2 authorization code, not an ID token: ContinueWithGoogle uses
  // flow: "auth-code". The API field was called credential, which is the name
  // Google Identity Services gives the ID token in its other flow.
  googleLogin: async (code: string) => {
    const res = await api.post("/auth/google", { code });
    return res.data;
  },

  forgotPassword: async (email: string) => {
    const res = await api.post("/auth/forgot-password", { email });
    return res.data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const res = await api.post("/auth/reset-password", { token, newPassword });
    return res.data;
  },

  facebookLogin: async (accessToken: string) => {
    const res = await api.post("/auth/facebook", { accessToken });
    return res.data;
  },

  logout: async () => {
    const res = await api.post("/auth/logout", {}, { withCredentials: true });
    return res.data;
  },

  fetchMe: async () => {
    const res = await api.get("/users/me", { withCredentials: true });
    return res.data;
  },

  refresh: async () => {
    const res = await api.post("/auth/refresh", {}, { withCredentials: true });
    return res.data.accessToken;
  },
};
