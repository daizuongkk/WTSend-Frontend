import { Heart } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { User } from "@/types/user";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

const personalInfoSchema = z.object({
  displayName: z.string().min(1, "Tên hiển thị không được để trống"),
  username: z
    .string()
    .min(8, "Tên người dùng tối thiểu 8 ký tự")
    .max(20, "Tên người dùng tối đa 20 ký tự")
    .regex(/^[a-zA-Z0-9_]+$/, "Tên người dùng chứa ký tự không hợp lệ"),
  email: z.string().email("Email không hợp lệ"),
  phone: z.string().optional(),
  // Thêm validation cho ngày sinh
  birthday: z
    .string()
    .refine((date) => !date || !isNaN(Date.parse(date)), {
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
};

const PERSONAL_FIELDS: EditableField[] = [
  { key: "displayName", label: "Tên hiển thị" },
  { key: "username", label: "Tên người dùng" },
  { key: "email", label: "Email", type: "email" },
  { key: "phone", label: "Số điện thoại" },
  { key: "birthday", label: "Ngày sinh", type: "date" }, // Thêm field ngày sinh
];

type Props = {
  userInfo: User | null;
};

const PersonalInfoForm = ({ userInfo }: Props) => {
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
      birthday: userInfo?.birthday || "", // Gán giá trị mặc định (định dạng YYYY-MM-DD)
      bio: userInfo?.bio || "",
    },
  });

  if (!userInfo) return null;

  const onSubmit = async (data: PersonalInfoValues) => {
    try {
      console.log("Dữ liệu cập nhật:", data);
      // await updateProfile(data);
    } catch (error) {
      console.error("Lỗi khi cập nhật:", error);
    }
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
            {PERSONAL_FIELDS.map(({ key, label, type }) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  type={type ?? "text"}
                  className={`glass-light border-border/30 block w-full ${
                    errors[key] ? "border-destructive/50" : ""
                  } [color-scheme:dark]`} // color-scheme:dark giúp icon lịch hiển thị đẹp trên nền tối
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

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full md:w-auto bg-gradient-primary hover:opacity-90 transition-all active:scale-95 duration-100"
          >
            {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default PersonalInfoForm;
