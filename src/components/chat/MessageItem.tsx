import { cn, formatMessageTime, formatSeenTime } from "@/lib/utils";
import { useChatStore } from "@/stores/useChatStore";
import type { Conversation, Participant } from "@/types/chat";
import { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import UserAvatar from "./UserAvatar";
import type { Message } from "@/types/message.types";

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
          "flex gap-2",
          // Khoảng cách lớn giữa các cụm, nhỏ trong cùng một cụm người gửi.
          isGroupBreak ? "mt-3" : "mt-0.5",
          message.isOwn ? "justify-end" : "justify-start",
          message.id === selectedConvo.lastMessage?.id && "message-bounce",
        )}
      >
        {/* avatar */}
        {!message.isOwn && (
          <div className="w-8 shrink-0">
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
            "flex min-w-0 max-w-[85%] flex-col gap-1 sm:max-w-[70%] lg:max-w-[60%]",
            message.isOwn ? "items-end" : "items-start",
          )}
        >
          {!message.isOwn && isGroupBreak && selectedConvo.type === "GROUP" && (
            <p className="px-1 text-xs font-medium text-muted-foreground">
              {message.sender.displayName}
            </p>
          )}
          <div
            className={cn(
              "group flex min-w-0 max-w-full items-center gap-2",
              message.isOwn ? "flex-row-reverse" : "flex-row",
            )}
          >
            <div
              className={cn(
                "min-w-0 rounded-xl border px-3.5 py-2 shadow-md",
                message.isOwn
                  ? "chat-bubble-sent text-chat-bubble-sent-fg rounded-l-lg rounded-br-none "
                  : "chat-bubble-received text-chat-bubble-received-fg rounded-r-lg rounded-tl-none",
                // Not yet acknowledged by the server, or rejected.
                message.pending && "opacity-70",
                message.failed && "ring-2 ring-destructive",
              )}
            >
              {/* break-words thay break-all: không cắt đôi từ giữa chừng. */}
              <p className="whitespace-pre-wrap wrap-break-word text-[15px] leading-relaxed">
                {message.content}
              </p>
            </div>

            {/* Tooltip thời gian — hiện khi hover */}
            <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100">
              {formatMessageTime(new Date(message.createdAt))}
            </span>
          </div>
          {message.failed && (
            // The bubble stays rather than vanishing: losing text someone just
            // typed is worse than showing it unsent.
            <button
              type="button"
              onClick={() => retryMessage(message.conversationId, message.id)}
              className="self-end rounded px-1 text-xs font-medium text-destructive underline-offset-2 hover:underline"
            >
              Gửi lại
            </button>
          )}

          {message.media?.thumbnailUrl && (
            <div className="rounded">
              <img
                className="rounded-md"
                src={message.media?.thumbnailUrl}
                alt={message.media.id}
              />
            </div>
          )}
          {message.isOwn &&
            !message.pending &&
            !message.failed &&
            (viewers.length > 0 ? (
              <div className="flex justify-end -space-x-1 pr-1">
                {viewers.map((viewer) => (
                  <Tooltip key={viewer.userId}>
                    <TooltipTrigger asChild>
                      <div className="cursor-pointer">
                        <Avatar className="size-4 border border-background">
                          <AvatarImage src={viewer.avatarUrl ?? undefined} />
                          <AvatarFallback className="text-[8px]">
                            {viewer.displayName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="left" className="border-none">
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
                <span className="pr-1 text-[11px] text-muted-foreground">
                  Đã gửi
                </span>
              )
            ))}
        </div>
      </div>
      {/* time */}
      {isShowTime && (
        <div className="flex justify-center pt-4 pb-1">
          <span className="rounded-full bg-muted px-3 py-0.5 text-xs font-medium text-muted-foreground">
            {formatMessageTime(new Date(message.createdAt))}
          </span>
        </div>
      )}
    </>
  );
};

export default MessageItem;
