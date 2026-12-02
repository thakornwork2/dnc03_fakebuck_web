import { z } from "zod";

/**
 * Login form rules. Keep in sync with the API's loginSchema
 * (api/src/auth/dto/login.dto.ts, docs/api/auth-login.md).
 */
export const loginSchema = z.object({
  // Same normalization as register: trimmed and lowercased.
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, { error: "กรุณากรอกอีเมล" })
    .pipe(
      z
        .email({ error: "กรุณากรอกอีเมลให้ถูกต้อง" })
        .max(254, { error: "อีเมลต้องไม่เกิน 254 ตัวอักษร" }),
    ),

  // Only presence and length, like the API. The register rules are not
  // checked here, so a wrong password just fails to match (401).
  password: z
    .string()
    .min(1, { error: "กรุณากรอกรหัสผ่าน" })
    .max(128, { error: "รหัสผ่านต้องไม่เกิน 128 ตัวอักษร" }),
});

/** Values while typing in the form. */
export type LoginFormValues = z.input<typeof loginSchema>;

/** Values after validation, ready to send to POST /auth/login. */
export type LoginInput = z.output<typeof loginSchema>;
