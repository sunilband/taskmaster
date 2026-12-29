import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Geist, Teko } from "next/font/google";
import { Aurora } from "@/components/aurora";
import RegisterSW from "@/components/register-sw";
import { Toaster } from "@/components/ui/sonner";
import { SITE_URL, TAGLINE } from "@/utils/site";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const teko = Teko({ weight: "600", subsets: ["latin"], variable: "--font-teko" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Task Master", template: "%s | Task Master" },
  description: `${TAGLINE} Add details, set priorities, and see at a glance what is active, paused and done.`,
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Task Master" },
  openGraph: { type: "website", siteName: "Task Master", locale: "en" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#140504" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${geist.variable} ${teko.variable}`}>
      <body className="antialiased">
        <Aurora />
        {children}
        <Toaster position="bottom-center" />
        <RegisterSW />
      </body>
    </html>
  );
}
