import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAvatarStore } from "@/stores/useAvatarStore";
import { useUserStore } from "@/stores/useUserStore";
import type { User } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { Heart } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const personalInfoSchema = z.object({
  displayName: z.string().min(1, "Tên hiển thị không được để trống"),
  username: z
    .string()
    .min(8, "Tên người dùng tối thiểu 8 ký tự")
    .max(20, "Tên người dùng tối đa 20 ký tự")
    .regex(/^\w+$/, "Tên người dùng chứa ký tự không hợp lệ"),
  email: z.email("Email không hợp lệ"), // Sửa lại z.string().email()
  phone: z
    .string()
    .trim()
    .optional()
    .refine((phone) => !phone || /^[0-9]{10,15}$/.test(phone), {
      message: "Số điện thoại không hợp lệ",
    }),

  // Xử lý file ảnh
  avatar: z
    .instanceof(File)
    .refine((file) => file.size <= 5 * 1024 * 1024, "Ảnh tối đa 5MB")
    .refine(
      (file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type),
      "Định dạng ảnh không hỗ trợ",
    )
    .optional()
    .nullable(),

  birthday: z
    .string()
    .refine((date) => !date || !Number.isNaN(Date.parse(date)), {
      message: "Ngày sinh không hợp lệ",
    })
    .optional(),
  bio: z.string().max(200, "Giới thiệu tối đa 200 ký tự").optional(),
});

type PersonalInfoValues = z.infer<typeof personalInfoSchema>;

type EditableField = {
  key: keyof Pick<
    PersonalInfoValues,
    "displayName" | "username" | "email" | "phone" | "birthday"
  >;
  label: string;
  type?: string;
  readOnly?: boolean;
};

const PERSONAL_FIELDS: EditableField[] = [
  { key: "displayName", label: "Tên hiển thị" },
  { key: "username", label: "Tên người dùng" },
  // Shown so you can see which address the account uses, but not editable:
  // the API has no email field on update. Changing it reset email verification,
  // which put long-standing accounts in scope for the 24h deletion of
  // unverified registrations, and let anyone move onto an address they do not own.
  { key: "email", label: "Email", type: "email", readOnly: true },
  { key: "phone", label: "Số điện thoại" },
  { key: "birthday", label: "Ngày sinh", type: "date" }, // Thêm field ngày sinh
];

type Props = {
  userInfo: User | null;
};

const PersonalInfoForm = ({ userInfo }: Props) => {
  const { updateProfile } = useUserStore();
  const { avatarFile } = useAvatarStore();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonalInfoValues>({
    resolver: zodResolver(personalInfoSchema),
    mode: "onChange",
    defaultValues: {
      displayName: userInfo?.displayName || "",
      username: userInfo?.username || "",
      email: userInfo?.email || "",
      phone: userInfo?.phone || "",
      birthday: userInfo?.birthday || "",
      bio: userInfo?.bio || "",
    },
  });

  if (!userInfo) return null;

  const onSubmit = async (values: PersonalInfoValues) => {
    const formData = new FormData();

    formData.append("displayName", values.displayName);
    formData.append("username", values.username);
    if (values.phone) formData.append("phone", values.phone);
    if (values.birthday) formData.append("birthday", values.birthday);
    if (values.bio) formData.append("bio", values.bio);

    if (avatarFile) {
      formData.append("avatar", avatarFile);
    }
    await updateProfile(formData);
  };

  return (
    <Card className="glass-strong border-border/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="size-5 text-primary" />
          Thông tin cá nhân
        </CardTitle>
        <CardDescription>
          Cập nhật chi tiết cá nhân và thông tin hồ sơ của bạn
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PERSONAL_FIELDS.map(({ key, label, type, readOnly }) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  type={type ?? "text"}
                  className={`glass-light border-border/30 block w-full ${
                    errors[key] ? "border-destructive/50" : ""
                  } ${readOnly ? "cursor-not-allowed opacity-60" : ""} scheme-dark`} // color-scheme:dark giúp icon lịch hiển thị đẹp trên nền tối
                  readOnly={readOnly}
                  aria-readonly={readOnly}
                  {...register(key)}
                />
                {errors[key] && (
                  <p className="text-xs text-destructive">
                    {errors[key]?.message}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">Giới thiệu</Label>
            <Textarea
              id="bio"
              rows={3}
              className={`glass-light border-border/30 resize-none ${
                errors.bio ? "border-destructive/50" : ""
              }`}
              {...register("bio")}
            />
            {errors.bio && (
              <p className="text-xs text-destructive">{errors.bio?.message}</p>
            )}
          </div>
          <div className="flex flex-col ">
            {" "}
            <Button
              type="submit"
              disabled={isSubmitting}
              className=" w-full md:w-auto bg-gradient-primary hover:opacity-90 transition-all active:scale-95 duration-100"
            >
              {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default PersonalInfoForm;
