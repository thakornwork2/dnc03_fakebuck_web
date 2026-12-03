/** Shown when a user has no display name (other users never see the email). */
const FALLBACK_NAME = "ผู้ใช้ Fakebuck";

/**
 * The name to show for a user: the profile page, friend cards and lists all
 * use this, so the same user always has the same name.
 */
export function profileName(user: { displayName: string | null }): string {
  return user.displayName ?? FALLBACK_NAME;
}
