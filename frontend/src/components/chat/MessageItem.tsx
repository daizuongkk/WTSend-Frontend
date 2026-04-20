import { cn, formatMessageTime } from "@/lib/utils";
import type { Conversation, Message, Participant } from "@/types/chat";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import UserAvatar from "./UserAvatar";

interface MessageItemProps {
  message: Message;
  index: number;
  messages: Message[];
  selectedConvo: Conversation;
  lastMessageStatus: "delivered" | "seen";
}

const MessageItem = ({
  message,
  index,
  messages,
  selectedConvo,
  lastMessageStatus,
}: MessageItemProps) => {
  const prev = messages[index - 1];
  const isGroupBreak =
    index === 0 ||
    message.sender.id !== prev?.sender.id ||
    new Date(message.createdAt).getTime() -
      new Date(prev?.createdAt || 0).getTime() >
      30000;
  const participant = selectedConvo.participants.find(
    (p: Participant) => p.userId === message.sender.id,
  );
  return (
    <>
      {/* time */}
      {isGroupBreak && (
        <span className="flex justify-center text-xs text-muted-foreground px-1 pt-2">
          {formatMessageTime(new Date(message.createdAt))}
        </span>
      )}
      <div
        className={cn(
          "flex gap-2 message-bounce mt-1",
          message.isOwn ? "justify-end" : "justify-start",
        )}
      >
        {/* avatar */}
        {!message.isOwn && (
          <div className="w-8">
            {isGroupBreak && (
              <UserAvatar
                type="chat"
                name={participant?.displayName ?? "Moji"}
                avatarUrl={participant?.avatarUrl ?? undefined}
              />
            )}
          </div>
        )}

        {/* tin nhắn */}
        <div
          className={cn(
            "max-w-xs lg:max-w-lg space-y-1 flex flex-col",
            message.isOwn ? "items-end" : "items-start",
          )}
        >
          {!message.isOwn && (
            <div className="">
              {isGroupBreak && <p>{message.sender.displayName}</p>}
            </div>
          )}
          <div
            className={cn(
              "flex items-center gap-1.5 group",
              message.isOwn ? "flex-row-reverse" : "flex-row", // time nằm đúng phía
            )}
          >
            <Card
              className={cn(
                "p-3",
                message.isOwn
                  ? "chat-bubble-sent border-0"
                  : "chat-bubble-received",
              )}
            >
              <p className="text-sm leading-relaxed wrap-break-word">
                {message.content}
              </p>
            </Card>

            {/* Tooltip thời gian — hiện khi hover */}
            <span className="text-xs text-muted-foreground whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150">
              {formatMessageTime(new Date(message.createdAt))}
            </span>
          </div>

          {message.isOwn && message.id === selectedConvo.lastMessage?.id && (
            <Badge
              variant="outline"
              className={cn(
                "text-xs px-1.5 py-0.5 h-4 border-0",
                lastMessageStatus === "seen"
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {lastMessageStatus}
            </Badge>
          )}
        </div>
      </div>
    </>
  );
};

export default MessageItem;
