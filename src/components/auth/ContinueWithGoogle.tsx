import { useAuthStore } from "@/stores/useAuthStore";
import { useGoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import { toast } from "sonner";
import { GlassButton } from "../ui/glass-button";
import { cn } from "@/lib/utils";

interface Props {
  className?: string;
}

const ContinueWithGoogle = ({ className }: Props) => {
  const { googleLogin } = useAuthStore();

  const [isGoogleOpen, setIsGoogleOpen] = useState(false);
  const googleAuth = useGoogleLogin({
    onSuccess: async (credentialResponse) => {
      try {
        await googleLogin(credentialResponse.code);
      } catch (error) {
        console.error("Lỗi khi đăng nhập Google:", error);
      } finally {
        // Reset here as well as in the two error callbacks. Neither of those
        // fires when Google succeeds and the token exchange then fails, so the
        // button stayed disabled with no way back except a reload.
        setIsGoogleOpen(false);
      }
    },

    onError: (error) => {
      console.error("Lỗi khi googleAuth:", error);
      toast.error("Đăng nhập thất bại!");
      setIsGoogleOpen(false);
    },

    onNonOAuthError: (error) => {
      console.log("Người dùng đóng popup", error);
      toast.error("Đăng nhập thất bại!");
      setIsGoogleOpen(false);
    },
    flow: "auth-code",
  });

  const onClick = () => {
    setIsGoogleOpen(true);
    googleAuth();
  };
  return (
    <GlassButton
      variant="outline"
      className={cn(
        "h-11 w-full justify-center px-4",
        "text-sm font-medium",
        className,
      )}
      type="button"
      onClick={onClick}
      disabled={isGoogleOpen}
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
        <path
          d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
          fill="currentColor"
        />
      </svg>
      Continue with Google
    </GlassButton>
  );
};

export default ContinueWithGoogle;
