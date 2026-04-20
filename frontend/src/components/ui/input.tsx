import * as React from "react";
import { cn } from "@/lib/utils";
import { Check, EyeIcon, EyeOffIcon, Loader2 } from "lucide-react";

interface InputProps extends React.ComponentProps<"input"> {
  isValid?: boolean;
  isLoading?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, isValid, isLoading, ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);

    const isPassword = type === "password";

    return (
      <div className="relative group">
        <input
          ref={ref}
          type={isPassword ? (showPassword ? "text" : "password") : type}
          className={cn(
            "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
            "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",

            // invalid
            props["aria-invalid"] &&
              "border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-950/30",

            // valid
            isValid &&
              !props["aria-invalid"] &&
              "border-green-500 focus-visible:ring-green-500 bg-green-50 dark:bg-green-950/30",

            className,
          )}
          {...props}
        />

        {/* Loading spinner */}
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
        )}

        {/* Success check */}
        {isValid && !props["aria-invalid"] && !isLoading && !isPassword && (
          <Check className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 w-4 h-4 scale-100 animate-in fade-in zoom-in-75 duration-200" />
        )}

        {/* Password toggle */}
        {isPassword && !isLoading && (
          <button
            tabIndex={-1}
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
          >
            {showPassword ? <EyeIcon size={18} /> : <EyeOffIcon size={18} />}
          </button>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
export { Input };
