import { UserRound } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * A user's picture as a square (friend cards), through next/image like
 * AvatarPhoto (the host is allowed in images.remotePatterns). Without a
 * picture: a person icon on a muted background.
 */
export function UserPhoto({
  src,
  alt,
  sizes,
  className,
}: {
  src: string | null;
  alt: string;
  /** Rendered width, so Next picks a small enough file. */
  sizes: string;
  /** Layout only. */
  className?: string;
}) {
  return (
    <div className={cn("relative aspect-square bg-muted", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center">
          <UserRound
            className="size-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
}
