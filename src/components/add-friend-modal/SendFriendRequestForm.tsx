import { UserPlus } from "lucide-react";
import React from "react";
import type { UseFormRegister } from "react-hook-form";
import type { IFormValues } from "../chat/AddFriendModal";
import { Button } from "../ui/button";
import { DialogFooter } from "../ui/dialog";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

interface SendRequestProps {
  register: UseFormRegister<IFormValues>;
  loading: boolean;
  searchedUsername: string;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
}

const SendFriendRequestForm = ({
  register,
  loading,
  searchedUsername,
  onSubmit,
  onBack,
}: SendRequestProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-3">
        <p className="success-message">
          Đã tìm thấy{" "}
          <span className="font-semibold">@{searchedUsername}</span>
        </p>
        <div className="space-y-2">
          <Label htmlFor="message" className="text-sm font-semibold">
            Giới thiệu
          </Label>
          <Textarea
            id="message"
            rows={3}
            placeholder="Chào bạn ~ có thể kết bạn được không?"
            className="resize-none"
            {...register("message")}
          ></Textarea>
        </div>
      </div>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
        >
          Quay lại
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="bg-gradient-chat text-white hover:opacity-90 transition-opacity"
        >
          {loading ? (
            <span>Đang gửi...</span>
          ) : (
            <>
              <UserPlus className="size-4" /> Gửi lời mời
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default SendFriendRequestForm;
