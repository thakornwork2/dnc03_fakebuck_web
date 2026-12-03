import Image from "next/image";

/**
 * A user's picture inside shadcn's <Avatar>, through next/image (resized and
 * served as WebP/AVIF by Next). Use instead of <AvatarImage>, which is a plain
 * <img> and also preloads the full-size original to track its load status.
 *
 * Render <AvatarFallback> only when there is no URL: without <AvatarImage>
 * the Avatar never learns that an image loaded, so a fallback next to this
 * would always show.
 *
 * The URL host must be allowed in `images.remotePatterns` (next.config.ts).
 */
export function AvatarPhoto({
  src,
  alt,
  sizes,
  loading,
}: {
  src: string;
  alt: string;
  /** Rendered width, e.g. "40px", so Next picks a small enough file. */
  sizes: string;
  /** "eager" for an avatar above the fold that matters on load. */
  loading?: "eager" | "lazy";
}) {
  return (
    // fill: <Avatar> is `relative` and sets the size.
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={loading}
      className="rounded-full object-cover"
    />
  );
}
