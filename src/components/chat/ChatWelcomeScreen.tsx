import { MessageCircle } from "lucide-react";
import { SidebarInset } from "../ui/sidebar";
import ChatWindowHeader from "./ChatWindowHeader";

const ChatWelcomeScreen = () => {
  return (
    <SidebarInset className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-card md:rounded-xl md:border md:shadow-sm">
      <ChatWindowHeader />
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="max-w-sm text-center">
          <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-gradient-chat shadow-glow">
            <MessageCircle className="size-9 text-white" />
          </div>
          <h2 className="mb-2 text-2xl font-bold tracking-tight text-foreground">
            Chào mừng đến với WTSend
          </h2>
          <p className="text-muted-foreground">
            Chọn một cuộc hội thoại ở bên trái, hoặc bấm “Gửi tin nhắn mới” để
            bắt đầu.
          </p>
        </div>
      </div>
    </SidebarInset>
  );
};

export default ChatWelcomeScreen;
