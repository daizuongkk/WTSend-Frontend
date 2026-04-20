import { useAuthStore } from "@/stores/useAuthStore";
import { useNavigate } from "react-router";
import { Button } from "../ui/button";
import { LogOut } from "lucide-react";

const SignOut = () => {
  const navigate = useNavigate();
  const { signOut } = useAuthStore();

  const handleSignOut = async () => {
    await signOut();

    navigate("/signin");
  };
  return (
    <Button variant="completeGhost" onClick={handleSignOut}>
      <LogOut className="text-destructive" />
      Đăng Xuất
    </Button>
  );
};

export default SignOut;
