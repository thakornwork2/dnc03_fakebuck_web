import { z } from "zod";

/** Largest image the API accepts, in bytes (5 MB). */
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/** Image types the API accepts. Also used for `<input accept>`. */
export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Upload rules. Mirrors the API (api/docs/users/update-images.md); the API is
 * the source of truth. Checked in the browser before sending, and again in
 * the Server Action.
 */
export const uploadImageSchema = z.object({
  kind: z.enum(["profile", "cover"], { error: "ชนิดรูปไม่ถูกต้อง" }),
  image: z
    .file({ error: "กรุณาเลือกรูปภาพ" })
    .max(MAX_IMAGE_SIZE, { error: "ไฟล์ต้องมีขนาดไม่เกิน 5 MB" })
    .mime(IMAGE_MIME_TYPES, {
      error: "รองรับเฉพาะไฟล์ JPEG, PNG หรือ WebP",
    }),
});

/** Which picture: the profile picture or the cover. */
export type ImageKind = z.infer<typeof uploadImageSchema>["kind"];

export type UploadImageInput = z.infer<typeof uploadImageSchema>;
