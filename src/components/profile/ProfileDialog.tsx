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
        className="overflow-y-auto max-h-500 p-0 bg-transparent border-0 shadow-2xl"
        aria-describedby={undefined}
        onPointerDownOutside={(e) => {
          if (isSaving) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (isSaving) e.preventDefault();
        }}
      >
        {isSaving && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/50 backdrop-blur-[1px]">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="animate-spin size-6 text-primary" />
              <span className="text-xs font-medium">Đang lưu thông tin...</span>
            </div>
          </div>
        )}
        <div className="bg-gradient-glass">
          <div className="max-w-4xl mx-auto p-4">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-bold text-foreground">
                Profile & Settings
              </DialogTitle>
            </DialogHeader>

            <ProfileCard user={user} />

            <div className="my-4">
              {/* Custom Tab List */}
              <div className="grid w-full grid-cols-3 glass-light rounded-lg p-1 mb-0">
                {TABS.map((tab) => (
                  <button
                    key={tab.value}
                    onClick={() => handleTabChange(tab.value)}
                    className={`
                      relative py-2 px-4 text-sm font-medium rounded-md
                      transition-all duration-100 ease-in-out transition-smooth
                      ${
                        activeTab === tab.value
                          ? "glass-strong text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }
                    `}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Fixed height container with overflow hidden */}
              <div className="relative overflow-hidden rounded-b-lg min-h-145 ">
                <div
                  key={activeTab}
                  style={{
                    animation: animating
                      ? `slideIn${direction > 0 ? "Right" : "Left"} 0.3s ease forwards`
                      : undefined,
                  }}
                  className="absolute inset-0 overflow-y-auto p-1 min-h-150"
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
