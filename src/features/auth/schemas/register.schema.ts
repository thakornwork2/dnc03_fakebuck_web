import { z } from "zod";

/**
 * Register form rules. Keep in sync with the API's registerSchema
 * (api/src/auth/dto/register.dto.ts, docs/api/auth-register.md).
 */
export const registerSchema = z.object({
  // Optional: an empty field is sent as undefined, which the API accepts.
  // .optional() lets the server action re-parse the form's output, where an
  // empty name is already undefined.
  displayName: z
    .string()
    .trim()
    .max(100, { error: "ชื่อที่แสดงต้องไม่เกิน 100 ตัวอักษร" })
    .optional()
    .transform((value) => (value === "" ? undefined : value)),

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

  // Not trimmed, same as the API.
  password: z
    .string()
    .min(1, { error: "กรุณากรอกรหัสผ่าน" })
    .min(8, { error: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" })
    .max(128, { error: "รหัสผ่านต้องไม่เกิน 128 ตัวอักษร" })
    .regex(/^[A-Za-z0-9*_!]+$/, {
      error: "รหัสผ่านใช้ได้เฉพาะ A-Z, a-z, 0-9, *, _ และ !",
    }),
});

/** Values while typing in the form (every field is a string). */
export type RegisterFormValues = z.input<typeof registerSchema>;

/** Values after validation, ready to send to POST /auth/register. */
export type RegisterInput = z.output<typeof registerSchema>;
