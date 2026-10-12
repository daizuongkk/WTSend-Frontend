import { useFriendStore } from "@/stores/useFriendStore";
import { MessageCircle } from "lucide-react";
import FriendListModal from "../create-new-chat/FriendListModal";
import { Dialog, DialogTrigger } from "../ui/dialog";

const CreateNewChat = () => {
  const { getFriends } = useFriendStore();

  const handleGetFriends = async () => {
    await getFriends();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          onClick={handleGetFriends}
          className="flex w-full items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-left text-sm font-medium shadow-xs transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-gradient-chat">
            <MessageCircle className="size-4 text-white" />
          </span>
          Gửi tin nhắn mới
        </button>
      </DialogTrigger>

      <FriendListModal />
    </Dialog>
  );
};

export default CreateNewChat;
