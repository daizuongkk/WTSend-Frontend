import type { Friend } from "@/types/user";
import UserAvatar from "../chat/UserAvatar";
import { X } from "lucide-react";

interface SelectFriendListProps {
  invitedFriends: Friend[];
  onRemove: (friend: Friend) => void;
}

const SelectedFriendList = ({
  invitedFriends,
  onRemove,
}: SelectFriendListProps) => {
  if (invitedFriends.length === 0) return;

  return (
    <div className="flex flex-wrap gap-2 pt-2 ">
      {invitedFriends.map((friend) => (
        <div
          key={friend.id}
          className="flex items-center gap-1.5 rounded-full bg-secondary py-1 pl-1 pr-1.5 text-sm text-secondary-foreground"
        >
          <UserAvatar
            type="chat"
            name={friend.displayName}
            avatarUrl={friend.avatarUrl}
            className="size-6 text-[10px]"
          />
          <span className="max-w-32 truncate">{friend.displayName}</span>
          <button
            type="button"
            aria-label={`Bỏ ${friend.displayName}`}
            onClick={() => onRemove(friend)}
            className="flex size-5 items-center justify-center rounded-full hover:bg-destructive hover:text-destructive-foreground"
          >
            <X className="size-3" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default SelectedFriendList;
