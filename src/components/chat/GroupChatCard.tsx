import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import type { Conversation } from "@/types/chat";
import ChatCard from "./ChatCard";
import GroupChatAvatar from "./GroupChatAvatar";
import UnreadCountBadge from "./UnreadCountBadge";

const GroupChatCard = ({ convo }: { convo: Conversation }) => {
  const { user } = useAuthStore();

  const {
    activeConversationId,
    setActiveConversation,
    messages,
    fetchMessages,
  } = useChatStore();

  if (!user) return null;

  const unreadCounts =
    convo.participants.find((p) => p.userId === user.id)?.unreadCounts ?? 0;
  const name = convo.groupInfo?.name ?? "";
  const lastMessage = convo.lastMessage;
  const handleSelectConversation = async (id: number) => {
    setActiveConversation(id);
    if (!messages[id]) {
      await fetchMessages();
    }
  };
  return (
    <ChatCard
      convoId={convo.id}
      name={name}
      timestamp={
        convo.lastMessageAt ? new Date(convo.lastMessageAt) : undefined
      }
      isActive={activeConversationId === convo.id}
      onSelect={handleSelectConversation}
      unreadCounts={unreadCounts}
      leftSection={
        <>
          <GroupChatAvatar
            participants={convo.participants}
            type="sidebar"
            groupInfo={convo.groupInfo}
          />
          {unreadCounts > 0 && <UnreadCountBadge unreadCounts={unreadCounts} />}
        </>
      }
      subtitle={
        <p
          className={cn(
            "text-sm truncate",
            unreadCounts > 0
              ? "font-medium text-foreground"
              : "text-muted-foreground",
          )}
        >
          {lastMessage
            ? `${lastMessage.sender.id === user.id ? "Bạn" : lastMessage.sender.displayName}: ${lastMessage.content}`
            : "Chưa có tin nhắn"}
        </p>
      }
    />
  );
};

export default GroupChatCard;
