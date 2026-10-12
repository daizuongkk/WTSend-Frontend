import React from "react";
import { cn, formatOnlineTime } from "@/lib/utils";

interface ChatCardProps {
  convoId: number;
  name: string;
  timestamp?: Date;
  isActive: boolean;
  onSelect: (id: number) => void;
  unreadCounts?: number;
  leftSection: React.ReactNode;
  subtitle: React.ReactNode;
}

const ChatCard = ({
  convoId,
  name,
  timestamp,
  isActive,
  onSelect,
  unreadCounts,
  leftSection,
  subtitle,
}: ChatCardProps) => {
  const unread = !!unreadCounts && unreadCounts > 0;

  return (
    // Một nút thật: chọn được bằng bàn phím, có focus ring.
    <button
      type="button"
      aria-current={isActive ? "true" : undefined}
      className={cn(
        // Thẻ trắng có viền + bóng nhẹ trên nền sidebar tối hơn một bậc.
        "flex w-full items-center gap-3 rounded-xl border bg-card px-2.5 py-2 text-left shadow-xs transition-[border-color,box-shadow,background-color]",
        "hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        isActive &&
          "border-primary bg-accent text-accent-foreground shadow-md ring-1 ring-primary/30",
      )}
      onClick={() => onSelect(convoId)}
    >
      <div className="relative shrink-0">{leftSection}</div>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3
            className={cn(
              "truncate text-sm",
              unread ? "font-semibold text-foreground" : "font-medium",
            )}
          >
            {name}
          </h3>

          {timestamp && (
            <span
              className={cn(
                "shrink-0 text-xs",
                unread ? "font-medium text-primary" : "text-muted-foreground",
              )}
            >
              {formatOnlineTime(timestamp)}
            </span>
          )}
        </div>

        <div className="mt-0.5 flex min-w-0 items-center gap-1">{subtitle}</div>
      </div>
    </button>
  );
};

export default ChatCard;
