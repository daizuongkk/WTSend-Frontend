import { cn } from "@/lib/utils";
import type { Participant } from "@/types/chat";
import UserAvatar from "./UserAvatar";
import { useAuthStore } from "@/stores/useAuthStore";

interface GroupChatAvatarProps {
  participants: Participant[];
  type: "chat" | "sidebar";
}

// Hai ảnh chồng chéo trong đúng khung của một avatar đơn, để danh sách nhóm và
// danh sách bạn bè thẳng hàng. Ô thứ hai thành "+N" khi nhóm có hơn hai người khác.
const GroupChatAvatar = ({ participants, type }: GroupChatAvatarProps) => {
  const { user } = useAuthStore();
  const others = participants.filter((p) => p.userId !== user?.id);
  const [first, second] = others;
  const extra = others.length - 1;

  const box = type === "sidebar" ? "size-12" : "size-8";
  const item = type === "sidebar" ? "size-8 text-xs" : "size-5 text-[10px]";

  if (!first) return <div className={box} />;

  return (
    <div className={cn("relative shrink-0", box)}>
      <UserAvatar
        type="chat"
        name={first.displayName}
        avatarUrl={first.avatarUrl ?? undefined}
        className={cn("absolute left-0 top-0", item)}
      />
      {extra > 1 ? (
        <div
          className={cn(
            "absolute bottom-0 right-0 flex items-center justify-center rounded-full bg-muted font-semibold text-muted-foreground ring-2 ring-background",
            item,
          )}
        >
          +{extra}
        </div>
      ) : (
        second && (
          <UserAvatar
            type="chat"
            name={second.displayName}
            avatarUrl={second.avatarUrl ?? undefined}
            className={cn("absolute bottom-0 right-0 ring-2 ring-background", item)}
          />
        )
      )}
    </div>
  );
};

export default GroupChatAvatar;
