import { useChatStore } from "@/stores/useChatStore";
import DirectMessageCard from "./DirectMessageCard";

const DirectMessageList = () => {
  const { conversations } = useChatStore();

  if (!conversations) return;

  const directConversations = conversations.filter(
    (convo) => convo.type === "DIRECT",
  );

  if (directConversations.length === 0)
    return (
      <p className="px-2 py-3 text-sm text-muted-foreground">
        Chưa có cuộc trò chuyện nào. Bấm + để kết bạn.
      </p>
    );

  return (
    <div className="space-y-1.5">
      {directConversations.map((convo) => (
        <DirectMessageCard convo={convo} key={convo.id} />
      ))}
    </div>
  );
};

export default DirectMessageList;
