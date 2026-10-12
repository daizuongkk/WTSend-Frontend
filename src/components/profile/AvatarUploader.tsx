import { useAvatarStore } from "@/stores/useAvatarStore";
import { Camera } from "lucide-react";
import React, { useRef } from "react";
import { Button } from "../ui/button";

const AvatarUploader = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setPreviewUrl, setAvatarFile } = useAvatarStore();
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;
    const objectUrl = URL.createObjectURL(file);

    setPreviewUrl(objectUrl);
    setAvatarFile(file);
  };

  return (
    <>
      <Button
        size="icon"
        variant="secondary"
        onClick={handleClick}
        aria-label="Đổi ảnh đại diện"
        title="Đổi ảnh đại diện"
        className="absolute -right-1 -bottom-1 size-9 rounded-full border-2 border-background shadow-md hover:bg-accent"
      >
        <Camera className="size-4" />
      </Button>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        ref={fileInputRef}
        onChange={handleUpload}
      />
    </>
  );
};

export default AvatarUploader;
