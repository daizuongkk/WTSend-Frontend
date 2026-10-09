import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { userService } from "@/services/userService";
import { useAuthStore } from "@/stores/useAuthStore";
import axios from "axios";
import { useState } from "react";
import { toast } from "sonner";

// Mirrors the backend policy shared by SignUpRequest, ChangePasswordRequest and
// ResetPasswordRequest. Checked here to fail fast; the server enforces it.
const PASSWORD_POLICY =
  /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\|,.<>/?]).*$/;

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const ChangePasswordDialog = ({ open, setOpen }: Props) => {
  const { setAccessToken } = useAuthStore();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const reset = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 8 || newPassword.length > 64) {
      toast.error("Mật khẩu phải từ 8 đến 64 ký tự.");
      return;
    }
    if (!PASSWORD_POLICY.test(newPassword)) {
      toast.error(
        "Mật khẩu cần ít nhất một chữ số, một chữ thường, một chữ hoa và một ký tự đặc biệt.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Hai mật khẩu không khớp.");
      return;
    }

    setIsLoading(true);
    try {
      // The response carries a fresh pair: changing the password revokes every
      // refresh token, this device's included, so the new access token has to
      // replace the one in the store or the session dies at the next refresh.
      const { accessToken } = await userService.changePassword(
        currentPassword,
        newPassword,
      );
      setAccessToken(accessToken);

      toast.success(
        "Đổi mật khẩu thành công. Các thiết bị khác đã bị đăng xuất.",
      );
      reset();
      setOpen(false);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ?? "Có lỗi xảy ra, hãy thử lại.",
        );
      }
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        setOpen(next);
      }}
    >
      <DialogContent className="glass-strong border-border/30 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Đổi mật khẩu</DialogTitle>
          <DialogDescription>
            Sau khi đổi, mọi thiết bị khác sẽ bị đăng xuất. Thiết bị này vẫn đăng
            nhập.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Mật khẩu hiện tại</Label>
            <Input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              className="glass-light border-border/30"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">Mật khẩu mới</Label>
            <Input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              className="glass-light border-border/30"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Nhập lại mật khẩu mới</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              className="glass-light border-border/30"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Huỷ
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Đang đổi..." : "Đổi mật khẩu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ChangePasswordDialog;
