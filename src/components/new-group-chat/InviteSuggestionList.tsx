import type { Friend } from "@/types/user";
import UserAvatar from "../chat/UserAvatar";

interface InviteSuggestionListProps {
  filteredFriends: Friend[];
  onSelect: (friend: Friend) => void;
}

const InviteSuggestionList = ({
  filteredFriends,
  onSelect,
}: InviteSuggestionListProps) => {
  if (filteredFriends.length === 0) return;

  return (
    <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border p-1 beautiful-scrollbar">
      {filteredFriends.map((friend) => (
        <button
          type="button"
          key={friend.id}
          className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => onSelect(friend)}
        >
          <UserAvatar
            type="chat"
            name={friend.displayName}
            avatarUrl={friend.avatarUrl}
          />
          <span className="truncate text-sm font-medium">
            {friend.displayName}
          </span>
        </button>
      ))}
    </div>
  );
};

export default InviteSuggestionList;
