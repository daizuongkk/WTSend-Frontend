import { useEffect, useState } from "react";
import { Github, Code2, Server, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const BRAND = "WTSend";

// Thay bằng link repository thực tế
const FRONTEND_REPO = "YOUR_FRONTEND_REPOSITORY_URL";
const BACKEND_REPO = "YOUR_BACKEND_REPOSITORY_URL";

const repositories = [
  {
    title: "Frontend",
    description: "User interface & client-side application",
    icon: Code2,
    url: FRONTEND_REPO,
  },
  {
    title: "Backend",
    description: "REST API & real-time messaging services",
    icon: Server,
    url: BACKEND_REPO,
  },
];

export default function WTSendLanding() {
  const [charCount, setCharCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);

  // Brand typewriter animation
  useEffect(() => {
    if (charCount >= BRAND.length) return;

    const timer = window.setTimeout(() => {
      setCharCount((count) => count + 1);
    }, 55);

    return () => window.clearTimeout(timer);
  }, [charCount]);

  // Loading progress animation
  useEffect(() => {
    const start = performance.now();
    let frameId = 0;

    const animate = (now: number) => {
      const next = Math.min(((now - start) / 1000) * 100, 100);

      setProgress(next);

      if (next < 100) {
        frameId = requestAnimationFrame(animate);
      } else {
        setLoading(false);
      }
    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <main
      className={cn(
        "relative flex min-h-screen flex-col items-center justify-center",
        "overflow-hidden px-5 py-16",
        "bg-background text-foreground transition-colors duration-300",
      )}
    >
      {/* Background glow */}
      <div
        className={cn(
          "pointer-events-none absolute left-1/2 top-1/2",
          "h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2",
          "rounded-full bg-fuchsia-500/10 blur-[120px]",
        )}
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center">
        {/* Brand animation */}
        <div className="mb-5 flex items-baseline justify-center gap-0.5 overflow-visible px-4 py-2">
          {BRAND.split("").map((char, i) => {
            const isUppercase =
              char === char.toUpperCase() && char !== char.toLowerCase();

            return (
              <span
                key={i}
                className={cn(
                  "inline-block bg-clip-text font-extrabold italic leading-[1.15]",
                  "tracking-[-0.045em] text-transparent select-none",
                  "transition-all duration-700 ease-[cubic-bezier(.19,1,.22,1)]",
                  isUppercase
                    ? "text-[3.7rem] sm:text-[5.5rem] md:text-[6.5rem]"
                    : "text-[3rem] sm:text-[4.5rem] md:text-[5.2rem]",
                  i < charCount
                    ? "translate-y-0 scale-100 opacity-100 blur-0"
                    : "translate-y-5 scale-90 opacity-0 blur-md",
                )}
                style={{
                  transitionDelay: `${i * 45}ms`,
                  backgroundImage: `linear-gradient(
                    135deg,
                    hsl(${255 + i * 8}, 92%, 70%) 0%,
                    hsl(${285 + i * 6}, 100%, 72%) 45%,
                    hsl(${320 + i * 5}, 100%, 78%) 100%
                  )`,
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

        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Real-time messaging platform
        </p>

        <h1 className="max-w-xl text-center text-2xl font-semibold tracking-tight sm:text-4xl">
          Connect. Chat.{" "}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-300 bg-clip-text text-transparent">
            Instantly.
          </span>
        </h1>

        <p className="mt-4 max-w-md text-center text-sm leading-7 text-muted-foreground sm:text-base">
          A real-time messaging platform built for seamless communication,
          secure authentication, and instant delivery.
        </p>

        {/* Loading progress */}
        <div
          className={cn(
            "mt-8 w-56 transition-all duration-500",
            loading ? "opacity-100" : "pointer-events-none opacity-0",
          )}
          aria-hidden={!loading}
        >
          <div className="h-1 overflow-hidden rounded-full bg-muted">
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

          <p className="mt-3 text-center font-mono text-xs tracking-[0.25em] text-muted-foreground">
            {Math.floor(progress)}%
          </p>
        </div>

        {/* Repository links */}
        <section
          className={cn(
            "mt-10 w-full transition-all duration-700",
            loading
              ? "pointer-events-none translate-y-4 opacity-0"
              : "translate-y-0 opacity-100",
          )}
          aria-label="Project repositories"
          aria-hidden={loading}
        >
          <p className="mb-5 text-center text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
            Explore the source code
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {repositories.map((repo) => {
              const Icon = repo.icon;

              return (
                <a
                  key={repo.title}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Explore WTSend ${repo.title} repository`}
                  className={cn(
                    "group rounded-2xl border border-border",
                    "bg-card p-5 text-left text-card-foreground",
                    "transition-all duration-300 hover:-translate-y-1",
                    "hover:border-primary/50 hover:bg-accent/50",
                    "focus-visible:outline-none focus-visible:ring-2",
                    "focus-visible:ring-ring",
                  )}
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div
                      className={cn(
                        "flex h-11 w-11 items-center justify-center",
                        "rounded-xl border border-primary/20",
                        "bg-primary/10 text-primary",
                        "transition-colors group-hover:bg-primary/20",
                      )}
                    >
                      <Icon size={21} />
                    </div>

                    <ArrowUpRight
                      size={19}
                      className={cn(
                        "text-muted-foreground transition-all",
                        "group-hover:-translate-y-1 group-hover:translate-x-1",
                        "group-hover:text-primary",
                      )}
                    />
                  </div>

                  <h2 className="text-lg font-semibold">{repo.title}</h2>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {repo.description}
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-sm font-medium text-primary">
                    <Github size={16} />
                    View repository
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        <footer className="mt-12 text-center text-xs text-muted-foreground">
          Built with passion · WTSend
        </footer>
      </div>
    </main>
  );
}
