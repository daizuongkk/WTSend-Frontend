import { cn } from "@/lib/utils";
import { useThemeStore } from "@/stores/useThemeStore";
import { Smile } from "lucide-react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import Picker from "@emoji-mart/react";

// 424 KB JSON: tách chunk riêng, chỉ tải khi mở bảng lần đầu.
const loadEmojiData = async () => (await import("@emoji-mart/data")).default;

interface EmojiPickerProps {
  onChange: (value: string) => void;
}

const EmojiPicker = ({ onChange }: EmojiPickerProps) => {
  const { isDark } = useThemeStore();
  const [open, setOpen] = useState(false);
  // Radix unmount nội dung khi đóng, và @emoji-mart/react dựng lại toàn bộ
  // ~1.800 emoji mỗi lần mount -- đó là chỗ giật khi mở. Sau lần mở đầu tiên
  // giữ picker sống (forceMount) và chỉ ẩn/hiện.
  const [everOpened, setEverOpened] = useState(false);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) setEverOpened(true);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        aria-label="Chèn emoji"
        title="Chèn emoji"
        className="m-0.5 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Smile className="size-5" />
      </PopoverTrigger>
      {everOpened && (
        <PopoverContent
          forceMount
          side="top"
          align="end"
          sideOffset={8}
          className={cn(
            "w-auto border-none bg-transparent p-0 shadow-none",
            // Không chạy animation zoom cùng lúc với việc dựng picker.
            "data-[state=open]:animate-none data-[state=closed]:hidden",
          )}
        >
          <Picker
            theme={isDark ? "dark" : "light"}
            data={loadEmojiData}
            onEmojiSelect={(emoji: { native: string }) => onChange(emoji.native)}
            emojiSize={24}
          />
        </PopoverContent>
      )}
    </Popover>
  );
};

export default EmojiPicker;
