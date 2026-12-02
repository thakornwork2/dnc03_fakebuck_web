"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ApiError, ClientErrorCode } from "@/lib/api";
import { registerUser } from "../api/auth.api";
import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/register.schema";

type RegisterField = keyof RegisterFormValues;

/** Returned only on failure. On success the action redirects to /login. */
export type RegisterActionResult = {
  ok: false;
  /** Messages to show under each field. */
  fieldErrors: Partial<Record<RegisterField, string>>;
  /** Message for the whole form (not tied to one field). */
  formError?: string;
};

const FIELDS: readonly RegisterField[] = ["displayName", "email", "password"];

/** Used when the API rejects a field the form already checked (rules out of sync). */
const INVALID_FIELD_MESSAGE: Record<RegisterField, string> = {
  displayName: "ชื่อที่แสดงไม่ถูกต้อง",
  email: "อีเมลไม่ถูกต้อง",
  password: "รหัสผ่านไม่ถูกต้อง",
};

const isRegisterField = (field: string): field is RegisterField =>
  (FIELDS as readonly string[]).includes(field);

/**
 * Registers a user through the API (BFF), then redirects to /login.
 *
 * Server Actions can be called with a direct POST, so the input is
 * validated again here instead of trusting the form.
 */
export async function registerAction(
  values: unknown,
): Promise<RegisterActionResult> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    const { formErrors, fieldErrors } = z.flattenError(parsed.error);
    return {
      ok: false,
      fieldErrors: {
        displayName: fieldErrors.displayName?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      },
      // e.g. the input is not an object at all (only possible via a direct POST).
      formError:
        formErrors.length > 0 ? "ข้อมูลไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง" : undefined,
    };
  }

  try {
    await registerUser(parsed.data);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return toFailure(error);
  }

  // redirect() works by throwing, so it must stay outside the try block.
  redirect("/login");
}

function toFailure(error: ApiError): RegisterActionResult {
  switch (error.code) {
    case "EMAIL_ALREADY_EXISTS":
      return { ok: false, fieldErrors: { email: "อีเมลนี้ถูกใช้แล้ว" } };

    case "VALIDATION_ERROR": {
      const fieldErrors: Partial<Record<RegisterField, string>> = {};
      for (const detail of error.details) {
        if (isRegisterField(detail.field)) {
          fieldErrors[detail.field] ??= INVALID_FIELD_MESSAGE[detail.field];
        }
      }
      if (Object.keys(fieldErrors).length > 0) {
        return { ok: false, fieldErrors };
      }
      break;
    }

    case ClientErrorCode.NETWORK_ERROR:
      console.error("registerAction: API unreachable", error);
      return {
        ok: false,
        fieldErrors: {},
        formError: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง",
      };
  }

  console.error("registerAction: unexpected API error", error);
  return {
    ok: false,
    fieldErrors: {},
    formError: "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
  };
}
