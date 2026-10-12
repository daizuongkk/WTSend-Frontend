import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/stores/useAuthStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { useUserStore } from "@/stores/useUserStore";
import { Eye, EyeOff, Monitor, Moon, Sun } from "lucide-react";
import type { ThemeMode } from "@/types/store";
import { useState } from "react";

const PreferencesForm = () => {
  const { mode, setMode } = useThemeStore();
  const user = useAuthStore((state) => state.user);
  const setOnlineVisibility = useUserStore((state) => state.setOnlineVisibility);

  // Mirrors the stored value so the switch can move at once and fall back if
  // the request fails.
  const [onlineStatus, setOnlineStatus] = useState(
    user?.showOnlineStatus ?? true,
  );
  const [saving, setSaving] = useState(false);

  const handleOnlineStatusChange = async (next: boolean) => {
    setOnlineStatus(next);
    setSaving(true);
    setOnlineStatus(await setOnlineVisibility(next));
    setSaving(false);
  };

  return (
    <Card className="glass-strong border-border/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sun className="h-5 w-5 text-primary" />
          Tuỳ chỉnh ứng dụng
        </CardTitle>
        <CardDescription>
          Cá nhân hoá trải nghiệm trò chuyện của bạn
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Giao diện */}
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-base font-medium">Giao diện</Label>
            <p className="text-sm text-muted-foreground">
              Sáng, tối hoặc theo cài đặt của máy
            </p>
          </div>
          <Tabs value={mode} onValueChange={(v) => setMode(v as ThemeMode)}>
            <TabsList>
              <TabsTrigger value="light" aria-label="Sáng" title="Sáng">
                <Sun className="h-4 w-4" />
              </TabsTrigger>
              <TabsTrigger value="dark" aria-label="Tối" title="Tối">
                <Moon className="h-4 w-4" />
              </TabsTrigger>
              <TabsTrigger value="system" aria-label="Theo hệ thống" title="Theo hệ thống">
                <Monitor className="h-4 w-4" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Online Status */}
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="online-status" className="text-base font-medium">
              Hiển thị trạng thái online
            </Label>
            <p className="text-sm text-muted-foreground">
              Cho phép người khác thấy khi bạn đang online
            </p>
          </div>
          <div className="flex items-center gap-2">
            <EyeOff className="h-4 w-4 text-muted-foreground" />
            <Switch
              id="online-status"
              checked={onlineStatus}
              onCheckedChange={handleOnlineStatusChange}
              disabled={saving}
              className="data-[state=checked]:bg-primary-glow"
            />
            <Eye className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PreferencesForm;
