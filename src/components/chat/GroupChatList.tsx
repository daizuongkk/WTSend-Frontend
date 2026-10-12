import { useChatStore } from "@/stores/useChatStore";
import GroupChatCard from "./GroupChatCard";

const GroupChatList = () => {
  const { conversations } = useChatStore();

  if (!conversations) return;

  const groupchats = conversations.filter((convo) => convo.type === "GROUP");
  if (groupchats.length === 0)
    return (
      <p className="px-2 py-3 text-sm text-muted-foreground">
        Chưa có nhóm nào. Bấm + để tạo nhóm.
      </p>
    );

  return (
    <div className="space-y-1.5">
      {groupchats.map((convo) => (
        <GroupChatCard convo={convo} key={convo.id} />
      ))}
    </div>
  );
};

export default GroupChatList;
