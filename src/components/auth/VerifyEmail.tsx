"use client";

import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCcw,
  XCircle,
} from "lucide-react";

import { GlassButton } from "@/components/ui/glass-button";
import {
  GlassCard,
  GlassCardContent,
  GlassCardDescription,
  GlassCardHeader,
  GlassCardTitle,
} from "@/components/ui/glass-card";
import { useAuthStore } from "@/stores/useAuthStore";

type VerifyStatus = "notice" | "loading" | "success" | "error";

export default function EmailVerify() {
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const [status, setStatus] = useState<VerifyStatus>(
    token ? "loading" : "notice",
  );
  const [message, setMessage] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [isResent, setIsResent] = useState(false);

  const { verifyEmail, clearState, sendVerifyEmail, user } = useAuthStore();

  useEffect(() => {
    if (!token) return;

    const handleVerifyEmail = async () => {
      try {
        setStatus("loading");

        await verifyEmail(token);

        setStatus("success");
        setMessage("Email của bạn đã được xác minh thành công.");
      } catch (error: unknown) {
        const responseMessage = (
          error as { response?: { data?: { message?: unknown } } }
        ).response?.data?.message;

        setStatus("error");
        setMessage(
          (typeof responseMessage === "string" && responseMessage) ||
            "Liên kết xác minh đã hết hạn hoặc không hợp lệ.",
        );
      }
    };

    handleVerifyEmail();
  }, [token, verifyEmail]);

  const content = useMemo(() => {
    switch (status) {
      case "loading":
        return {
          icon: <Loader2 className="h-8 w-8 animate-spin text-primary" />,
          title: "Đang xác minh email",
          description:
            "Vui lòng chờ trong giây lát, WTSend đang kiểm tra liên kết xác minh của bạn.",
        };

      case "success":
        return {
          icon: <CheckCircle2 className="h-8 w-8 text-emerald-400" />,
          title: "Xác minh thành công",
          description:
            message || "Tài khoản của bạn đã được kích hoạt thành công.",
        };

      case "error":
        return {
          icon: <XCircle className="h-8 w-8 text-red-400" />,
          title: "Xác minh thất bại",
          description:
            message || "Liên kết xác minh đã hết hạn hoặc không hợp lệ.",
        };

      default:
        return {
          icon: <MailCheck className="h-8 w-8 text-primary" />,
          title: "Kiểm tra email của bạn",
          description: (
            <>
              Chúng tôi đã gửi một liên kết xác thực đến{" "}
              <span className="text-primary">{user?.email}</span>. Vui lòng mở
              email và nhấn vào liên kết để kích hoạt tài khoản WTSend.
            </>
          ),
        };
    }
  }, [status, message, user?.email]);

  const resendVerificationEmail = async () => {
    try {
      setIsResending(true);
      await sendVerifyEmail();
      setIsResent(true);
    } finally {
      setIsResending(false);
    }
  };

  const handleChangeAccount = () => {
    clearState();
  };

  return (
    <div className="flex h-full items-center justify-center px-4 py-14">
      <GlassCard className="w-full max-w-md">
        <GlassCardHeader className="space-y-3 text-center">
          <div className="mb-3 flex justify-center">
            <div className="relative rounded-2xl border bg-muted/60 p-4">
              {content.icon}
            </div>
          </div>

          <GlassCardTitle className="text-2xl font-bold tracking-tight text-foreground">
            {content.title}
          </GlassCardTitle>

          <GlassCardDescription className="text-muted-foreground">
            {content.description}
          </GlassCardDescription>
        </GlassCardHeader>

        <GlassCardContent className="space-y-6">
          {status === "notice" && (
            <>
              <div className="rounded-xl border bg-muted/60 p-4">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Sau khi xác thực thành công, bạn có thể quay lại ứng dụng và
                  sử dụng đầy đủ các tính năng của tài khoản.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-medium text-foreground">
                  Không thấy email?
                </h3>

                <ul className="space-y-2 text-xs text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Kiểm tra thư mục Spam, Junk hoặc Promotions.</span>
                  </li>

                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Đợi một vài phút vì email có thể đến chậm.</span>
                  </li>

                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>
                      Nếu liên kết hết hạn, hãy gửi lại email xác thực.
                    </span>
                  </li>
                </ul>
              </div>

              {isResent && (
                <div className="rounded-xl border border-primary/20 bg-primary/10 p-3 text-center text-sm text-primary">
                  Email xác thực mới đã được gửi. Vui lòng kiểm tra hộp thư của
                  bạn.
                </div>
              )}

              <GlassButton
                type="button"
                variant="primary"
                className="w-full"
                disabled={isResending}
                onClick={resendVerificationEmail}
              >
                {isResending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang gửi lại...
                  </>
                ) : (
                  <>
                    <RefreshCcw className="mr-2 h-4 w-4" />
                    Gửi lại email xác thực
                  </>
                )}
              </GlassButton>
            </>
          )}

          {status === "success" && (
            <GlassButton asChild className="w-full">
              <Link to="/login">Đăng nhập ngay</Link>
            </GlassButton>
          )}

          {status === "error" && (
            <div className="space-y-3">
              <GlassButton
                type="button"
                variant="primary"
                className="w-full"
                disabled={isResending}
                onClick={resendVerificationEmail}
              >
                {isResending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang gửi lại...
                  </>
                ) : (
                  <>
                    <RefreshCcw className="mr-2 h-4 w-4" />
                    Gửi lại email xác thực
                  </>
                )}
              </GlassButton>

              {isResent && (
                <div className="rounded-xl border border-primary/20 bg-primary/10 p-3 text-center text-sm text-primary">
                  Email xác thực mới đã được gửi.
                </div>
              )}
            </div>
          )}

          <Link
            to="/login"
            onClick={handleChangeAccount}
            className="flex w-full items-center justify-center text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Đăng nhập bằng tài khoản khác
          </Link>

          <p className="border-t pt-4 text-center text-xs text-muted-foreground">
            Bạn cần xác thực email để bảo vệ tài khoản và đảm bảo có thể khôi
            phục quyền truy cập khi cần.
          </p>
        </GlassCardContent>
      </GlassCard>
    </div>
  );
}
