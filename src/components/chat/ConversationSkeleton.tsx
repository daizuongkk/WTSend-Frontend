import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "../ui/skeleton";

const ChatCardSkeleton = () => {
  return (
    <div className="flex items-center gap-3 rounded-xl p-2">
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
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="bg-gradient-primary"
            >
              <div className="flex w-full items-center justify-between px-2">
                <Skeleton className="h-6 w-24 bg-white/20" />

                <div className="flex items-center gap-2">
                  <Skeleton className="size-4 rounded-full bg-white/20" />
                  <Skeleton className="h-6 w-11 rounded-full bg-white/20" />
                  <Skeleton className="size-4 rounded-full bg-white/20" />
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="beautiful-scrollbar">
        {/* Group chats */}
        <SidebarGroup>
          <div className="flex items-center justify-between px-2">
            <SidebarGroupLabel className="uppercase">
              nhóm chat
            </SidebarGroupLabel>

            <Skeleton className="size-7 rounded-md" />
          </div>

          <SidebarGroupContent>
            <div className="space-y-2 p-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <ChatCardSkeleton key={i} />
              ))}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Friends */}
        <SidebarGroup>
          <div className="flex items-center justify-between px-2">
            <SidebarGroupLabel className="uppercase">bạn bè</SidebarGroupLabel>

            <Skeleton className="size-7 rounded-md" />
          </div>

          <SidebarGroupContent>
            <div className="space-y-2 p-2">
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
