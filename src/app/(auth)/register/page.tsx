import type { Metadata } from "next";
import { RegisterCard } from "@/features/auth/components/register-card";

export const metadata: Metadata = {
  title: "สมัคร | Fakebuck",
};

export default function RegisterPage() {
  return <RegisterCard />;
}
