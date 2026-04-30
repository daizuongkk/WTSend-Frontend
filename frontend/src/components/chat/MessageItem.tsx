import { cn, formatMessageTime } from "@/lib/utils";
import type { Conversation, Message, Participant } from "@/types/chat";
import { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Card } from "../ui/card";
import { Tooltip } from "../ui/tooltip";
import UserAvatar from "./UserAvatar";

interface MessageItemProps {
  message: Message;
  index: number;
  messages: Message[];
  selectedConvo: Conversation;
}

const MessageItem = ({
  message,
  index,
  messages,
  selectedConvo,
}: MessageItemProps) => {
  const prev = index + 1 < messages.length ? messages[index + 1] : undefined;
  const isGroupBreak =
    index === 0 ||
    message.sender.id !== prev?.sender.id ||
    new Date(message.createdAt).getTime() -
      new Date(prev?.createdAt || 0).getTime() >
      30 * 60 * 60 * 1000;
  const senderInfo = selectedConvo.participants.find(
    (p: Participant) => p.userId === message.sender.id,
  );

  const viewers = useMemo(() => {
    // Chỉ tính toán trạng thái "đã xem" cho tin nhắn của chính mình gửi đi
    if (!message.isOwn) return [];

    return selectedConvo.participants.filter(
      (p) =>
        p.userId !== message.sender.id && p.lastSeenMessageId === message.id,
    );
  }, [
    selectedConvo.participants,
    message.id,
    message.isOwn,
    message.sender.id,
  ]);

  return (
    <>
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
                name={senderInfo?.displayName ?? "Alone Dog"}
                avatarUrl={senderInfo?.avatarUrl ?? undefined}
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
          {message.isOwn && viewers.length > 0 && (
            <div className="flex -space-x-1 mt-1 justify-end">
              {viewers.map((viewer) => (
                <Tooltip
                  key={viewer.userId}
                  // content={`Đã xem bởi ${viewer.displayName}`}
                >
                  <Avatar className="size-4 border border-background">
                    <AvatarImage src={viewer.avatarUrl ?? undefined} />
                    <AvatarFallback className="text-[8px]">
                      {viewer.displayName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </Tooltip>
              ))}
              {/* {selectedConvo.type === "DIRECT" && (
                <span className="text-[10px] text-muted-foreground ml-1">
                  Đã xem
                </span>
              )} */}
              {message.isOwn && viewers.length === 0 && (
                <span className="text-[10px] text-muted-foreground mt-1">
                  Đã gửi
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      {/* time */}
      {isGroupBreak && (
        <span className="flex justify-center text-xs text-muted-foreground px-1 pt-2">
          {formatMessageTime(new Date(message.createdAt))}
        </span>
      )}
    </>
  );
};

export default MessageItem;
