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

  updateProfile: async (
    username: string,
    displayName: string,
    email: string,
    phone: string,
    birthday: string,
    bio: string,
  ) => {
    const res = await api.put("users", {
      username,
      displayName,
      email,
      phone,
      birthday,
      bio,
    });
    return res.data;
  },
};
