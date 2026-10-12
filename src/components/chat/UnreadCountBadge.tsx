import { Badge } from "../ui/badge";

const UnreadCountBadge = ({ unreadCounts }: { unreadCounts: number }) => {
  return (
    // min-w thay cho size-4: "9+" từng tràn khỏi ô 16px. Bỏ pulse lặp vô hạn.
    <Badge
      aria-label={`${unreadCounts} tin chưa đọc`}
      className="absolute -top-1 -right-1 z-20 h-5 min-w-5 rounded-full border-2 border-card bg-gradient-chat px-1 text-[11px] font-semibold leading-none text-white"
    >
      {unreadCounts > 9 ? "9+" : unreadCounts}
    </Badge>
  );
};

export default UnreadCountBadge;
