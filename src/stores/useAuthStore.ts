import { refreshAccessToken } from "@/lib/axios";
import { authService } from "@/services/authService";
import type { AuthState } from "@/types/store";
import axios from "axios";
import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useChatStore } from "./useChatStore";

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      user: null,
      loading: false,
      authInitialized: false,
      isLogingout: false,

      clearState: () => {
        set({
          accessToken: null,
          user: null,
          loading: false,
          authInitialized: true,
        });
        localStorage.removeItem("auth-storage");
        sessionStorage.clear();
      },

      /** Only for leaving the account, not for losing the session. */
      forgetConversations: () => {
        useChatStore.getState().reset();
        localStorage.removeItem("chat-storage");
      },

      sendVerifyEmail: async () => {
        try {
          const { message } = await authService.sendVerifyEmail();
          toast.success(message);
        } catch (error) {
          console.error("Lỗi xảy ra khi sendVerifyEmail", error);
        }
      },

      verifyEmail: async (token) => {
        try {
          const { accessToken } = await authService.verifyEmail(token);
          await get().handleLoginSuccess(accessToken);
        } catch (error) {
          console.error("Lỗi xảy ra khi verifyEmail", error);

          throw error;
        }
      },
      register: async (email, password) => {
        try {
          set({ loading: true });
          const res = await authService.register(email, password);
          toast.success(res?.message);
        } catch (error) {
          if (axios.isAxiosError(error)) {
            toast.error(error.response?.data.message);
          }
          console.error(error);
          throw error;
        } finally {
          set({ loading: false });
        }
      },
      login: async (email, password) => {
        try {
          get().clearState();

          get().forgetConversations();
          set({ loading: true });

          const { accessToken } = await authService.login(email, password);
          get().handleLoginSuccess(accessToken);
        } catch (error) {
          console.error(error);
          if (axios.isAxiosError(error)) {
            toast.error(error.response?.data?.message);
          }
        } finally {
          set({ loading: false });
        }
      },

      handleLoginSuccess: async (accessToken: string) => {
        get().setAccessToken(accessToken);

        await get().fetchMe();

        if (get().user?.emailVerified) {
          await useChatStore.getState().fetchConversations();
          toast.success("Welcome back," + get().user?.displayName);
        }
      },

      facebookLogin: async (accessToken) => {
        try {
          set({ loading: true });
          const { accessToken: issued } =
            await authService.facebookLogin(accessToken);
          await get().handleLoginSuccess(issued);
        } catch (error) {
          if (axios.isAxiosError(error)) {
            toast.error(
              error.response?.data?.code === 2013
                ? "Facebook không cung cấp email. Hãy cấp quyền email rồi thử lại."
                : (error.response?.data?.message ??
                    "Đăng nhập Facebook thất bại!"),
            );
          }
          console.error("Lỗi xảy ra khi đăng nhập với Facebook", error);
        } finally {
          set({ loading: false });
        }
      },

      googleLogin: async (credential) => {
        try {
          set({ loading: true });
          const { accessToken } = await authService.googleLogin(credential);

          await get().handleLoginSuccess(accessToken);
        } catch (error) {
          console.error("Lỗi xảy ra khi đăng nhập với google", error);
          if (axios.isAxiosError(error)) {
            toast.error(
              error.response?.data?.code === 2014
                ? "Email này đã có tài khoản. Hãy đăng nhập bằng cách bạn vẫn dùng, rồi liên kết Google trong cài đặt."
                : (error.response?.data?.message ??
                    "Đăng nhập Google thất bại!"),
            );
          }
          throw error;
        } finally {
          set({ loading: false });
        }
      },

      logout: async () => {
        try {
          set({ isLogingout: true });
          await authService.logout();
          get().clearState();
          get().forgetConversations();
        } catch (error) {
          console.error("Lỗi xảy ra khi logout", error);
        } finally {
          set({ isLogingout: false });
        }
      },

      fetchMe: async () => {
        try {
          set({ loading: true });
          const user = await authService.fetchMe();
          set({ user });
        } catch (error) {
          console.error(error);
          set({ user: null, accessToken: null });

          throw error;
        } finally {
          set({ loading: false });
        }
      },

      refresh: async () => {
        try {
          set({ loading: true });

          await refreshAccessToken();
          await get().fetchMe();
        } catch (error) {
          console.error(error);

          throw error;
        } finally {
          set({ loading: false });
        }
      },
      initAuth: async () => {
        try {
          set({ loading: true });
          const { accessToken, user } = get();

          if (!accessToken) {
            await get().refresh();
          } else if (!user) {
            await get().fetchMe();
          }
          await new Promise((r) => setTimeout(r, 1000));
        } catch (error) {
          console.error(error);
          get().clearState();
        } finally {
          set({ loading: false, authInitialized: true });
        }
      },

      setAccessToken: (accessToken) => {
        set({ accessToken });
      },

      setUser: (user) => {
        set({ user });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user }),
    },
  ),
);
