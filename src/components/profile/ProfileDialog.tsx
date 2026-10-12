import type { Dispatch, SetStateAction } from "react";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import ProfileCard from "./ProfileCard";
import { useAuthStore } from "@/stores/useAuthStore";
import PersonalInfoForm from "./PeronalInfoForm";
import PreferencesForm from "./PreferencesForm";
import PrivacySettings from "./PrivacySettings";
import { useAvatarStore } from "@/stores/useAvatarStore";
import { useUserStore } from "@/stores/useUserStore";
import { Loader2 } from "lucide-react";

interface ProfileDialogProps {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

const TABS = [
  { value: "personal", label: "Tài Khoản" },
  { value: "preferences", label: "Cấu Hình" },
  { value: "privacy", label: "Bảo Mật" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

const ProfileDialog = ({ open, setOpen }: ProfileDialogProps) => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabValue>("personal");
  const [prevTab, setPrevTab] = useState<TabValue | null>(null);
  const [animating, setAnimating] = useState(false);
  const { isSaving } = useUserStore();
  const currentIndex = TABS.findIndex((t) => t.value === activeTab);
  const prevIndex = TABS.findIndex((t) => t.value === prevTab);
  const direction = currentIndex > prevIndex ? 1 : -1;

  useEffect(() => {
    if (!open) {
      useAvatarStore.getState().setPreviewUrl(null);
    }
  }, [open]);
  const handleTabChange = (value: TabValue) => {
    if (value === activeTab || animating) return;
    setPrevTab(activeTab);
    setAnimating(true);
    setActiveTab(value);
    setTimeout(() => setAnimating(false), 300);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-2xl beautiful-scrollbar"
        aria-describedby={undefined}
        onPointerDownOutside={(e) => {
          if (isSaving) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (isSaving) e.preventDefault();
        }}
      >
        {isSaving && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="animate-spin size-6 text-primary" />
              <span className="text-sm font-medium text-foreground">Đang lưu thông tin...</span>
            </div>
          </div>
        )}
        <div>
          <div className="p-4 sm:p-6">
            <DialogHeader className="mb-4">
              <DialogTitle className="text-xl font-semibold text-foreground">
                Hồ sơ & Cài đặt
              </DialogTitle>
            </DialogHeader>

            <ProfileCard user={user} />

            <div className="mt-4">
              {/* Custom Tab List */}
              <div role="tablist" className="grid w-full grid-cols-3 rounded-lg bg-muted p-1">
                {TABS.map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.value}
                    onClick={() => handleTabChange(tab.value)}
                    className={`
                      relative rounded-md px-3 py-1.5 text-sm font-medium
                      transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
                      ${
                        activeTab === tab.value
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }
                    `}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Fixed height container with overflow hidden */}
              <div className="relative mt-3 min-h-145 overflow-hidden">
                <div
                  key={activeTab}
                  style={{
                    animation: animating
                      ? `slideIn${direction > 0 ? "Right" : "Left"} 0.3s ease forwards`
                      : undefined,
                  }}
                  className="absolute inset-0 overflow-y-auto p-0.5 beautiful-scrollbar"
                >
                  {activeTab === "personal" && (
                    <PersonalInfoForm userInfo={user} />
                  )}
                  {activeTab === "preferences" && <PreferencesForm />}
                  {activeTab === "privacy" && <PrivacySettings />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileDialog;
