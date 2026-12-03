"use client";

import { Camera } from "lucide-react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useRef, useTransition, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { uploadImageAction } from "../actions/upload-image.action";
import {
  IMAGE_MIME_TYPES,
  uploadImageSchema,
  type ImageKind,
} from "../schemas/upload-image.schema";

const LABEL: Record<ImageKind, string> = {
  profile: "เปลี่ยนรูปโปรไฟล์",
  cover: "แก้ไขรูปหน้าปก",
};

/**
 * Camera button that picks an image and uploads it at once (no preview).
 * Only rendered on the owner's profile. On success the page is refreshed so
 * the profile and the header avatar load the new picture.
 */
export function ProfileImageUploadButton({
  kind,
  withLabel = false,
  className,
}: {
  kind: ImageKind;
  /**
   * false: round icon-only button (profile picture).
   * true: icon + text, icon only below `sm` (cover, like Facebook).
   */
  withLabel?: boolean;
  /** Position only (e.g. absolute in a corner). */
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0];
    // Reset so picking the same file again still fires change.
    event.target.value = "";
    if (!image) return;

    // Checked here first so a wrong file never leaves the browser. The type
    // comes from the file name; the API checks the real content.
    const parsed = uploadImageSchema.safeParse({ kind, image });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message);
      return;
    }

    const formData = new FormData();
    formData.set("kind", kind);
    formData.set("image", image);

    startTransition(async () => {
      let result;
      try {
        result = await uploadImageAction(formData);
      } catch (error) {
        unstable_rethrow(error);
        // Next server down, or the body went over bodySizeLimit.
        console.error(error);
        toast.error("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
        return;
      }

      if (result.ok) {
        // Inside the transition, so the spinner stays until the new picture
        // is rendered.
        router.refresh();
        return;
      }

      toast.error(
        result.fieldErrors.image ??
          result.formError ??
          "อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
      );
      if (result.signedOut) {
        // The action deleted the cookie, so the proxy sends the refresh to /login.
        router.refresh();
      }
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size={withLabel ? "lg" : "icon-lg"}
        // rounded-full: Facebook's round camera button; Button has no round size.
        className={cn(!withLabel && "rounded-full", className)}
        // Same as the visible text, so the button has a name when the text
        // is hidden on small screens.
        aria-label={LABEL[kind]}
        title={LABEL[kind]}
        disabled={isPending}
        onClick={() => inputRef.current?.click()}
      >
        {isPending ? (
          <Spinner data-icon={withLabel ? "inline-start" : undefined} />
        ) : (
          <Camera
            data-icon={withLabel ? "inline-start" : undefined}
            aria-hidden="true"
          />
        )}
        {withLabel && <span className="hidden sm:inline">{LABEL[kind]}</span>}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_MIME_TYPES.join(",")}
        hidden
        onChange={onFileChange}
      />
    </>
  );
}
