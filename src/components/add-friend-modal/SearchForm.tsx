import { DialogClose } from "@radix-ui/react-dialog";
import { Search } from "lucide-react";
import type React from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { IFormValues } from "../chat/AddFriendModal";
import { Button } from "../ui/button";
import { DialogFooter } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface SearchFormProps {
  register: UseFormRegister<IFormValues>;
  errors: FieldErrors<IFormValues>;
  loading: boolean;
  usernameValue: string;
  isFound: boolean | null;
  searchedUsername: string;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}
const SearchForm = ({
  register,
  errors,
  usernameValue,
  loading,
  isFound,
  searchedUsername,
  onSubmit,
  onCancel,
}: SearchFormProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username" className="text-sm font-semibold">
          Tìm bằng username
        </Label>

        <Input
          id="username"
          placeholder="Nhập username..."
          autoComplete="off"
          {...register("username", {
            required: "Username không được bỏ trống",
          })}
        ></Input>
        {errors.username && (
          <p className="error-message">{errors.username?.message}</p>
        )}

        {isFound === false && (
          <p className="error-message">
            Không tìm thấy <span className="font-medium">@{searchedUsername}</span>
          </p>
        )}
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
          >
            Huỷ
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={loading || !usernameValue?.trim()}
          className="bg-gradient-chat text-white hover:opacity-90 transition-opacity"
        >
          {loading ? (
            <span>Đang tìm...</span>
          ) : (
            <>
              <Search className="size-4" /> Tìm
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default SearchForm;
