import { useFriendStore } from "@/stores/useFriendStore";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

import SentRequests from "./SentRequests";
import ReceivedRequests from "./ReceivedRequests";

interface FriendRequestDialogProps {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

const FriendRequestDialog = ({ open, setOpen }: FriendRequestDialogProps) => {
  const [tab, setTab] = useState("received");

  const { getAllFriendRequests } = useFriendStore();

  useEffect(() => {
    if (!open) return;

    const loadRequest = async () => {
      try {
        await getAllFriendRequests();
      } catch (error) {
        console.error("Lỗi xảy ra khi load request", error);
      }
    };

    loadRequest();
  }, [open, getAllFriendRequests]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg h-[min(36rem,85vh)] p-0 flex flex-col gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 shrink-0">
          <DialogTitle>Lời mời kết bạn</DialogTitle>
        </DialogHeader>

        <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col">
          <div className="px-6 pt-4 shrink-0">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="received">Đã nhận</TabsTrigger>
              <TabsTrigger value="sent">Đã gửi</TabsTrigger>
            </TabsList>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4 beautiful-scrollbar">
            <TabsContent value="received" className="mt-0">
              <ReceivedRequests />
            </TabsContent>

            <TabsContent value="sent" className="mt-0">
              <SentRequests />
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default FriendRequestDialog;
