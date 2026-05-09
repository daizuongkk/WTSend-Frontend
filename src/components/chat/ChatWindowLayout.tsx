import { useChatStore } from "@/stores/useChatStore";
import { useEffect } from "react";
import { SidebarInset } from "../ui/sidebar";
import ChatWelcomeScreen from "./ChatWelcomeScreen";
import ChatWindowBody from "./ChatWindowBody";
import ChatWindowHeader from "./ChatWindowHeader";
import MessageInput from "./MessageInput";
import ChatWindowSkeleton from "./ChatWindowSkeletion";

const ChatWindowLayout = () => {
  const {
    activeConversationId,
    conversations,
    initialLoading: loading,
    markAsSeen,
  } = useChatStore();

  const selectedConvo =
    conversations?.find((c) => c.id === activeConversationId) ?? null;
  useEffect(() => {
    if (!selectedConvo) return;

    const markSeen = async () => {
      try {
        await markAsSeen();
      } catch (error) {
        console.error(error);
      }
    };

    markSeen();
  }, [markAsSeen, selectedConvo]);

  if (!selectedConvo) return <ChatWelcomeScreen />;
  if (loading) return <ChatWindowSkeleton selectedConvo={selectedConvo} />;
  return (
    <SidebarInset className="flex flex-col h-full flex-1 overflow-hidden rounded-sm shadow-md">
      <ChatWindowHeader chat={selectedConvo} />
      <div className="flex-1 overflow-y-auto bg-primary-foreground">
        <ChatWindowBody />
      </div>

      <MessageInput selectedConvo={selectedConvo} />
    </SidebarInset>
  );
};

export default ChatWindowLayout;
