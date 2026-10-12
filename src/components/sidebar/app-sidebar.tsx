import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/stores/useAuthStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { Monitor, Moon, Sun } from "lucide-react";
import AddFriendModal from "../chat/AddFriendModal";
import CreateNewChat from "../chat/CreateNewChat";
import DirectMessageList from "../chat/DirectMessageList";
import GroupChatList from "../chat/GroupChatList";
import NewGroupChatModal from "../chat/NewGroupChatModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import type { ThemeMode } from "@/types/store";
import { NavUser } from "./nav-user";
import { useChatStore } from "@/stores/useChatStore";
import ConversationSkeleton from "../chat/ConversationSkeleton";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { mode, isDark, setMode } = useThemeStore();
  const { user } = useAuthStore();
  const { convoLoading: loading } = useChatStore();
  if (loading) {
    return <ConversationSkeleton />;
  }
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader className="gap-3">
        {/* Khối thương hiệu tĩnh: không phải nút, nên không có hover gây hiểu nhầm. */}
        <div className="flex h-12 items-center justify-between rounded-xl bg-gradient-primary px-3 shadow-sm">
          <h1 className="text-lg font-bold tracking-tight text-white">WTSend</h1>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Đổi giao diện"
              title="Đổi giao diện"
              className="flex size-8 cursor-pointer items-center justify-center rounded-md text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              {isDark ? <Moon className="size-4" /> : <Sun className="size-4" />}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup
                value={mode}
                onValueChange={(v) => setMode(v as ThemeMode)}
              >
                <DropdownMenuRadioItem value="light">
                  <Sun className="size-4" /> Sáng
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark">
                  <Moon className="size-4" /> Tối
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="system">
                  <Monitor className="size-4" /> Theo hệ thống
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <CreateNewChat />
      </SidebarHeader>
      <SidebarContent className="beautiful-scrollbar">
        <SidebarGroup>
          <div className="flex items-center justify-between pr-1">
            <SidebarGroupLabel className="font-semibold text-muted-foreground">
              Nhóm chat
            </SidebarGroupLabel>
            <NewGroupChatModal />
          </div>
          <SidebarGroupContent>
            <GroupChatList />
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <div className="flex items-center justify-between pr-1">
            <SidebarGroupLabel className="font-semibold text-muted-foreground">
              Bạn bè
            </SidebarGroupLabel>
            <AddFriendModal />
          </div>
          <SidebarGroupContent>
            <DirectMessageList />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>{user && <NavUser user={user} />}</SidebarFooter>
    </Sidebar>
  );
}
