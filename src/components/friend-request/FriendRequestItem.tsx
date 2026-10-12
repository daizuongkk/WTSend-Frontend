import type { FriendRequest } from "@/types/user";
import type { ReactNode } from "react";
import UserAvatar from "../chat/UserAvatar";

interface RequestItemProps {
  requestInfo: FriendRequest;
  actions: ReactNode;
  type: "sent" | "received";
}

const FriendRequestItem = ({
  requestInfo,
  actions,
  type,
}: RequestItemProps) => {
  if (!requestInfo) return;

  const info = type === "sent" ? requestInfo.to : requestInfo.from;

  if (!info) return;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3">
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar
          type="chat"
          name={info.displayName}
          avatarUrl={info.avatarUrl}
          className="size-10"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{info.displayName}</p>
          <p className="truncate text-xs text-muted-foreground">
            @{info.username}
          </p>
        </div>
      </div>
      <div className="shrink-0">{actions}</div>
    </div>
  );
};

export default FriendRequestItem;
