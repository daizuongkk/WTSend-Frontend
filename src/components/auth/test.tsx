import api from "@/lib/axios";
import { Button } from "../ui/button";
import { toast } from "sonner";

const Test = () => {
  const handleTest = async () => {
    try {
      await api.post("/auth/test", {}, { withCredentials: true });
      toast.success("Test successful");
    } catch (error) {
      toast.error("Test failed");
    }
  };

  return <Button onClick={handleTest}>Test</Button>;
};

export default Test;
