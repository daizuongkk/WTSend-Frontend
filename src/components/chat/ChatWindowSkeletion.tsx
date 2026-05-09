import MessageInput from "./MessageInput";
import { SidebarInset } from "../ui/sidebar";
import { Skeleton } from "../ui/skeleton";
import type { Conversation } from "@/types/chat";
import ChatWindowHeader from "./ChatWindowHeader";

type Props = {
  selectedConvo: Conversation;
};

const ChatWindowSkeleton = ({ selectedConvo }: Props) => {
  return (
    <SidebarInset className="flex flex-col h-full flex-1 overflow-hidden rounded-sm shadow-md">
      {/* Header */}
      <ChatWindowHeader />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-primary-foreground p-4 space-y-4">
        {/* Left */}
        <div className="flex items-end gap-2">
          <Skeleton className="h-8 w-8 rounded-full" />

          <div className="space-y-2">
            <Skeleton className="h-10 w-52 rounded-2xl" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>

        {/* Right */}
        <div className="flex justify-end">
          <div className="space-y-2 flex flex-col items-end">
            <Skeleton className="h-10 w-40 rounded-2xl" />
            <Skeleton className="h-3 w-14" />
          </div>
        </div>

        {/* Left */}
        <div className="flex items-end gap-2">
          <Skeleton className="h-8 w-8 rounded-full" />

          <div className="space-y-2">
            <Skeleton className="h-16 w-72 rounded-2xl" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>

        {/* Right */}
        <div className="flex justify-end">
          <div className="space-y-2 flex flex-col items-end">
            <Skeleton className="h-12 w-60 rounded-2xl" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      </div>

      {/* Input thật */}
      <MessageInput selectedConvo={selectedConvo} />
    </SidebarInset>
  );
};

export default ChatWindowSkeleton;
