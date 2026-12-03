import { UserRound } from "lucide-react";
import { Suspense } from "react";
import { AvatarPhoto } from "@/components/avatar-photo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  FriendshipActions,
  FriendshipActionsSkeleton,
} from "@/features/friend/components/friendship-actions";
import { ProfileImageUploadButton } from "./profile-image-upload-button";

interface ProfileHeaderProps {
  /** The profile's id as returned by the API. */
  id: string;
  name: string;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  /** Shows the buttons to change the pictures; hides the friend buttons. */
  isOwner: boolean;
}

/** Cover photo, profile picture and name at the top of a profile page. */
export function ProfileHeader({
  id,
  name,
  profileImageUrl,
  coverImageUrl,
  isOwner,
}: ProfileHeaderProps) {
  return (
    <section className="bg-card shadow-sm">
      <div className="mx-auto max-w-[1100px]">
        {/* The button is a sibling of the cover, not a child: children of
            role="img" are hidden from screen readers. */}
        <div className="relative">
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
          {isOwner && (
            <ProfileImageUploadButton
              kind="cover"
              withLabel
              className="absolute right-4 bottom-4 md:right-8"
            />
          )}
        </div>

        <div className="flex flex-col items-center gap-4 px-4 pb-4 md:flex-row md:items-end md:px-8">
          {/* Overlaps the bottom of the cover, as on Facebook. The wrapper
              holds the size and offset so the camera button can sit on the
              avatar's bottom-right corner. */}
          <div className="relative -mt-20 shrink-0 md:-mt-12">
            <Avatar className="size-40 ring-4 ring-card md:size-[168px]">
              {profileImageUrl ? (
                <AvatarPhoto
                  src={profileImageUrl}
                  alt={`รูปโปรไฟล์ของ ${name}`}
                  sizes="168px"
                  loading="eager"
                />
              ) : (
                <AvatarFallback className="bg-secondary">
                  <UserRound
                    className="size-24 text-muted-foreground"
                    aria-hidden="true"
                  />
                </AvatarFallback>
              )}
            </Avatar>
            {isOwner && (
              <ProfileImageUploadButton
                kind="profile"
                className="absolute right-1 bottom-2"
              />
            )}
          </div>

          <h1 className="min-w-0 text-center text-[32px] leading-tight font-bold break-words md:pb-4 md:text-left">
            {name}
          </h1>

          {/* Loads on its own: the status needs isOwner first, so waiting for
              it with the profile would delay the whole page. */}
          {!isOwner && (
            <div className="md:ml-auto md:pb-4">
              <Suspense fallback={<FriendshipActionsSkeleton />}>
                <FriendshipActions userId={id} name={name} />
              </Suspense>
            </div>
          )}
        </div>

        <Separator className="mx-4 w-auto md:mx-8" />
      </div>
    </section>
  );
}
