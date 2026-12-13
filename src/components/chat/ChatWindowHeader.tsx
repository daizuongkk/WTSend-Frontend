import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import type { Conversation } from "@/types/chat";
import { SidebarTrigger } from "../ui/sidebar";
import { Separator } from "../ui/separator";
import UserAvatar from "./UserAvatar";
import StatusBadge from "./StatusBadge";
import GroupChatAvatar from "./GroupChatAvatar";
import { useSocketStore } from "@/stores/useSocketStore";

const ChatWindowHeader = ({ chat }: { chat?: Conversation }) => {
  const { conversations, activeConversationId } = useChatStore();
  const { user } = useAuthStore();

  const { onlineUsers } = useSocketStore();
  chat = chat ?? conversations?.find((c) => c.id === activeConversationId);

  if (!chat) {
    return (
      <header className="md:hidden sticky top-0 z-10 flex h-14 items-center gap-2 border-b px-3">
        <SidebarTrigger className="text-foreground" />
      </header>
    );
  }

  const otherUser =
    chat.type === "DIRECT"
      ? chat.participants.find((p) => p.userId !== user?.id)
      : undefined;

  if (chat.type === "DIRECT" && (!user || !otherUser)) return;

  const isOnline = !!otherUser && onlineUsers.includes(otherUser.userId);
  const title =
    chat.type === "DIRECT" ? otherUser?.displayName : chat.groupInfo?.name;
  const subtitle =
    chat.type === "DIRECT"
      ? isOnline
        ? "Đang hoạt động"
        : "Ngoại tuyến"
      : `${chat.participants.length} thành viên`;

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <SidebarTrigger className="text-muted-foreground" />
      <Separator
        orientation="vertical"
        className="mr-1 data-[orientation=vertical]:h-5"
      />
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative shrink-0">
          {chat.type === "DIRECT" ? (
            <>
              <UserAvatar
                type="chat"
                name={otherUser?.displayName ?? ""}
                avatarUrl={otherUser?.avatarUrl || undefined}
                className="size-10"
              />
              <StatusBadge status={isOnline ? "online" : "offline"} />
            </>
          ) : (
            <GroupChatAvatar
              participants={chat.participants}
              type="chat"
              groupInfo={chat.groupInfo}
            />
          )}
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-semibold leading-tight text-foreground">
            {title}
          </h2>
          <p
            className={
              isOnline
                ? "text-xs text-green-700 dark:text-green-400"
                : "text-xs text-muted-foreground"
            }
          >
            {subtitle}
          </p>
        </div>
      </div>
    </header>
  );
};

export default ChatWindowHeader;
