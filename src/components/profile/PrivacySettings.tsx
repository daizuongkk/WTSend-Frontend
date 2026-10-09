import ChangePasswordDialog from "@/components/profile/ChangePasswordDialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Bell, Shield, ShieldBan } from "lucide-react";
import { useState } from "react";

// No API behind these yet. They render disabled rather than being removed, so
// the roadmap stays visible, and rather than being left clickable, so nobody
// presses one and concludes the app is broken.
const PLANNED = [
  { label: "Cài đặt thông báo", icon: Bell, hoverClass: "hover:text-info" },
  {
    label: "Chặn & Báo cáo",
    icon: ShieldBan,
    hoverClass: "hover:text-destructive",
  },
] as const;

const PrivacySettings = () => {
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  return (
    <TooltipProvider>
      <Card className="glass-strong border-border/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="text-primary h-5 w-5" />
            Quyền riêng tư & Bảo mật
          </CardTitle>
          <CardDescription>
            Quản lý cài đặt quyền riêng tư và bảo mật của bạn
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-4">
            <Button
              variant="outline"
              className="glass-light border-border/30 hover:text-warning w-full justify-start"
              onClick={() => setChangePasswordOpen(true)}
            >
              <Shield className="mr-2 h-4 w-4" />
              Đổi mật khẩu
            </Button>

            {PLANNED.map(({ label, icon: Icon, hoverClass }) => (
              <Tooltip key={label}>
                <TooltipTrigger asChild>
                  {/* A disabled button fires no pointer events, so the tooltip
                      needs a wrapper to hang off. */}
                  <span className="block w-full">
                    <Button
                      variant="outline"
                      disabled
                      className={`glass-light border-border/30 ${hoverClass} w-full justify-start`}
                    >
                      <Icon className="mr-2 h-4 w-4" />
                      {label}
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>Sắp có</TooltipContent>
              </Tooltip>
            ))}
          </div>

          <div className="border-border/30 border-t pt-4">
            <h4 className="text-destructive mb-3 font-medium">
              Khu vực nguy hiểm
            </h4>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="block w-full">
                  <Button variant="destructive" disabled className="w-full">
                    Xoá tài khoản
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>Sắp có</TooltipContent>
            </Tooltip>
          </div>
        </CardContent>
      </Card>

      <ChangePasswordDialog
        open={changePasswordOpen}
        setOpen={setChangePasswordOpen}
      />
    </TooltipProvider>
  );
};

export default PrivacySettings;
