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
    <Card className="overflow-hidden border-0 bg-gradient-chat p-0">
      <CardContent className="flex flex-col items-center gap-4 px-6 pt-8 pb-6 sm:flex-row sm:items-end sm:gap-6">
        <div className="relative">
          <UserAvatar
            type="profile"
            name={user.displayName}
            avatarUrl={previewUrl ?? user.avatarUrl ?? undefined}
            className="shadow-lg ring-4 ring-white/80"
          />

          <AvatarUploader />
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <h1 className="truncate text-2xl font-semibold tracking-tight text-white">
            {user.displayName}
          </h1>
          <p className="mt-1 line-clamp-2 max-w-lg text-sm text-white/90">
            {bio}
          </p>
        </div>

        <Badge
          className={cn(
            "flex shrink-0 items-center gap-1.5 border-0",
            isOnline
              ? "bg-green-100 text-green-800"
              : "bg-slate-100 text-slate-700",
          )}
        >
          <div
            className={cn(
              "size-2 rounded-full",
              isOnline ? "bg-green-600" : "bg-slate-500",
            )}
          ></div>
          {isOnline ? "Đang hoạt động" : "Ngoại tuyến"}
        </Badge>
      </CardContent>
    </Card>
  );
};

export default ProfileCard;
