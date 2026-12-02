import { UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

interface ProfileHeaderProps {
  name: string;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
}

/** Cover photo, profile picture and name at the top of a profile page. */
export function ProfileHeader({
  name,
  profileImageUrl,
  coverImageUrl,
}: ProfileHeaderProps) {
  return (
    <section className="bg-card shadow-sm">
      <div className="mx-auto max-w-[1100px]">
        {/* Cover photo. Without one, a grey gradient like Facebook's. */}
        <div
          className="h-48 bg-linear-to-b from-secondary to-muted-foreground/40 bg-cover bg-center sm:h-80 md:rounded-b-lg lg:h-[400px]"
          style={
            coverImageUrl
              ? { backgroundImage: `url(${JSON.stringify(coverImageUrl)})` }
              : undefined
          }
          role={coverImageUrl ? "img" : undefined}
          aria-label={coverImageUrl ? `รูปปกของ ${name}` : undefined}
        />

        <div className="flex flex-col items-center gap-4 px-4 pb-4 md:flex-row md:items-end md:px-8">
          {/* Overlaps the bottom of the cover, as on Facebook. */}
          <Avatar className="-mt-20 size-40 shrink-0 ring-4 ring-card md:-mt-12 md:size-[168px]">
            {profileImageUrl && (
              <AvatarImage src={profileImageUrl} alt={`รูปโปรไฟล์ของ ${name}`} />
            )}
            <AvatarFallback className="bg-secondary">
              <UserRound
                className="size-24 text-muted-foreground"
                aria-hidden="true"
              />
            </AvatarFallback>
          </Avatar>

          <h1 className="min-w-0 text-center text-[32px] leading-tight font-bold break-words md:pb-4 md:text-left">
            {name}
          </h1>
        </div>

        <Separator className="mx-4 w-auto md:mx-8" />
      </div>
    </section>
  );
}
