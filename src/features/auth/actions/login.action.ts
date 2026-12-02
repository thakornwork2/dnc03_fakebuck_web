"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ApiError, ClientErrorCode } from "@/lib/api";
import { setAccessToken } from "@/lib/session";
import { loginUser } from "../api/auth.api";
import { loginSchema, type LoginFormValues } from "../schemas/login.schema";

type LoginField = keyof LoginFormValues;

/** Returned only on failure. On success the action redirects to /. */
export type LoginActionResult = {
  ok: false;
  /** Messages to show under each field. */
  fieldErrors: Partial<Record<LoginField, string>>;
  /** Message for the whole form (not tied to one field). */
  formError?: string;
};

const FIELDS: readonly LoginField[] = ["email", "password"];

/** Used when the API rejects a field the form already checked (rules out of sync). */
const INVALID_FIELD_MESSAGE: Record<LoginField, string> = {
  email: "อีเมลไม่ถูกต้อง",
  password: "รหัสผ่านไม่ถูกต้อง",
};

const isLoginField = (field: string): field is LoginField =>
  (FIELDS as readonly string[]).includes(field);

/**
 * Signs in through the API (BFF), stores the access token in an httpOnly
 * cookie, then redirects to the home page.
 *
 * Server Actions can be called with a direct POST, so the input is
 * validated again here instead of trusting the form.
 */
export async function loginAction(values: unknown): Promise<LoginActionResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    const { formErrors, fieldErrors } = z.flattenError(parsed.error);
    return {
      ok: false,
      fieldErrors: {
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      },
      // e.g. the input is not an object at all (only possible via a direct POST).
      formError:
        formErrors.length > 0 ? "ข้อมูลไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง" : undefined,
    };
  }

  try {
    const { accessToken, expiresIn } = await loginUser(parsed.data);
    await setAccessToken(accessToken, expiresIn);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return toFailure(error);
  }

  // redirect() works by throwing, so it must stay outside the try block.
  redirect("/");
}

function toFailure(error: ApiError): LoginActionResult {
  switch (error.code) {
    case "INVALID_CREDENTIALS":
      // Same message for an unknown email and a wrong password, like the API,
      // so the form does not reveal which emails are registered.
      return {
        ok: false,
        fieldErrors: {},
        formError: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
      };

    case "VALIDATION_ERROR": {
      const fieldErrors: Partial<Record<LoginField, string>> = {};
      for (const detail of error.details) {
        if (isLoginField(detail.field)) {
          fieldErrors[detail.field] ??= INVALID_FIELD_MESSAGE[detail.field];
        }
      }
      if (Object.keys(fieldErrors).length > 0) {
        return { ok: false, fieldErrors };
      }
      break;
    }

    case ClientErrorCode.NETWORK_ERROR:
      console.error("loginAction: API unreachable", error);
      return {
        ok: false,
        fieldErrors: {},
        formError: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง",
      };
  }

  console.error("loginAction: unexpected API error", error);
  return {
    ok: false,
    fieldErrors: {},
    formError: "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
  };
}
