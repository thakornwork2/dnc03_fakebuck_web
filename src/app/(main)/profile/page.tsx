import type { Metadata } from "next";
import { ProfileView } from "@/features/profile/components/profile-view";
import type { Profile } from "@/features/profile/types";

export const metadata: Metadata = {
  title: "โปรไฟล์ | Fakebuck",
};

// TODO: replace with the signed-in user from GET /auth/me.
const MOCK_PROFILE: Profile = {
  name: "ชื่อผู้ใช้",
  bio: "สวัสดีครับ ยินดีที่ได้รู้จัก",
  profileImageUrl: null,
  coverImageUrl: null,
  createdAt: "2026-12-01T05:30:00.000Z",
};

/** The signed-in user's own profile. UI only for now (mock data). */
export default function ProfilePage() {
  return <ProfileView profile={MOCK_PROFILE} />;
}
