import { GalleryVerticalEnd } from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { zodResolver } from "@hookform/resolvers/zod";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import z from "zod";

import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "../ui/field";

import { GlassButton } from "../ui/glass-button";
import { GlassInput } from "../ui/glass-input";
import { Spinner } from "../ui/spinner";
import ContinueWithFacebook from "./ContinueWithFacebook";
import ContinueWithGoogle from "./ContinueWithGoogle";

const signInSchema = z.object({
  email: z.email("Email không hợp lệ"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu của bạn"),
});

type signInFormValues = z.infer<typeof signInSchema>;

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors, dirtyFields },
  } = useForm<signInFormValues>({
    resolver: zodResolver(signInSchema),
    mode: "onChange",
  });

  const onSubmit = async (data: signInFormValues) => {
    const { email, password } = data;

    await login(email, password);

    // Read the store after the await, not the `user` captured at render: that
    // one still holds whatever was there before logging in. And return, because
    // without it the redirect below ran as well and always won.
    const signedIn = useAuthStore.getState().user;
    if (!signedIn) return;

    navigate(signedIn.emailVerified ? "/" : "/email-verify", { replace: true });
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup className={cn("gap-2")}>
          <div className="flex flex-col items-center gap-2 text-center">
            <a
              href="#"
              className="flex flex-col items-center gap-2 font-medium"
            >
              <div className="flex size-8 items-center justify-center rounded-md">
                <GalleryVerticalEnd className="size-6" />
              </div>
              <span className="sr-only">Acme Inc.</span>
            </a>
            <h1 className="text-xl font-bold">Welcome to WTSend.</h1>
            <FieldDescription>
              Already have an account? <Link to="/register">Đăng ký</Link>
            </FieldDescription>
          </div>
          <Field className="gap-2">
            <FieldLabel htmlFor="email" className="text-sm font-medium">
              Email
            </FieldLabel>

            <GlassInput
              id="email"
              type="text"
              placeholder="example@email.com"
              autoComplete="email"
              glowOnFocus={true}
              isLoading={isSubmitting}
              className="bg-white/5"
              isValid={!errors.email && dirtyFields.email}
              {...register("email")}
            />

            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </Field>

          {/* Password */}
          <Field className="gap-2">
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="password" className="text-sm font-medium">
                Mật khẩu
              </FieldLabel>

              <button
                type="button"
                className="text-xs text-muted-foreground hover:text-primary transition-colors"
                tabIndex={-1}
              >
                <Link to="/forgot-password" tabIndex={-1}>
                  Quên mật khẩu?
                </Link>
              </button>
            </div>

            <GlassInput
              id="password"
              type="password"
              placeholder="Nhập mật khẩu..."
              autoComplete="current-password"
              glowOnFocus={true}
              isLoading={isSubmitting}
              // isValid={!errors.password && dirtyFields.password}
              // className={cn(
              //   "h-11 rounded-xl",
              //   "border-border/50 bg-background",
              //   "transition-all duration-200",
              // )}
              //   "focus-visible:ring-2 focus-visible:ring-primary/20",
              //   "focus-visible:border-primary/40",
              // " text-white text-sm bg-black/20 border border-white/50 backdrop-blur-sm rounded-lg shadow-[inset_0_1px_0px_rgba(255,255,255,0.75),0_0_9px_rgba(0,0,0,0.2),0_3px_8px_rgba(0,0,0,0.15)] placeholder:text-white/70 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-300 relative before:absolute before:inset-0 before:rounded-lg before:bg-linear-to-br before:from-white/60 before:via-transparent before:to-transparent before:opacity-70 before:pointer-events-none after:absolute after:inset-0 after:rounded-lg after:bg-linear-to-tl after:from-white/30 after:via-transparent after:to-transparent after:opacity-50 after:pointer-events-none",
              // )}
              {...register("password")}
            />

            {errors.password && (
              <p className="text-sm text-destructive">
                {errors.password.message}
              </p>
            )}
          </Field>

          {/* Submit */}
          <Field className="pt-2">
            <GlassButton
              variant="default"
              disabled={isSubmitting}
              type="submit"
              className="w-full active:scale0-105 hover:scale-100"

              // className="h-11 inline-flex items-center justify-center  align-middle select-none font-sans text-center px-4 py-2 text-white text-sm font-medium rounded-lg bg-white/2.5 border-white/10 backdrop-blur-sm shadow-[inset_0_1px_0px_rgba(255,255,255,0.75),0_0_9px_rgba(0,0,0,0.2),0_3px_8px_rgba(0,0,0,0.15)] hover:bg-white/30 transition-all duration-300 before:absolute before:inset-0 before:rounded-lg before:bg-linear-to-br before:from-white/60 before:via-transparent before:to-transparent before:opacity-70 before:pointer-events-none after:absolute after:inset-0 after:rounded-lg after:bg-linear-to-tl after:from-white/30 after:via-transparent after:to-transparent after:opacity-50 after:pointer-events-none antialiased"
            >
              {isSubmitting ? (
                <Spinner className="animate-spin" />
              ) : (
                "Đăng Nhập"
              )}
            </GlassButton>
          </Field>
          <FieldSeparator>Or</FieldSeparator>
          <Field className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex min-w-0 [&>div]:w-full [&_button]:w-full">
              <ContinueWithFacebook />
            </div>

            <div className="flex min-w-0 [&>div]:w-full [&_button]:w-full">
              <GoogleOAuthProvider
                clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}
              >
                <ContinueWithGoogle />
              </GoogleOAuthProvider>
            </div>
          </Field>
        </FieldGroup>
      </form>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </div>
  );
}
