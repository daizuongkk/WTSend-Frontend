import api from "@/lib/axios";
import type { InitUploadResponse, InitUploadRequest } from "../types/media";

export const mediaService = {
  initUpload: async (
    params: InitUploadRequest,
  ): Promise<InitUploadResponse> => {
    const res = await api.post("/media/init", params);
    return res.data;
  },
};
