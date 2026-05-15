import api from "@/lib/axios";

export const authService = {
  register: async (
    username: string,
    password: string,
    email: string,
    firstName: string,
    lastName: string,
  ) => {
    const res = await api.post(
      "auth/register",
      {
        username,
        password,
        email,
        firstName,
        lastName,
      },
      {
        withCredentials: true,
      },
    );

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

  googleLogin: async (credential: string) => {
    const res = await api.post("/auth/google", { credential });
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
