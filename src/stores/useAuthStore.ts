import { authService } from "@/services/authService";
import type { AuthState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useChatStore } from "./useChatStore";
import axios from "axios";

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      user: null,
      loading: false,
      authInitialized: false,

      clearState: () => {
        set({
          accessToken: null,
          user: null,
          loading: false,
          authInitialized: true,
        });
        useChatStore.getState().reset();
        localStorage.removeItem("auth-storage");
        localStorage.removeItem("chat-storage");
        sessionStorage.clear();
      },

      signUp: async (username, password, email, firstName, lastName) => {
        try {
          set({ loading: true });
          const res = await authService.signUp(
            username,
            password,
            email,
            firstName,
            lastName,
          );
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

      signIn: async (username, password) => {
        try {
          get().clearState();
          set({ loading: true });

          const { accessToken, displayName } = await authService.signIn(
            username,
            password,
          );
          get().setAccessToken(accessToken);
          await get().fetchMe();
          await useChatStore.getState().fetchConversations();
          toast.success("Welcome back, " + displayName);
        } catch (error) {
          console.error(error);
          toast.error("Login failed");
        } finally {
          set({ loading: false });
        }
      },

      signOut: async () => {
        await authService.signOut();
        get().clearState();
      },

      fetchMe: async () => {
        try {
          set({ loading: true });
          const user = await authService.fetchMe();
          set({ user });
        } catch (error) {
          console.error(error);
          set({ user: null, accessToken: null });
        } finally {
          set({ loading: false });
        }
      },

      refresh: async () => {
        try {
          set({ loading: true });
          const { fetchMe } = get();
          const accessToken = await authService.refresh();
          get().setAccessToken(accessToken);

          await fetchMe();
        } catch (error) {
          console.error(error);
          get().clearState();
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
