import { useFriendStore } from "@/stores/useFriendStore";
import { MessageCircleMore, Users } from "lucide-react";
import {
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import UserAvatar from "../chat/UserAvatar";
import { useChatStore } from "@/stores/useChatStore";

const FriendListModal = () => {
  const { friends } = useFriendStore();
  const { createConversation } = useChatStore();
  const handleAddConversation = async (friendId: string) => {
    await createConversation("DIRECT", "", [friendId]);
  };
  return (
    <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <MessageCircleMore className="size-5 text-primary" />
          Bắt đầu hội thoại mới
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Danh sách bạn bè
        </h2>
        <div className="-mx-2 max-h-80 space-y-0.5 overflow-y-auto beautiful-scrollbar">
          {friends.length === 0 ? (
            <div className="text-center py-8  text-muted-foreground">
              <Users className="size-12 mx-auto mb-3 opacity-50" />
              Chưa có bạn bè. Hãy kết bạn để tám chuyện!
            </div>
          ) : (
            friends.map((f) => (
              <DialogClose key={f.id} asChild>
                <button
                  type="button"
                  onClick={() => handleAddConversation(f.id)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <UserAvatar
                    type="chat"
                    name={f.displayName}
                    avatarUrl={f.avatarUrl}
                    className="size-10"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">
                      {f.displayName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      @{f.username}
                    </span>
                  </div>
                </button>
              </DialogClose>
            ))
          )}
        </div>
      </div>
    </DialogContent>
  );
};

export default FriendListModal;
