import ChatWindowLayout from "@/components/chat/ChatWindowLayout";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useAuthStore } from "@/stores/useAuthStore";
import { Loader2 } from "lucide-react";

const HomePage = () => {
  const { isLogingout: logingOut } = useAuthStore();
  return (
    <>
      {logingOut && (
        <div className="fixed inset-0 z-9999 flex items-center justify-center bg-background/20 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-primary/90 px-8 py-4 shadow-2xl">
            <Loader2 className="h-5 w-7 animate-spin text-primary-foreground" />
            <p className="text-sm font-medium text-primary-foreground">
              Đang đăng xuất...
            </p>
          </div>
        </div>
      )}
      <SidebarProvider>
        <AppSidebar />
        <div className="flex h-svh w-full min-w-0 md:p-2">
          <ChatWindowLayout />
        </div>
      </SidebarProvider>
    </>
  );
};

export default HomePage;
