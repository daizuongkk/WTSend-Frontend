import { cn } from "@/lib/utils";
import type { Participant } from "@/types/chat";
import UserAvatar from "./UserAvatar";

interface GroupChatAvatarProps {
  participants: Participant[];
  type: "chat" | "sidebar";
}

const GroupChatAvatar = ({ participants, type }: GroupChatAvatarProps) => {
  const avatars = [];
  const limit = Math.min(participants.length, 3);
  for (let i = 0; i < limit; ++i) {
    const member = participants[i];
    avatars.push(
      <UserAvatar
        key={i}
        type={type}
        name={member.displayName}
        avatarUrl={member.avatarUrl ?? undefined}
      />,
    );
  }
  return (
    <div className="relative flex -space-x-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:ring-2">
      {avatars}

      {participants.length > limit && (
        // <UserAvatar
        //   type={type}
        //   name={`+${participants.length - limit}`}
        //   avatarUrl={undefined}
        // />
        <div
          className={cn(
            "flex items-center justify-center rounded-full bg-gray-400 text-white font-semibold ring-2 ring-background",
            type === "sidebar" && "size-12 text-base",
            type === "chat" && "size-8 text-sm",
          )}
        >
          +{participants.length - limit}
        </div>
      )}
    </div>
  );
};

export default GroupChatAvatar;
