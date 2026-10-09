import { cn, formatMessageTime, formatSeenTime } from "@/lib/utils";
import { useChatStore } from "@/stores/useChatStore";
import type { Conversation, Message, Participant } from "@/types/chat";
import { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Card } from "../ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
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
  const retryMessage = useChatStore((state) => state.retryMessage);
  const prev = index + 1 < messages.length ? messages[index + 1] : undefined;
  const isShowTime =
    new Date(message.createdAt).getTime() -
      new Date(prev?.createdAt || 0).getTime() >
    3600000;

  const isGroupBreak = isShowTime || message.sender.id !== prev?.sender.id;

  const senderInfo = useMemo(
    () =>
      selectedConvo.participants.find(
        (p: Participant) => p.userId === message.sender.id,
      ),
    [selectedConvo.participants, message.sender.id],
  );

  const viewers = useMemo(() => {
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
          "flex gap-2  mt-1 mr-4",
          message.isOwn ? "justify-end" : "justify-start",
          message.id === selectedConvo.lastMessage?.id && "message-bounce",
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
            "flex flex-col space-y-1 w-full max-w-[50%]",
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
                " inline-block p-3  shadow-md border overflow-hidden",
                message.isOwn
                  ? "chat-bubble-sent  self-end p-3 rounded-l-lg rounded-br-none"
                  : "chat-bubble-recivied rounded-r-lg rounded-tl-none",
                // Not yet acknowledged by the server, or rejected.
                message.pending && "opacity-60",
                message.failed && "opacity-60 ring-1 ring-destructive/60",
              )}
            >
              <p
                className="
      text-lg
      leading-relaxed
      text-foreground
      whitespace-pre-wrap
      wrap-break-word
      break-all
    "
              >
                {message.content}
              </p>
            </Card>

            {/* Tooltip thời gian — hiện khi hover */}
            <span className="text-xs text-muted-foreground whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150">
              {formatMessageTime(new Date(message.createdAt))}
            </span>
          </div>
          {message.failed && (
            // The bubble stays rather than vanishing: losing text someone just
            // typed is worse than showing it unsent.
            <button
              type="button"
              onClick={() => retryMessage(message.conversationId, message.id)}
              className="text-destructive mt-0.5 mr-1.5 self-end text-[10px] underline"
            >
              Gửi lại
            </button>
          )}
          {message.isOwn && !message.pending && !message.failed &&
            (viewers.length > 0 ? (
              <div className="flex -space-x-1 mt-0.5 justify-end mr-1.5">
                {viewers.map((viewer) => (
                  <Tooltip key={viewer.userId}>
                    <TooltipTrigger asChild>
                      <div className="cursor-pointer">
                        <Avatar className="size-4 border border-background">
                          <AvatarImage src={viewer.avatarUrl ?? undefined} />
                          <AvatarFallback className="text-[8px]">
                            {viewer.displayName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent
                      side="left"
                      className="bg-foreground opacity-50 border-none"
                    >
                      <p>
                        {viewer.displayName +
                          " " +
                          formatSeenTime(new Date(viewer.lastReadAt ?? 0))}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            ) : (
              message.id === selectedConvo.lastMessage?.id && (
                <span className="text-[10px] text-muted-foreground mt-0.5 pr-1.5">
                  Đã gửi✔️
                </span>
              )
            ))}
        </div>
      </div>
      {/* time */}
      {isShowTime && (
        <span className="flex justify-center text-xs text-muted-foreground px-1 pt-2">
          {formatMessageTime(new Date(message.createdAt))}
        </span>
      )}
    </>
  );
};

export default MessageItem;
