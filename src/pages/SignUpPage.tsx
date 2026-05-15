import { SignupForm } from "@/components/auth/RegisterForm";
import Particles from "@/components/Particles";
import { useThemeStore } from "@/stores/useThemeStore";

const SignUpPage = () => {
  const { isDark } = useThemeStore();
  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center w-screen h-screen relative">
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
      <div className="w-full max-w-md absolute flex items-center justify-center min-h-100 bg-cover bg-center bg-no-repeat rounded-lg">
        <SignupForm className="" />
      </div>
    </div>
  );
};

export default SignUpPage;
