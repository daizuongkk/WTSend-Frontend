import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

const glassButtonVariants = cva(
  cn(
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap",
    "rounded-xl cursor-pointer select-none",
    "text-sm font-semibold",

    // animation
    "transition-[transform,box-shadow,background-color,border-color,color,opacity]",
    "duration-300 ease-out",

    // focus
    "focus-visible:outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring/30",
    "focus-visible:ring-offset-2 focus-visible:ring-offset-background",

    // disabled
    "disabled:pointer-events-none disabled:opacity-50",

    // interaction
    "hover: hover:scale-[1.01]",
    "active:translate-y-0 active:scale-[0.99]",

    // icons
    "[&_svg]:pointer-events-none",
    "[&_svg]:size-4",
    "[&_svg]:shrink-0",
  ),
  {
    variants: {
      variant: {
        default: cn(
          "glass-subtle text-foreground",
          "border border-[var(--glass-border-subtle)]",
          "hover:bg-[var(--glass-bg)]",
          "hover:border-[var(--glass-border)]",
          "hover:shadow-[var(--glass-shadow-sm)]",
        ),

        primary: cn(
          "bg-gradient-primary text-primary-foreground",
          "border border-white/15",
          "backdrop-blur-xl",

          // softer shadow
          "shadow-[var(--glass-shadow-sm),var(--glass-inset-highlight)]",
          "hover:shadow-[var(--glass-shadow-md),var(--glass-inset-highlight)]",

          // softer hover
          "hover:brightness-[1.03]",

          // shimmer
          "before:absolute before:inset-0 before:rounded-xl",
          "before:bg-[var(--glass-shimmer)]",
          "before:opacity-40",
          "before:pointer-events-none",
        ),

        outline: cn(
          "bg-[var(--glass-bg-subtle)]",
          "text-foreground",
          "backdrop-blur-xl",

          "border border-[var(--glass-border-subtle)]",

          "shadow-[var(--glass-shadow-sm)]",

          "hover:bg-[var(--glass-bg)]",
          "hover:border-[var(--glass-border)]",
        ),

        ghost: cn(
          "bg-transparent text-muted-foreground",

          "hover:bg-[var(--glass-bg-subtle)]",
          "hover:text-foreground",
        ),

        destructive: cn(
          "bg-destructive/80",
          "text-destructive-foreground",

          "border border-white/10",
          "backdrop-blur-xl",

          "shadow-[0_4px_16px_hsl(var(--destructive)/0.18)]",
          "hover:shadow-[0_8px_24px_hsl(var(--destructive)/0.22)]",

          "hover:bg-destructive/90",

          "before:absolute before:inset-0 before:rounded-xl",
          "before:bg-[var(--glass-shimmer)]",
          "before:opacity-30",
          "before:pointer-events-none",
        ),
      },

      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-2xl px-6 text-base",
        icon: "h-10 w-10 p-0",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface GlassButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof glassButtonVariants> {
  glowEffect?: boolean;
  asChild?: boolean;
}

const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    {
      className,
      variant,
      size,
      glowEffect = false,
      asChild = false,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";

    return (
      <div className="group relative inline-block">
        {glowEffect && (
          <div
            className={cn(
              "absolute -inset-0.5 rounded-xl blur-md",
              "bg-gradient-primary",
              "opacity-0",

              // softer glow
              "transition-opacity duration-300 ease-out",
              "group-hover:opacity-15",
              "group-focus-within:opacity-20",
            )}
          />
        )}

        <Comp
          ref={ref}
          className={cn(
            glassButtonVariants({
              variant,
              size,
            }),
            className,
          )}
          {...props}
        >
          <span className="relative z-10 flex items-center gap-2">
            {children}
          </span>
        </Comp>
      </div>
    );
  },
);

GlassButton.displayName = "GlassButton";

export { GlassButton, glassButtonVariants };
