"use server";

import { z } from "zod";
import { ApiError, ClientErrorCode } from "@/lib/api";
import { clearAccessToken } from "@/lib/session";
import { uploadCoverImage, uploadProfileImage } from "../api/profile.api";
import { uploadImageSchema } from "../schemas/upload-image.schema";

export type UploadImageActionResult =
  | { ok: true }
  | {
      ok: false;
      /** Message about the chosen file. */
      fieldErrors: { image?: string };
      /** Message not tied to the file (session, network, server). */
      formError?: string;
      /** The session expired and the cookie was deleted: refresh to go to /login. */
      signedOut?: true;
    };

const TOO_LARGE_MESSAGE = "ไฟล์ต้องมีขนาดไม่เกิน 5 MB";
const GENERIC_MESSAGE = "อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";

/**
 * Uploads a profile or cover picture through the API (BFF).
 * FormData fields: `kind` ("profile" | "cover") and `image` (File).
 *
 * Server Actions can be called with a direct POST, so the input is
 * validated again here. Never redirects: the caller shows the message and
 * refreshes the page on success.
 */
export async function uploadImageAction(
  input: FormData,
): Promise<UploadImageActionResult> {
  const parsed = uploadImageSchema.safeParse({
    kind: input.get("kind"),
    image: input.get("image"),
  });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      ok: false,
      fieldErrors: { image: fieldErrors.image?.[0] },
      // A bad `kind` is only possible via a direct POST.
      formError: fieldErrors.kind ? GENERIC_MESSAGE : undefined,
    };
  }

  const { kind, image } = parsed.data;
  try {
    await (kind === "profile"
      ? uploadProfileImage(image)
      : uploadCoverImage(image));
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return await toFailure(error);
  }
  return { ok: true };
}

async function toFailure(error: ApiError): Promise<UploadImageActionResult> {
  // Too large: the API answers 413 PAYLOAD_TOO_LARGE (multer stops reading
  // past 5 MB). Checked by status, so a proxy's own 413 is covered too.
  if (error.status === 413) {
    return { ok: false, fieldErrors: { image: TOO_LARGE_MESSAGE } };
  }

  switch (error.code) {
    case "VALIDATION_ERROR": {
      const detail = error.details.find((d) => d.field === "file");
      if (detail) {
        return {
          ok: false,
          fieldErrors: {
            image:
              detail.code === "too_big"
                ? TOO_LARGE_MESSAGE
                : "รองรับเฉพาะไฟล์ JPEG, PNG หรือ WebP",
          },
        };
      }
      break;
    }

    case "INVALID_IMAGE":
      return {
        ok: false,
        fieldErrors: { image: "ไฟล์นี้ไม่ใช่รูปภาพที่ใช้ได้" },
      };

    case "UNAUTHORIZED":
      // The token is no longer valid: delete the cookie (allowed in a Server
      // Action) so the proxy sends the user to /login on the next refresh,
      // instead of keeping a dead session until they log out by hand.
      await clearAccessToken();
      return {
        ok: false,
        fieldErrors: {},
        formError: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่",
        signedOut: true,
      };

    case "IMAGE_UPLOAD_FAILED":
      logFailure(error);
      return { ok: false, fieldErrors: {}, formError: GENERIC_MESSAGE };

    case ClientErrorCode.NETWORK_ERROR:
      logFailure(error);
      return {
        ok: false,
        fieldErrors: {},
        formError: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง",
      };
  }

  logFailure(error);
  return { ok: false, fieldErrors: {}, formError: GENERIC_MESSAGE };
}

/** Logs only status and code: never the file or the error object. */
function logFailure(error: ApiError): void {
  console.error("uploadImageAction: API error", {
    status: error.status,
    code: error.code,
  });
}
