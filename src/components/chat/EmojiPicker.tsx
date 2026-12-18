import { cn } from "@/lib/utils";
import { useThemeStore } from "@/stores/useThemeStore";
import { Smile } from "lucide-react";
import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Spinner } from "../ui/spinner";

const Picker = lazy(() => import("@emoji-mart/react"));

interface EmojiPickerProps {
  onChange: (value: string) => void;
}

const EmojiPicker = ({ onChange }: EmojiPickerProps) => {
  const { isDark } = useThemeStore();
  const [open, setOpen] = useState(false);
  const [emojiData, setEmojiData] = useState<object | null>(null);
  const loadingRef = useRef(false);

  const prefetch = useCallback(() => {
    if (emojiData || loadingRef.current) return;
    loadingRef.current = true;

    void Promise.all([import("@emoji-mart/data"), import("@emoji-mart/react")])
      .then(([dataMod]) => {
        setEmojiData(dataMod.default);
      })
      .finally(() => {
        loadingRef.current = false;
      });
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

      {open && emojiData && (
        <PopoverContent
          side="top"
          align="end"
          sideOffset={8}
          className={cn(
            "w-auto border-none bg-transparent p-0 shadow-none",
            "data-[state=open]:animate-none",
          )}
        >
          <Suspense
            fallback={
              <div className="h-[360px] w-[320px] rounded-lg bg-popover p-3 text-xs text-muted-foreground">
                <Spinner className="" />
              </div>
            }
          >
            <Picker
              theme={isDark ? "dark" : "light"}
              data={emojiData}
              set="native"
              perLine={10}
              emojiSize={22}
              emojiButtonSize={32}
              maxFrequentRows={1}
              previewPosition="none"
              skinTonePosition="search"
              onEmojiSelect={(emoji: { native: string }) =>
                onChange(emoji.native)
              }
            />
          </Suspense>
        </PopoverContent>
      )}
    </Popover>
  );
};

export default EmojiPicker;
