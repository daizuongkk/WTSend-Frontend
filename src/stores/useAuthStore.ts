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
      /**
       * Drops the session. It does NOT drop the cached conversation list.
       *
       * This runs on any refresh failure, and it used to wipe chat-storage with
       * it -- which is the only copy the sidebar has, because nothing on a
       * reload path refetches the list. So one transient failure emptied the
       * sidebar for the rest of the session. Forgetting the conversations is
       * what logout and login are for: a dead session is not the same event as
       * a different person sitting down at the machine.
       */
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
          // Rethrown so the page can show its error state. Swallowed, an
          // expired or already-used link resolved like a success and the user
          // was told their email was verified when it was not.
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
          // A different person may be signing in; they must not see the last
          // one's conversations while their own load.
          get().forgetConversations();
          set({ loading: true });

          const { accessToken } = await authService.login(email, password);
          get().handleLoginSuccess(accessToken);
        } catch (error) {
          console.error(error);
          if (axios.isAxiosError(error)) {
            toast.error(error.response?.data?.message);
            // if (error.response?.data.error === "EMAIL_NOT_VERIFIED")
            //   globalThis.location.href = "/email-verify";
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
            // 2013 is FACEBOOK_EMAIL_REQUIRED: Facebook returned a profile with
            // no address, which this app cannot create an account from.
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
            // 2014 is PROVIDER_LINK_NOT_ALLOWED: the address already has an
            // account this provider cannot be linked onto automatically.
            toast.error(
              error.response?.data?.code === 2014
                ? "Email này đã có tài khoản. Hãy đăng nhập bằng cách bạn vẫn dùng, rồi liên kết Google trong cài đặt."
                : (error.response?.data?.message ??
                    "Đăng nhập Google thất bại!"),
            );
          }
          // Rethrown so the button can stop showing itself as busy. It had no
          // way to know the exchange had failed, and stayed disabled.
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
          // Rethrown. Swallowing it meant refresh() resolved successfully
          // having just blanked the token it had only moments ago obtained --
          // a logout with no error anywhere, and a different bug wearing the
          // same symptom.
          throw error;
        } finally {
          set({ loading: false });
        }
      },

      refresh: async () => {
        try {
          set({ loading: true });
          // Through the shared single-flight call, which already stores the
          // token. Calling the service directly is what let this race the
          // interceptor and the socket store with the same cookie.
          await refreshAccessToken();
          await get().fetchMe();
        } catch (error) {
          console.error(error);
          // Rethrown. useSocketStore awaits this and has a give-up branch for a
          // session that is really gone, and while this swallowed the failure
          // that branch was dead code: a dead refresh cookie produced an
          // endless reconnect loop instead of a sign-out. initAuth catches it
          // and clears state, which is the right answer for a cookie that no
          // longer works.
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
