import "server-only";

import { ApiError, ClientErrorCode } from "@/lib/api";
import { clearAccessToken } from "@/lib/session";
import { friendUserIdSchema } from "../schemas/friend-user-id.schema";

/**
 * Result of every friend action. No fieldErrors: there is no field to fill.
 * The button shows `formError` as a toast and refreshes the page in both
 * cases, because a 404/409 means the relationship changed meanwhile.
 */
export type FriendActionResult =
  | { ok: true }
  | {
      ok: false;
      formError: string;
    };

const GENERIC_MESSAGE = "ทำรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";

/** Thai message for each API error code a friend action can get. */
const MESSAGE_BY_CODE: Record<string, string> = {
  FRIEND_REQUEST_ALREADY_EXISTS: "มีคำขอเป็นเพื่อนระหว่างคุณสองคนอยู่แล้ว",
  ALREADY_FRIENDS: "คุณเป็นเพื่อนกันอยู่แล้ว",
  FRIEND_REQUEST_NOT_FOUND: "คำขอนี้ถูกยกเลิกหรือตอบไปแล้ว",
  FRIENDSHIP_NOT_FOUND: "คุณไม่ได้เป็นเพื่อนกันแล้ว",
  USER_NOT_FOUND: "ไม่พบผู้ใช้นี้",
};

/**
 * Turns an ApiError into a result. On 401 the cookie is deleted (allowed in a
 * Server Action), so the refresh that follows lands on /login. Never logs the
 * error object, only status and code.
 */
export async function toFriendActionFailure(
  error: ApiError,
  actionName: string,
): Promise<FriendActionResult> {
  if (error.code === "UNAUTHORIZED") {
    await clearAccessToken();
    return { ok: false, formError: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่" };
  }

  const message = MESSAGE_BY_CODE[error.code];
  if (message) {
    return { ok: false, formError: message };
  }

  // VALIDATION_ERROR, CANNOT_FRIEND_SELF, NETWORK_ERROR and anything else.
  console.error(`${actionName}: API error`, {
    status: error.status,
    code: error.code,
    network: error.code === ClientErrorCode.NETWORK_ERROR,
  });
  return { ok: false, formError: GENERIC_MESSAGE };
}

/**
 * The body every friend action shares: check the input again (a Server Action
 * can be called with a direct POST), call the API, map its errors.
 */
export async function runFriendAction(
  input: unknown,
  actionName: string,
  call: (userId: string) => Promise<unknown>,
): Promise<FriendActionResult> {
  const parsed = friendUserIdSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, formError: GENERIC_MESSAGE };
  }
  try {
    await call(parsed.data.userId);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return toFriendActionFailure(error, actionName);
  }
  return { ok: true };
}
