import { getProfile } from "../queries/profile.query";
import { ProfileView } from "./profile-view";

/** Loads a user's profile and shows it. Must be inside <Suspense>. */
export async function UserProfile({
  userId,
}: {
  /** From the route params: only known at request time. */
  userId: Promise<string>;
}) {
  const profile = await getProfile(await userId);
  return <ProfileView profile={profile} />;
}
