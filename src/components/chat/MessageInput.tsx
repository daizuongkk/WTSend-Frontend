import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import type { Conversation } from "@/types/chat";
import { ImagePlus, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import EmojiPicker from "./EmojiPicker";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

const MessageInput = ({ selectedConvo }: { selectedConvo: Conversation }) => {
  const { user } = useAuthStore();
  const { sendDirectMessage, sendGroupMessage } = useChatStore();
  const [value, setValue] = useState("");
  if (!user) return;

  const sendMessage = async () => {
    if (!value.trim()) return;
    const currentValue = value;
    setValue("");

    try {
      if (selectedConvo.type === "DIRECT") {
        const participants = selectedConvo.participants;
        const otherUser = participants.find((p) => p.userId !== user.id);

        if (!otherUser) return;
        await sendDirectMessage(otherUser.userId, currentValue);
      } else {
        await sendGroupMessage(selectedConvo.id, currentValue);
      }
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra khi gửi tin nhắn");
    } finally {
      setValue("");
    }
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // isComposing: bộ gõ tiếng Việt (IME) đang ghép chữ thì Enter là để chốt
    // chữ, không phải để gửi. Shift+Enter xuống dòng.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendMessage();
    }
  };
  return (
    <div className="flex items-end gap-2 border-t bg-card px-3 py-3">
      {/* Media messages are not built yet. Disabled with a tooltip rather than
          left clickable, so nobody presses it and concludes sending is broken.
          The backend already stores Message.imgUrl and accepts a message with
          an image and no text. */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <Button
                variant="ghost"
                size="icon"
                disabled
                aria-label="Gửi ảnh (sắp có)"
                className="text-muted-foreground"
              >
                <ImagePlus className="size-5" />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>Sắp có</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <div className="flex min-w-0 flex-1 items-end rounded-2xl border border-input bg-background transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
        <textarea
          rows={1}
          onKeyDown={handleKeyDown}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Soạn tin nhắn..."
          aria-label="Nội dung tin nhắn"
          // field-sizing-content: cao dần theo nội dung, tối đa ~6 dòng.
          className="field-sizing-content max-h-36 min-h-9 flex-1 resize-none bg-transparent px-4 py-2 text-[15px] leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <EmojiPicker onChange={(emoji) => setValue((v) => v + emoji)} />
      </div>
      <Button
        onClick={sendMessage}
        size="icon"
        aria-label="Gửi"
        className="shrink-0 rounded-full bg-gradient-chat text-white transition-opacity hover:opacity-90"
        disabled={!value.trim()}
      >
        <Send className="size-4" />
      </Button>
    </div>
  );
};

export default MessageInput;
