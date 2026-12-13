import { cn } from "@/lib/utils";
import { useThemeStore } from "@/stores/useThemeStore";
import { Smile } from "lucide-react";
import { useCallback, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import Picker from "@emoji-mart/react";

interface EmojiPickerProps {
  onChange: (value: string) => void;
}

const EmojiPicker = ({ onChange }: EmojiPickerProps) => {
  const { isDark } = useThemeStore();
  const [open, setOpen] = useState(false);
  const [emojiData, setEmojiData] = useState<object | null>(null);

  // import() tự cache, gọi nhiều lần không tải lại
  const prefetch = useCallback(() => {
    if (emojiData) return;
    void import("@emoji-mart/data").then((m) => setEmojiData(m.default));
  }, [emojiData]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) prefetch();
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        aria-label="Chèn emoji"
        title="Chèn emoji"
        onPointerEnter={prefetch}
        onFocus={prefetch}
        className="m-0.5 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Smile className="size-5" />
      </PopoverTrigger>

      {emojiData && (
        <PopoverContent
          forceMount
          side="top"
          align="end"
          sideOffset={8}
          className={cn(
            "w-auto border-none bg-transparent p-0 shadow-none",
            "data-[state=open]:animate-none data-[state=closed]:hidden",
          )}
        >
          <Picker
            theme={isDark ? "dark" : "light"}
            data={emojiData}
            onEmojiSelect={(emoji: { native: string }) =>
              onChange(emoji.native)
            }
            emojiSize={24}
          />
        </PopoverContent>
      )}
    </Popover>
  );
};

export default EmojiPicker;
