import { LoginForm } from "@/components/auth/LoginForm";
import Particles from "@/components/Particles";
import { useThemeStore } from "@/stores/useThemeStore";
import { SignupForm } from "../components/auth/RegisterForm";
import EmailVerify from "@/components/auth/VerifyEmail";
import ForgotPassword from "@/components/auth/ForgotPassword";
import ResetPassword from "@/components/auth/ResetPassword";

interface AuthPageProps {
  tab: "login" | "register" | "email-verify" | "forgot-password" | "reset-password";
}

const AuthPage = ({ tab }: AuthPageProps) => {
  const { isDark } = useThemeStore();
  return (
    <div className="bg-gradient-glass flex min-h-svh flex-col items-center justify-center w-screen h-screen relative">
      <Particles
        particleColors={isDark ? ["#ffffff"] : ["#000000"]}
        particleCount={200}
        particleSpread={10}
        speed={0.1}
        particleBaseSize={100}
        moveParticlesOnHover
        alphaParticles={false}
        disableRotation={false}
        pixelRatio={1}
      />
      <div className="w-full max-w-md absolute flex items-center justify-center bg-cover bg-center bg-no-repeat rounded-lg glass p-5 min-h-120">
        {tab === "login" && <LoginForm />}
        {tab === "register" && <SignupForm />}
        {tab === "email-verify" && <EmailVerify />}
        {tab === "forgot-password" && <ForgotPassword />}
        {tab === "reset-password" && <ResetPassword />}
      </div>
    </div>
  );
};

export default AuthPage;
