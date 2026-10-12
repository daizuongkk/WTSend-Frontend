import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import type { Conversation } from "@/types/chat";
import ChatCard from "./ChatCard";
import StatusBadge from "./StatusBadge";
import UnreadCountBadge from "./UnreadCountBadge";
import UserAvatar from "./UserAvatar";
import { useSocketStore } from "@/stores/useSocketStore";

const DirectMessageCard = ({ convo }: { convo: Conversation }) => {
  const { user } = useAuthStore();
  const { onlineUsers } = useSocketStore();
  const {
    activeConversationId,
    setActiveConversation,
    messages,
    fetchMessages,
  } = useChatStore();

  if (!user) return null;

  const otherUser = convo.participants.find((p) => p.userId !== user.id);

  if (!otherUser) return null;

  const unreadCounts =
    convo.participants.find((p) => p.userId === user.id)?.unreadCounts ?? 0;
  const lastMessage = convo.lastMessage?.content ?? "";

  const handleSelectConversation = async (id: number) => {
    setActiveConversation(id);
    if (!messages[id]) {
      await fetchMessages();
    }
  };
  return (
    <ChatCard
      convoId={convo.id}
      name={otherUser.displayName ?? ""}
      timestamp={
        convo.lastMessageAt ? new Date(convo.lastMessageAt) : undefined
      }
      isActive={activeConversationId === convo.id}
      onSelect={handleSelectConversation}
      unreadCounts={unreadCounts}
      leftSection={
        <>
          <UserAvatar
            type="sidebar"
            name={otherUser.displayName ?? ""}
            avatarUrl={otherUser.avatarUrl ?? undefined}
          />
          <StatusBadge
            status={
              onlineUsers.includes(otherUser?.userId ?? "")
                ? "online"
                : "offline"
            }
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
          {!convo.lastMessage
            ? "Chưa có tin nhắn"
            : convo.lastMessage.sender.id === user.id
              ? `Bạn: ${lastMessage}`
              : lastMessage}
        </p>
      }
    />
  );
};

export default DirectMessageCard;
