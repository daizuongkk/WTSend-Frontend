import { cn } from "@/lib/utils";
import { GlassButton } from "../ui/glass-button";

interface Props {
  className?: string;
}

const ContinueWithFacebook = ({ className }: Props) => {
  return (
    <GlassButton
      variant="outline"
      type="button"
      className={cn(
        "h-11 w-full justify-center px-4",
        "text-sm font-medium",
        className,
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M14 13.5H16.5L17.5 9.5H14V7.5C14 6.47062 14 5.5 16 5.5H17.5V2.1401C17.1743 2.09685 15.943 2 14.6429 2C11.9284 2 10 3.65686 10 6.69971V9.5H7V13.5H10V22H14V13.5Z"></path>
      </svg>
      Continue with Facebook
    </GlassButton>
  );
};

export default ContinueWithFacebook;
