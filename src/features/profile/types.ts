/** What a profile page shows. */
export interface Profile {
  name: string;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  /** When the user joined, as an ISO date string. */
  createdAt: string;
}
