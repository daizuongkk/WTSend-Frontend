import { useFriendStore } from "@/stores/useFriendStore";
import React from "react";
import FriendRequestItem from "./FriendRequestItem";

const SentRequests = () => {
  const { sentList } = useFriendStore();

  if (!sentList || sentList.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Chưa có lời mời kết bạn được gửi!
      </p>
    );
  }
  return (
    <div
      className="space-y-3 mt-4   max-h-[80vh]
        overflow-y-auto"
    >
      {sentList.map((req) => (
        <FriendRequestItem
          key={req.id}
          requestInfo={req}
          type="sent"
          actions={
            <p className="text-sm text-muted-foreground">Chờ phản hồi...</p>
          }
        />
      ))}
    </div>
  );
};

export default SentRequests;
