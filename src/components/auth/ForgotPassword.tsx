"use client";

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
import { ArrowLeft, CheckCircle2, Mail, Send } from "lucide-react";
import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import { Link } from "react-router";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const sendResetEmail = async () => {
    setIsLoading(true);
    try {
      const { message } = await authService.forgotPassword(email.trim());
      // The API answers the same way for an address with no account, so there is
      // nothing here that could reveal whether one exists.
      toast.success(message);
      setIsSubmitted(true);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const code = error.response?.data?.code;
        // 2008 is EMAIL_NOT_VERIFIED: the account exists but has never proved it
        // owns the address, so a verification link went out instead.
        if (code === 2008) {
          toast.error(
            "Tài khoản chưa xác thực email. Chúng tôi đã gửi lại email xác thực, hãy xác thực trước khi đặt lại mật khẩu.",
          );
        } else {
          toast.error(error.response?.data?.message ?? "Có lỗi xảy ra, hãy thử lại.");
        }
      }
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendResetEmail();
  };

  const handleBack = () => {
    setIsSubmitted(false);
    setEmail("");
  };

  return (
    <div className="flex h-full items-center justify-center">
      <GlassCard className="w-full max-w-md">
        {!isSubmitted ? (
          <>
            <GlassCardHeader className="space-y-2 text-center">
              <div className="mb-4 flex justify-center">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-md">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
              </div>

              <GlassCardTitle className="text-2xl font-bold tracking-tight text-foreground">
                Quên mật khẩu?
              </GlassCardTitle>

              <GlassCardDescription className="text-muted-foreground">
                Nhập email của bạn để nhận link đặt lại mật khẩu.
              </GlassCardDescription>
            </GlassCardHeader>

            <GlassCardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label
                    htmlFor="email"
                    className="text-sm font-medium text-foreground"
                  >
                    Email
                  </Label>

                  <GlassInput
                    id="email"
                    type="email"
                    placeholder="example@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    glowOnFocus
                    isLoading={isLoading}
                    className="bg-white/5"
                  />

                  <p className="text-xs text-muted-foreground">
                    Link đặt lại mật khẩu sẽ được gửi tới email này.
                  </p>
                </div>

                <GlassButton
                  type="submit"
                  variant="default"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="mr-2 h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Gửi link đặt lại mật khẩu
                    </>
                  )}
                </GlassButton>

                <button
                  type="button"
                  onClick={handleBack}
                  className="flex w-full items-center justify-center text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  <Link to="/login">Quay lại đăng nhập</Link>
                </button>
              </form>
            </GlassCardContent>
          </>
        ) : (
          <>
            <GlassCardHeader className="space-y-2 text-center">
              <div className="mb-4 flex justify-center">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-md">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                </div>
              </div>

              <GlassCardTitle className="text-2xl font-bold tracking-tight text-foreground">
                Kiểm tra email
              </GlassCardTitle>

              <GlassCardDescription className="text-muted-foreground">
                Tụi mình đã gửi link đặt lại mật khẩu tới{" "}
                <span className="font-medium text-foreground">{email}</span>
              </GlassCardDescription>
            </GlassCardHeader>

            <GlassCardContent className="space-y-6">
              <div className="rounded-xl border border-white/10 bg-white/3 p-4 backdrop-blur-md">
                <p className="text-sm text-muted-foreground">
                  Vui lòng kiểm tra email và làm theo hướng dẫn để đặt lại mật
                  khẩu. Link sẽ hết hạn sau 24 giờ.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-medium text-foreground">
                  Chưa nhận được email?
                </h3>

                <ul className="space-y-2 text-xs text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Kiểm tra thư mục spam hoặc junk</span>
                  </li>

                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Đảm bảo email bạn nhập là chính xác</span>
                  </li>

                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Thử email khác nếu tài khoản có nhiều email</span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <GlassButton
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleBack}
                >
                  Nhập email khác
                </GlassButton>

                <GlassButton
                  type="button"
                  variant="default"
                  className="w-full"
                  disabled={isLoading}
                  onClick={sendResetEmail}
                >
                  {isLoading ? (
                    <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    "Gửi lại email"
                  )}
                </GlassButton>
              </div>

              <p className="border-t border-white/10 pt-4 text-center text-xs text-muted-foreground">
                Vẫn cần hỗ trợ?{" "}
                <a
                  href="#"
                  className="text-primary transition-colors hover:text-primary/80"
                >
                  Liên hệ hỗ trợ
                </a>
              </p>
            </GlassCardContent>
          </>
        )}
      </GlassCard>
    </div>
  );
}
