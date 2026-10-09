import { facebookAppId, loginWithFacebook } from "@/lib/facebookSdk";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { GlassButton } from "../ui/glass-button";

interface Props {
  className?: string;
}

const FacebookIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M14 13.5H16.5L17.5 9.5H14V7.5C14 6.47062 14 5.5 16 5.5H17.5V2.1401C17.1743 2.09685 15.943 2 14.6429 2C11.9284 2 10 3.65686 10 6.69971V9.5H7V13.5H10V22H14V13.5Z"></path>
  </svg>
);

const ContinueWithFacebook = ({ className }: Props) => {
  const { facebookLogin } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);

  const buttonClass = cn(
    "h-11 w-full justify-center px-4",
    "text-sm font-medium",
    className,
  );

  const onClick = async () => {
    setIsOpen(true);
    try {
      const accessToken = await loginWithFacebook();
      await facebookLogin(accessToken);
    } catch (error) {
      // Closing the dialog lands here too, which is not worth a toast.
      console.error("Lỗi khi đăng nhập Facebook:", error);
    } finally {
      setIsOpen(false);
    }
  };

  // Without an app id the SDK cannot initialise, so the button would open a
  // dialog that fails. Disabled and labelled instead of silently broken.
  if (!facebookAppId) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="block w-full">
              <GlassButton
                variant="outline"
                type="button"
                disabled
                className={buttonClass}
              >
                <FacebookIcon />
                Continue with Facebook
              </GlassButton>
            </span>
          </TooltipTrigger>
          <TooltipContent>Chưa cấu hình VITE_FACEBOOK_APP_ID</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <GlassButton
      variant="outline"
      type="button"
      onClick={onClick}
      disabled={isOpen}
      className={buttonClass}
    >
      <FacebookIcon />
      Continue with Facebook
    </GlassButton>
  );
};

export default ContinueWithFacebook;
