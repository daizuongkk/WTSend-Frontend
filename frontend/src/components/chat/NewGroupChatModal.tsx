import { useFriendStore } from "@/stores/useFriendStore";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { User, UserPlus } from "lucide-react";
import { useState } from "react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import type { Friend } from "@/types/user";
import InviteSuggestionList from "../new-group-chat/InviteSuggestionList";
import SelectedFriendList from "../new-group-chat/SelectedFriendList";
import { toast } from "sonner";
import { useChatStore } from "@/stores/useChatStore";

const NewGroupChatModal = () => {
  const [groupName, setGroupName] = useState("");
  const [search, setSearch] = useState("");
  const [invitedFriends, setInvitedFriends] = useState<Friend[]>([]);
  const { friends, getFriends } = useFriendStore();
  const { loading, createConversation } = useChatStore();
  const handleGetFriends = async () => {
    await getFriends();
  };

  const filteredFriends = friends.filter(
    (f) =>
      f.displayName.toLocaleLowerCase().includes(search.toLocaleLowerCase()) &&
      !invitedFriends.some((i) => i.id === f.id),
  );

  const handleSelectFriend = (friend: Friend) => {
    setInvitedFriends([...invitedFriends, friend]);
  };
  const handleRemoveFriend = (friend: Friend) => {
    setInvitedFriends(invitedFriends.filter((f) => f.id !== friend.id));
  };

  const handleSumit = async (e: React.FormEvent) => {
    try {
      e.preventDefault();
      if (invitedFriends.length === 0) {
        toast.warning("Hãy mời bạn bè vào nhóm!");
        return;
      }
      await createConversation(
        "GROUP",
        groupName,
        invitedFriends.map((f) => f.id),
      );

      setSearch("");
      setGroupName("");
      setInvitedFriends([]);
    } catch (error) {
      console.error(
        "Lỗi xảy ra khi handleSubmit trong khi tạo group chat",
        error,
      );
    }
  };
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant={"ghost"}
          onClick={handleGetFriends}
          className="flex z-10 justify-center items-center size-5 rounded-full hover:bg-sidebar-accent transition cursor-pointer"
        >
          <User className="size-4" />
          <span className="sr-only">Tạo nhóm</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        className="sm:max-w-106.25 border-none"
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle className="capitalize">tạo nhóm chat mới</DialogTitle>
        </DialogHeader>
        <form className="space-y-4 " onSubmit={handleSumit}>
          <div className="space-y-2">
            <Label htmlFor="groupName" className="text-sm font-semibold">
              Tên Nhóm
            </Label>
            <Input
              id="groupName"
              placeholder="Nhập tên nhóm..."
              className="glass border-border/50 focus:border-primary/50 transition-smooth"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              required
            ></Input>
          </div>

          <div className="space-y-2 ">
            <Label htmlFor="invite" className="text-sm font-semibold">
              Mời thành viên
            </Label>
            <Input
              id="invite"
              placeholder="Tìm theo tên bạn bè..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            ></Input>

            {/* {search && filteredFriends.length > 0 && ( */}
            <InviteSuggestionList
              filteredFriends={filteredFriends}
              onSelect={handleSelectFriend}
            ></InviteSuggestionList>
            {/* )} */}

            <SelectedFriendList
              invitedFriends={invitedFriends}
              onRemove={handleRemoveFriend}
            />
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-chat text-white hover:opacity-90 transition-smooth"
            >
              {loading ? (
                <span>Đang tạo...</span>
              ) : (
                <>
                  <UserPlus className="size-4 mr-2" />
                  Tạo nhóm
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default NewGroupChatModal;
