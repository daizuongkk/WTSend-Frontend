import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/stores/useAuthStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { Moon, Sun } from "lucide-react";
import AddFriendModal from "../chat/AddFriendModal";
import CreateNewChat from "../chat/CreateNewChat";
import DirectMessageList from "../chat/DirectMessageList";
import GroupChatList from "../chat/GroupChatList";
import NewGroupChatModal from "../chat/NewGroupChatModal";
import { Switch } from "../ui/switch";
import { NavUser } from "./nav-user";
import { useChatStore } from "@/stores/useChatStore";
import ConversationSkeleton from "../chat/ConversationSkeleton";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { isDark, toggleTheme } = useThemeStore();
  const { user } = useAuthStore();
  const { convoLoading: loading } = useChatStore();
  if (loading) {
    return <ConversationSkeleton />;
  }
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="bg-gradient-primary"
            >
              <div>
                <div className="flex w-full items-center px-2 justify-between">
                  <h1 className="text-xl font-bold text-white">WTSend</h1>
                  <div className="flex items-center gap-2">
                    <Sun className="size-4 text-white/80" />
                    <Switch
                      checked={isDark}
                      onCheckedChange={toggleTheme}
                      className="data-[state=checked]:bg-background/80"
                    />
                    <Moon className="size-4 text-white/80" />
                  </div>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarGroup className="sticky top-0 isolate  z-50">
        <SidebarGroupContent>
          <CreateNewChat />
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarContent className="beautiful-scrollbar">
        <SidebarGroup>
          <div className="flex items-center justify-between">
            <SidebarGroupLabel className="uppercase">
              nhóm chat
            </SidebarGroupLabel>

            <NewGroupChatModal></NewGroupChatModal>
          </div>

          <SidebarGroupContent>
            <GroupChatList></GroupChatList>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="uppercase">bạn bè</SidebarGroupLabel>
          <SidebarGroupAction title="Thêm Bạn" className="cursor-pointer">
            <AddFriendModal />
          </SidebarGroupAction>
          <SidebarGroupContent>
            <DirectMessageList />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>{user && <NavUser user={user} />}</SidebarFooter>
    </Sidebar>
  );
}
