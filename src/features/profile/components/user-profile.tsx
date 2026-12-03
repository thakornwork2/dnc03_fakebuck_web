import { getCurrentUser } from "@/features/auth/queries/current-user.query";
import { getProfile } from "../queries/profile.query";
import { ProfileView } from "./profile-view";

/** Loads a user's profile and shows it. Must be inside <Suspense>. */
export async function UserProfile({
  userId,
}: {
  /** From the route params: only known at request time. */
  userId: Promise<string>;
}) {
  // getCurrentUser is cached per request and the header already calls it,
  // so this adds no API call.
  const [profile, currentUser] = await Promise.all([
    getProfile(await userId),
    getCurrentUser(),
  ]);
  // Compare with the id the API returned, not the one in the URL: the API
  // also accepts the same UUID in upper case.
  const isOwner = currentUser.id === profile.id;
  // Pass only the boolean, never the current user (it has the email).
  return <ProfileView profile={profile} isOwner={isOwner} />;
}
