import type { User } from "@/types/user";
import UserAvatar from "../chat/UserAvatar";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";
import { useSocketStore } from "@/stores/useSocketStore";
import AvatarUploader from "./AvatarUploader";
import { useAvatarStore } from "@/stores/useAvatarStore";

interface ProfileCardProps {
  user: User | null;
}

const ProfileCard = ({ user }: ProfileCardProps) => {
  const { socket } = useSocketStore();
  const { previewUrl } = useAvatarStore();

  if (!user) return;
  const bio = user.bio || "Will code for food";

  // This card shows your own profile -- ProfileDialog passes the logged-in
  // user -- and your own presence cannot come from onlineUsers. The server
  // leaves the viewer out of their own audience on purpose (`other.id <>
  // :userId`), so that list can never contain this id and the dot was
  // permanently grey next to a label that always read "online". For yourself,
  // online means this tab holds a live socket and you have not hidden
  // yourself.
  const isOnline = !!socket?.connected && user.showOnlineStatus;
  return (
    <Card className="overflow-hidden p-0 h-52 bg-linear-to-r from-indigo-500 via-purple-500 bg-pink-500">
      <CardContent className="mt-20 pb-8 flex flex-col sm:flex-row items-center sm:items-end gap-6">
        <div className="relative">
          <UserAvatar
            type="profile"
            name={user.displayName}
            avatarUrl={previewUrl ?? user.avatarUrl ?? undefined}
            className="ring-4 ring-white shadow-lg"
          />

          <AvatarUploader />
        </div>

        <div className="text-center sm:text-left flex-1">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {user.displayName}
          </h1>
          <p className="text-white/70 text-sm mt-2 max-w-lg line-clamp-2">
            {bio}
          </p>
        </div>

        <Badge
          className={cn(
            "flex items-center gap-1 capitalize",
            isOnline
              ? "bg-green-100 text-green-700"
              : "bg-slate-100 text-slate-700",
          )}
        >
          <div
            className={cn(
              "size-2 rounded-full",
              isOnline ? "bg-green-500 animate-pulse" : "bg-slate-500",
            )}
          ></div>
          {isOnline ? "online" : "offline"}
        </Badge>
      </CardContent>
    </Card>
  );
};

export default ProfileCard;
