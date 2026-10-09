// Mirrors the policy the API enforces on SignUpRequest, ChangePasswordRequest
// and ResetPasswordRequest. Checked client-side only to fail fast; the server
// is what actually enforces it.
//
// Kept in one place because it had been written out twice, in two different
// spellings -- one of them with an unnecessary escape inside the character
// class. Two copies of a rule that has to match the server will drift.
const MIN_LENGTH = 8;
const MAX_LENGTH = 64;

const COMPOSITION =
  /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"|,.<>/?]).*$/;

/** @returns a message to show the user, or null when the password is fine */
export const checkPassword = (password: string): string | null => {
  if (password.length < MIN_LENGTH || password.length > MAX_LENGTH)
    return `Mật khẩu phải từ ${MIN_LENGTH} đến ${MAX_LENGTH} ký tự.`;

  if (!COMPOSITION.test(password))
    return "Mật khẩu cần ít nhất một chữ số, một chữ thường, một chữ hoa và một ký tự đặc biệt.";

  return null;
};
