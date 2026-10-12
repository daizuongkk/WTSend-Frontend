import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

interface IUserAvatarProps {
  type: "sidebar" | "chat" | "profile";
  name: string;
  avatarUrl?: string;
  className?: string;
}

const getColor = (str: string) => {
  const colors = [
    "bg-red-600",
    "bg-green-700",
    "bg-blue-600",
    "bg-amber-700",
    "bg-purple-600",
    "bg-pink-600",
    "bg-indigo-600",
    "bg-teal-700",
  ];

  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (str.codePointAt(i) ?? 0) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
};

const UserAvatar = ({ type, name, avatarUrl, className }: IUserAvatarProps) => {
  const bgColor = avatarUrl ? "" : getColor(name);

  if (!name) {
    name = "AloneDog";
  }

  return (
    <Avatar
      className={cn(
        type === "sidebar" && "size-12 text-base",
        type === "chat" && "size-8 text-sm",
        type === "profile" && "size-24 text-3xl shadow-md",
        className,
      )}
    >
      <AvatarImage src={avatarUrl} alt={name} />
      <AvatarFallback className={`${bgColor} text-white font-semibold`}>
        {name.charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
};

export default UserAvatar;
