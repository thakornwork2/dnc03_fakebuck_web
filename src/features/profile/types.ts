/** What a profile page shows. */
export interface Profile {
  /** As returned by the API; compare with the signed-in user's id. */
  id: string;
  name: string;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  /** When the user joined, as an ISO date string. */
  createdAt: string;
}
