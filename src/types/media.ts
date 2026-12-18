export interface InitUploadRequest {
  fileName: string;
  contentType: string;
  size: number;
}

export interface InitUploadResponse {
  mediaId: string;
  uploadUrl: string;
  method: string;
  headers: Record<string, string>;
  expiresAt: string;
}
