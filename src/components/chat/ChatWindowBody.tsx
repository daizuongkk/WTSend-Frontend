import { useChatStore } from "@/stores/useChatStore";
import { useLayoutEffect, useMemo, useRef } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { Spinner } from "../ui/spinner";
import ChatWelcomeScreen from "./ChatWelcomeScreen";
import MessageItem from "./MessageItem";
const ChatWindowBody = () => {
  const {
    activeConversationId,
    conversations,
    messages: allMessages,
    fetchMessages,
    messageLoading,
  } = useChatStore();

  const messages = useMemo(() => {
    return allMessages[activeConversationId!]?.items ?? [];
  }, [allMessages, activeConversationId]);

  const reversedMessages = useMemo(() => {
    return [...messages].reverse();
  }, [messages]);
  const selectedConvo = conversations.find(
    (c) => c.id === activeConversationId,
  );

  const hasMore = allMessages[activeConversationId!]?.hasMore ?? false;
  const key = `chat-scroll-${activeConversationId}`;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!messagesEndRef.current) return;

    messagesEndRef.current.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [activeConversationId]);

  const fetchMoreMessages = async () => {
    if (!activeConversationId || messageLoading) return;

    try {
      await fetchMessages(activeConversationId);
    } catch (error) {
      console.error("Error fetching messages:", error);
      return;
    }

    // Use double rAF to ensure the browser has fully painted the new nodes
  };

  const handleScrollSave = () => {
    const container = containerRef.current;

    if (!container || !activeConversationId) return;
    sessionStorage.setItem(
      key,
      JSON.stringify({
        scrollTop: container.scrollTop,
        scrollHeight: container.scrollHeight,
      }),
    );
  };

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const item = sessionStorage.getItem(key);
    if (item) {
      const { scrollTop } = JSON.parse(item);
      requestAnimationFrame(() => {
        container.scrollTop = scrollTop;
      });
    }
  }, [messages.length]);
  if (!selectedConvo) return <ChatWelcomeScreen />;

  if (!messages?.length)
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
        Chưa có tin nhắn nào. Gửi lời chào để bắt đầu!
      </div>
    );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div
        className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overflow-x-hidden px-3 py-4 md:px-6 beautiful-scrollbar"
        id="scrollableDiv"
        ref={containerRef}
        onScroll={handleScrollSave}
      >
        <div ref={messagesEndRef}></div>
        <InfiniteScroll
          dataLength={messages.length}
          next={fetchMoreMessages}
          hasMore={hasMore}
          inverse={true}
          scrollableTarget="scrollableDiv"
          loader={
            <div className="flex w-full items-center justify-center py-2">
              <Spinner className="size-6 text-primary" />
            </div>
          }
          style={{
            display: "flex",
            flexDirection: "column-reverse",
            overflow: "visible",
          }}
        >
          {reversedMessages.map((message, index) => (
            <MessageItem
              key={message.id}
              index={index}
              message={message}
              messages={reversedMessages}
              selectedConvo={selectedConvo}
            />
          ))}
        </InfiniteScroll>{" "}
      </div>
    </div>
  );
};

export default ChatWindowBody;
