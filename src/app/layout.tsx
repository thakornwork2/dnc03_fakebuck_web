import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fakebuck",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("font-sans", ibmPlexSans.variable)}>
      <body>
        {children}
        {/* The app has no dark mode yet (nothing sets .dark), so keep toasts
            light even when the OS is dark. */}
        <Toaster theme="light" />
      </body>
    </html>
  );
}
