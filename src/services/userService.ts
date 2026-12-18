import api from "@/lib/axios";

export const userService = {
  uploadAvatar: async (formData: FormData) => {
    const res = await api.post("users/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (res.status >= 400) {
      throw new Error(res.data.message);
    }
    return res.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const res = await api.put("users/password", {
      currentPassword,
      newPassword,
    });
    return res.data;
  },

  setOnlineVisibility: async (visible: boolean) => {
    const formData = new FormData();
    formData.append("showOnlineStatus", String(visible));
    const res = await api.put("users", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  updateProfile: async (formData: FormData) => {
    const res = await api.put("users", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },
};
