import { GalleryVerticalEnd } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { zodResolver } from "@hookform/resolvers/zod";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { z } from "zod";
import { AnimatedFieldError } from "../ui/animated-field-errors";
import ContinueWithFacebook from "./ContinueWithFacebook";
import GoogleAuth from "./ContinueWithGoogle";
import { GlassInput } from "../ui/glass-input";
import { GlassButton } from "../ui/glass-button";
import ContinueWithGoogle from "./ContinueWithGoogle";

const signUpSchema = z
  .object({
    firstName: z.string().min(1, "Vui lòng nhập tên"),
    lastName: z.string().min(1, "Vui lòng nhập họ"),
    email: z.email("Địa chỉ email không hợp lệ"),
    username: z
      .string()
      .min(8, "Tên người dùng phải chứa ít nhất 8 ký tự")
      .max(20, "Tên người dùng phải có tối đa 32 ký tự")
      .regex(/^[a-zA-Z0-9_]+$/, "Tên người dùng chứa ký tự không hợp lệ"),
    password: z
      .string()
      .min(8, "Mật khẩu phải chứa ít nhất 8 ký tự")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        "Mật khẩu phải có chữ hoa, chữ thường, số và ký tự đặc biệt",
      ),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu không khớp",
    path: ["confirmPassword"],
  });

type SignUpFormValues = z.infer<typeof signUpSchema>;

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate();
  const { register: signUp } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    mode: "onChange",
  });

  const onSubmit = async (data: SignUpFormValues) => {
    const { username, password, email, firstName, lastName } = data;

    try {
      await signUp(username, password, email, firstName, lastName);
      navigate("/signin");
    } catch (e) {
      console.error(e);
    }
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
              Already have an account? <Link to="/signin">Sign in</Link>
            </FieldDescription>
          </div>
          <Field className="grid gap-x-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="firstname">First Name</FieldLabel>
              <GlassInput
                id="firstname"
                type="text"
                placeholder="First Name"
                aria-invalid={!!errors.firstName}
                {...register("firstName")}
                isValid={!errors.firstName && dirtyFields.firstName}
              />
              <AnimatedFieldError message={errors.firstName?.message} />
            </Field>
            <Field>
              <FieldLabel htmlFor="lastname">Last Name</FieldLabel>
              <GlassInput
                id="lastname"
                type="text"
                placeholder="Last Name"
                aria-invalid={!!errors.lastName}
                {...register("lastName")}
                isValid={!errors.lastName && dirtyFields.lastName}
              />
              <AnimatedFieldError message={errors.lastName?.message} />
            </Field>
          </Field>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <GlassInput
              id="email"
              type="email"
              placeholder="m@example.com"
              aria-invalid={!!errors.email}
              {...register("email")}
              isValid={!errors.email && dirtyFields.email}
            />
            <AnimatedFieldError message={errors.email?.message} />
          </Field>
          <Field>
            <FieldLabel htmlFor="username">Username</FieldLabel>
            <GlassInput
              id="username"
              type="text"
              placeholder="username"
              autoComplete="username"
              {...register("username")}
              aria-invalid={!!errors.username}
              isValid={!errors.username && dirtyFields.username}
            />{" "}
            <AnimatedFieldError message={errors.username?.message} />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <GlassInput
              id="password"
              type="password"
              placeholder="password"
              autoComplete="new-password"
              {...register("password")}
              aria-invalid={!!errors.password}
              isValid={!errors.password && dirtyFields.password}
            />{" "}
            <AnimatedFieldError message={errors.password?.message} />
          </Field>
          <Field>
            <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>{" "}
            <GlassInput
              id="confirm-password"
              type="password"
              placeholder="confirm password"
              autoComplete="new-password"
              {...register("confirmPassword")}
              aria-invalid={!!errors.confirmPassword}
              isValid={!errors.confirmPassword && dirtyFields.confirmPassword}
            />
            <AnimatedFieldError message={errors.confirmPassword?.message} />
          </Field>

          <Field className={cn("pt-4")}>
            <GlassButton
              className="w-full active:scale0-105 hover:scale-100"
              type="submit"
              disabled={isSubmitting}
            >
              Create Account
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
