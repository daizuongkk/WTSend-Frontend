"use client";

import { authService } from "@/services/authService";
import { GlassButton } from "@/components/ui/glass-button";
import {
  GlassCard,
  GlassCardContent,
  GlassCardDescription,
  GlassCardHeader,
  GlassCardTitle,
} from "@/components/ui/glass-card";
import { GlassInput } from "@/components/ui/glass-input";
import { Label } from "@/components/ui/label";
import axios from "axios";
import { KeyRound } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";

// Mirrors the backend policy on SignUpRequest, ChangePasswordRequest and
// ResetPasswordRequest. Checked here only to fail fast -- the server is what
// actually enforces it.
const PASSWORD_POLICY =
  /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\|,.<>/?]).*$/;

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 8 || password.length > 64) {
      toast.error("Mật khẩu phải từ 8 đến 64 ký tự.");
      return;
    }
    if (!PASSWORD_POLICY.test(password)) {
      toast.error(
        "Mật khẩu cần ít nhất một chữ số, một chữ thường, một chữ hoa và một ký tự đặc biệt.",
      );
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Hai mật khẩu không khớp.");
      return;
    }

    setIsLoading(true);
    try {
      const { message } = await authService.resetPassword(token, password);
      toast.success(message);
      // Resetting revokes every session, so there is nothing to return to but
      // the login form.
      navigate("/login", { replace: true });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ??
            "Liên kết không hợp lệ hoặc đã hết hạn.",
        );
      }
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // A link that arrived without a token cannot be completed, so say so rather
  // than letting someone fill the form in first.
  if (!token) {
    return (
      <GlassCard className="w-full max-w-md">
        <GlassCardHeader>
          <GlassCardTitle>Liên kết không hợp lệ</GlassCardTitle>
          <GlassCardDescription>
            Liên kết đặt lại mật khẩu thiếu mã xác nhận. Hãy yêu cầu một liên kết
            mới.
          </GlassCardDescription>
        </GlassCardHeader>
        <GlassCardContent>
          <Link to="/forgot-password">
            <GlassButton className="w-full">Yêu cầu liên kết mới</GlassButton>
          </Link>
        </GlassCardContent>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="w-full max-w-md">
      <GlassCardHeader>
        <GlassCardTitle className="flex items-center gap-2">
          <KeyRound className="size-5" />
          Đặt lại mật khẩu
        </GlassCardTitle>
        <GlassCardDescription>
          Nhập mật khẩu mới. Mọi thiết bị đang đăng nhập sẽ bị đăng xuất.
        </GlassCardDescription>
      </GlassCardHeader>
      <GlassCardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Mật khẩu mới</Label>
            <GlassInput
              id="password"
              type="password"
              autoComplete="new-password"
              glowOnFocus
              className="bg-white/5"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              isLoading={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Nhập lại mật khẩu</Label>
            <GlassInput
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              glowOnFocus
              className="bg-white/5"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <GlassButton type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Đang xử lý..." : "Đặt lại mật khẩu"}
          </GlassButton>

          <Link
            to="/login"
            className="text-muted-foreground hover:text-foreground block text-center text-sm"
          >
            Quay lại đăng nhập
          </Link>
        </form>
      </GlassCardContent>
    </GlassCard>
  );
}
