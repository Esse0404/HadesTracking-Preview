import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Hades Portal",
  description: "Track your guild's progress in Soul Arena",
  icons: {
    icon: "/hades.webp",
    shortcut: "/hades.webp",
    apple: "/hades.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full overflow-x-hidden">
      <body
        className={`font-sans antialiased min-h-screen overflow-x-hidden bg-red-950`}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
