import type { Metadata } from "next";
import { LoginCard } from "@/features/auth/components/login-card";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบ | Fakebuck",
};

export default function LoginPage() {
  return <LoginCard />;
}
