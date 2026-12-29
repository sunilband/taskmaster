import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Geist, Teko } from "next/font/google";
import { Aurora } from "@/components/aurora";
import RegisterSW from "@/components/register-sw";
import { Splash } from "@/components/splash";
import { Toaster } from "@/components/ui/sonner";
import { SITE_URL, TAGLINE } from "@/utils/site";
import { SPLASHES } from "@/utils/splash";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const teko = Teko({ weight: "600", subsets: ["latin"], variable: "--font-teko" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Task Master", template: "%s | Task Master" },
  description: `${TAGLINE} Add details, set priorities, and see at a glance what is active, paused and done.`,
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black",
    title: "Task Master",
    startupImage: SPLASHES.map(({ size, media }) => ({ url: `/splash/${size}`, media })),
  },
  // Next only writes the newer name; iOS ignores the launch images without this one.
  other: { "apple-mobile-web-app-capable": "yes" },
  openGraph: { type: "website", siteName: "Task Master", locale: "en" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#140504" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${geist.variable} ${teko.variable}`}>
      <body className="antialiased">
        <Splash />
        <Aurora />
        {children}
        <Toaster position="bottom-center" />
        <RegisterSW />
      </body>
    </html>
  );
}
