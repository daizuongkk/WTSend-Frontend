import * as React from "react";
import { Check, EyeIcon, EyeOffIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  glowOnFocus?: boolean;
  isValid?: boolean;
  isLoading?: boolean;
}

const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  (
    { className, type, isValid, isLoading, glowOnFocus = true, ...props },
    ref,
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);

    const isPassword = type === "password";
    const isInvalid = Boolean(props["aria-invalid"]);
    const hasRightIcon = isLoading || isValid || isPassword;

    return (
      <div className="group relative">
        {glowOnFocus && (
          <div
            className={cn(
              "pointer-events-none absolute -inset-0.5 rounded-xl blur-md",
              "bg-gradient-primary opacity-0",
              "transition-opacity duration-300 ease-out",
              "group-focus-within:opacity-15",
              isInvalid && "group-focus-within:opacity-10",
              isValid && !isInvalid && "group-focus-within:opacity-10",
            )}
          />
        )}

        <input
          ref={ref}
          type={isPassword ? (showPassword ? "text" : "password") : type}
          className={cn(
            "relative flex h-10 w-full rounded-xl px-4 py-2 text-sm",
            hasRightIcon && "pr-10",

            // glass
            "bg-[var(--glass-bg-subtle)]",
            "backdrop-blur-xl",
            "border border-[var(--glass-border-subtle)]",
            "text-foreground",
            "placeholder:text-muted-foreground/70",

            // soft shadow
            "shadow-[var(--glass-shadow-sm),var(--glass-inset-highlight)]",

            // animation
            "transition-[border-color,box-shadow,background-color,transform]",
            "duration-300 ease-out",

            // focus
            "focus:outline-none",
            "focus:bg-[var(--glass-bg)]",
            "focus:border-[var(--glass-border)]",
            "focus:shadow-[var(--glass-shadow-md),var(--glass-inset-highlight)]",

            // disabled
            "disabled:cursor-not-allowed disabled:opacity-50",

            // file
            "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",

            // invalid - dịu hơn
            isInvalid &&
              cn(
                "border-destructive/60",
                "bg-destructive/10",
                "shadow-[0_0_0_3px_hsl(var(--destructive)/0.10),var(--glass-inset-highlight)]",
                "focus:border-destructive/70",
                "focus:shadow-[0_0_0_3px_hsl(var(--destructive)/0.14),var(--glass-inset-highlight)]",
              ),

            // valid - dịu hơn
            isValid &&
              !isInvalid &&
              cn(
                "border-emerald-500/50",
                "bg-emerald-500/10",
                "shadow-[0_0_0_3px_rgb(16_185_129/0.10),var(--glass-inset-highlight)]",
                "focus:border-emerald-500/60",
                "focus:shadow-[0_0_0_3px_rgb(16_185_129/0.14),var(--glass-inset-highlight)]",
              ),

            className,
          )}
          {...props}
        />

        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}

        {isValid && !isInvalid && !isLoading && !isPassword && (
          <Check className="absolute right-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-emerald-500 animate-in fade-in zoom-in-75 duration-200" />
        )}

        {isPassword && !isLoading && (
          <button
            tabIndex={-1}
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className={cn(
              "absolute right-3 top-1/2 z-10 -translate-y-1/2",
              "text-muted-foreground",
              "transition-colors duration-200",
              "hover:text-foreground",
            )}
          >
            {showPassword ? <EyeIcon size={18} /> : <EyeOffIcon size={18} />}
          </button>
        )}
      </div>
    );
  },
);

GlassInput.displayName = "GlassInput";

export { GlassInput };
