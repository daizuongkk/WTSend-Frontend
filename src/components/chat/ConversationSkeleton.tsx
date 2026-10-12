import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Skeleton } from "../ui/skeleton";

const ChatCardSkeleton = () => {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card px-2.5 py-2">
      <Skeleton className="size-12 rounded-full shrink-0" />

      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-10" />
        </div>

        <Skeleton className="h-3 w-3/4" />
      </div>
    </div>
  );
};

const ConversationSkeleton = () => {
  return (
    <Sidebar variant="inset">
      {/* Header */}
      <SidebarHeader className="gap-3">
        <div className="flex h-12 items-center justify-between rounded-xl bg-gradient-primary px-3">
          <Skeleton className="h-5 w-20 bg-white/25" />
          <Skeleton className="size-8 rounded-md bg-white/25" />
        </div>
        <Skeleton className="h-13 w-full rounded-xl" />
      </SidebarHeader>

      <SidebarContent className="beautiful-scrollbar">
        {/* Group chats */}
        <SidebarGroup>
          <div className="flex items-center justify-between px-2">
            <SidebarGroupLabel>Nhóm chat</SidebarGroupLabel>

            <Skeleton className="size-7 rounded-md" />
          </div>

          <SidebarGroupContent>
            <div className="space-y-1.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <ChatCardSkeleton key={i} />
              ))}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Friends */}
        <SidebarGroup>
          <div className="flex items-center justify-between px-2">
            <SidebarGroupLabel>Bạn bè</SidebarGroupLabel>

            <Skeleton className="size-7 rounded-md" />
          </div>

          <SidebarGroupContent>
            <div className="space-y-1.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <ChatCardSkeleton key={i} />
              ))}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter>
        <div className="flex items-center gap-3 p-2">
          <Skeleton className="size-10 rounded-full" />

          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default ConversationSkeleton;
