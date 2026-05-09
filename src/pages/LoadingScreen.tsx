// src/components/LoadingScreen.tsx
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const BRAND = "WTSend";

const LoadingScreen = () => {
  const [charCount, setCharCount] = useState(0);
  const [progress, setProgress] = useState(0);

  // hiện chữ nhanh hơn
  useEffect(() => {
    if (charCount < BRAND.length) {
      const t = setTimeout(() => setCharCount((c) => c + 1), 55);
      return () => clearTimeout(t);
    }
  }, [charCount]);

  // loading ~1s
  useEffect(() => {
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = now - start;
      const next = Math.min((elapsed / 1000) * 100, 100);

      setProgress(next);

      if (next < 100) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background">
      {/* Background glow */}
      <div className="absolute left-1/2 top-1/2 h-125 w-125 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-500/10 blur-3xl" />

      {/* Logo */}
      <div className="relative mb-10 flex items-baseline gap-0.5 overflow-visible px-4 py-2">
        {BRAND.split("").map((char, i) => {
          const isUppercase =
            char === char.toUpperCase() && char !== char.toLowerCase();

          return (
            <span
              key={i}
              className={cn(
                "relative inline-block",
                "bg-clip-text text-transparent",
                "font-luxury font-extrabold italic",
                "leading-[1.15] tracking-[-0.045em]",
                "transition-all duration-700 ease-[cubic-bezier(.19,1,.22,1)]",
                "select-none",
                isUppercase
                  ? "text-[5.8rem] md:text-[6.5rem]"
                  : "text-[4.7rem] md:text-[5.2rem]",
                i < charCount
                  ? "translate-y-0 scale-100 opacity-100 blur-0"
                  : "translate-y-5 scale-90 opacity-0 blur-md",
              )}
              style={{
                transitionDelay: `${i * 45}ms`,
                background: `
            linear-gradient(
              135deg,
              hsl(${255 + i * 8}, 92%, 70%) 0%,
              hsl(${285 + i * 6}, 100%, 72%) 45%,
              hsl(${320 + i * 5}, 100%, 78%) 100%
            )
          `,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: "drop-shadow(0 0 12px rgba(168,85,247,.22))",
              }}
            >
              {char}
            </span>
          );
        })}
      </div>

      {/* Progress */}
      <div className="relative w-56">
        <div className="h-1 overflow-hidden rounded-full bg-white/10 backdrop-blur">
          <div
            className="h-full rounded-full"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg,#8b5cf6 0%,#d946ef 50%,#f472b6 100%)",
              boxShadow: "0 0 18px rgba(217,70,239,.55)",
            }}
          />
        </div>

        <div className="mt-3 text-center font-mono text-xs tracking-[0.25em] text-muted-foreground">
          {Math.floor(progress)}%
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
