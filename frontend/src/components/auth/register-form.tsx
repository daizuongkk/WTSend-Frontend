import { GalleryVerticalEnd } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatedFieldError } from "../ui/animated-field-errors";
import { useAuthStore } from "@/stores/useAuthStore";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

const signUpSchema = z
  .object({
    firstName: z.string().min(1, "Please enter first name"),
    lastName: z.string().min(1, "Please enter lastname"),
    email: z.email("Invalid email address"),
    username: z
      .string()
      .min(8, "Username must contains at least 8 characters")
      .max(20, "Username must have a maximum of 32 characters")
      .regex(/^[a-zA-Z0-9_]+$/, "Username contains invalid characters"),
    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        "Password must contain uppercase, lowercase, number and special character",
      ),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignUpFormValues = z.infer<typeof signUpSchema>;

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate();
  const { signUp } = useAuthStore();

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
    } catch (e) {}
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
              <Input
                id="firstname"
                type="text"
                placeholder="First Name"
                className="pr-20 h-9 bg-white border-border/50 focus:border-primary/50 transition-smooth resize-none"
                aria-invalid={!!errors.firstName}
                {...register("firstName")}
                isValid={!errors.firstName && dirtyFields.firstName}
              />
              <AnimatedFieldError message={errors.firstName?.message} />
            </Field>
            <Field>
              <FieldLabel htmlFor="lastname">Last Name</FieldLabel>
              <Input
                id="lastname"
                type="text"
                placeholder="Last Name"
                className="pr-20 h-9 bg-white border-border/50 focus:border-primary/50 transition-smooth resize-none"
                aria-invalid={!!errors.lastName}
                {...register("lastName")}
                isValid={!errors.lastName && dirtyFields.lastName}
              />
              <AnimatedFieldError message={errors.lastName?.message} />
            </Field>
          </Field>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              className="pr-20 h-9 bg-white border-border/50 focus:border-primary/50 transition-smooth resize-none"
              aria-invalid={!!errors.email}
              {...register("email")}
              isValid={!errors.email && dirtyFields.email}
            />
            <AnimatedFieldError message={errors.email?.message} />
          </Field>
          <Field>
            <FieldLabel htmlFor="username">Username</FieldLabel>
            <Input
              id="username"
              type="text"
              placeholder="username"
              autoComplete="username"
              className="pr-20 h-9 bg-white border-border/50 focus:border-primary/50 transition-smooth resize-none"
              {...register("username")}
              aria-invalid={!!errors.username}
              isValid={!errors.username && dirtyFields.username}
            />{" "}
            <AnimatedFieldError message={errors.username?.message} />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              type="password"
              placeholder="password"
              autoComplete="new-password"
              className="pr-20 h-9 bg-white border-border/50 focus:border-primary/50 transition-smooth resize-none"
              {...register("password")}
              aria-invalid={!!errors.password}
              isValid={!errors.password && dirtyFields.password}
            />{" "}
            <AnimatedFieldError message={errors.password?.message} />
          </Field>
          <Field>
            <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>{" "}
            <Input
              id="confirm-password"
              type="password"
              placeholder="confirm password"
              className="pr-20 h-9 bg-white border-border/50 focus:border-primary/50 transition-smooth resize-none"
              autoComplete="new-password"
              {...register("confirmPassword")}
              aria-invalid={!!errors.confirmPassword}
              isValid={!errors.confirmPassword && dirtyFields.confirmPassword}
            />
            <AnimatedFieldError message={errors.confirmPassword?.message} />
          </Field>

          <Field className={cn("pt-4")}>
            <Button
              className="active:scale-99"
              type="submit"
              disabled={isSubmitting}
            >
              Create Account
            </Button>
          </Field>
          <FieldSeparator>Or</FieldSeparator>
          <Field className="grid gap-4 sm:grid-cols-2">
            <Button variant="outline" type="button">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M14 13.5H16.5L17.5 9.5H14V7.5C14 6.47062 14 5.5 16 5.5H17.5V2.1401C17.1743 2.09685 15.943 2 14.6429 2C11.9284 2 10 3.65686 10 6.69971V9.5H7V13.5H10V22H14V13.5Z"></path>
              </svg>
              Continue with Facebook
            </Button>
            <Button variant="outline" className="w-full" type="button">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path
                  d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                  fill="currentColor"
                />
              </svg>
              Continue with Google
            </Button>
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
