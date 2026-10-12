import { useChatStore } from "@/stores/useChatStore";
import { useEffect } from "react";
import { SidebarInset } from "../ui/sidebar";
import ChatWelcomeScreen from "./ChatWelcomeScreen";
import ChatWindowBody from "./ChatWindowBody";
import ChatWindowHeader from "./ChatWindowHeader";
import ChatWindowSkeleton from "./ChatWindowSkeletion";
import MessageInput from "./MessageInput";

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
    <>
      <SidebarInset className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-card md:rounded-xl md:border md:shadow-sm">
        <ChatWindowHeader chat={selectedConvo} />
        <div className="min-h-0 flex-1">
          <ChatWindowBody />
        </div>

        <MessageInput selectedConvo={selectedConvo} />
      </SidebarInset>
    </>
  );
};

export default ChatWindowLayout;
