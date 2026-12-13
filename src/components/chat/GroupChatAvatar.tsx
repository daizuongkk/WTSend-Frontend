import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import type { GroupInfo, Participant } from "@/types/chat";
import { AvatarGroup, AvatarGroupCount } from "../ui/avatar";
import UserAvatar from "./UserAvatar";

interface GroupChatAvatarProps {
  participants: Participant[];
  type: "chat" | "sidebar";
  groupInfo: GroupInfo;
}

const GroupChatAvatar = ({
  participants,
  type,
  groupInfo,
}: GroupChatAvatarProps) => {
  const { user } = useAuthStore();
  const others = participants.filter((p) => p.userId !== user?.id);
  const [first, second, third] = others;
  const extra = others.length - 1;

  const box = type === "sidebar" ? "size-12" : "size-8";
  const item = type === "sidebar" ? "size-8 text-xs" : "size-5 text-[10px]";

  if (!first) return <div className={box} />;

  if (!groupInfo.avatarUrl) {
    return (
      <div>
        <AvatarGroup className="">
          <UserAvatar
            type="chat"
            name={first.displayName}
            avatarUrl={first.avatarUrl ?? undefined}
            // className={cn("absolute left-0 top-0", item)}
          />
          {second && (
            <UserAvatar
              type="chat"
              name={first.displayName}
              avatarUrl={second.avatarUrl ?? undefined}
              // className={cn("absolute left-0 top-0", item)}
            />
          )}
          {third && (
            <UserAvatar
              type="chat"
              name={third.displayName}
              avatarUrl={third.avatarUrl ?? undefined}
              // className={cn("absolute left-0 top-0", item)}
            />
          )}
          {extra > 1 && <AvatarGroupCount>{+extra}</AvatarGroupCount>}
        </AvatarGroup>{" "}
      </div>
      // <div className={cn("relative shrink-0", box)}>
      //   <UserAvatar
      //     type="chat"
      //     name={first.displayName}
      //     avatarUrl={first.avatarUrl ?? undefined}
      //     className={cn("absolute left-0 top-0", item)}
      //   />
      //   {extra > 1 ? (
      //     <div
      //       className={cn(
      //         "absolute bottom-0 right-0 flex items-center justify-center rounded-full bg-muted font-semibold text-muted-foreground ring-2 ring-background",
      //         item,
      //       )}
      //     >
      //       +{extra}
      //     </div>
      //   ) : (
      //     second && (
      //       <UserAvatar
      //         type="chat"
      //         name={second.displayName}
      //         avatarUrl={second.avatarUrl ?? undefined}
      //         className={cn(
      //           "absolute bottom-0 right-0 ring-2 ring-background",
      //           item,
      //         )}
      //       />
      //     )
      //   )}
      // </div>
    );
  }
  return (
    <UserAvatar
      type="chat"
      name={groupInfo.name}
      avatarUrl={groupInfo.avatarUrl ?? undefined}
      // className={cn("absolute left-0 top-0", item)}
    />
  );
};

export default GroupChatAvatar;
