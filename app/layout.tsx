import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700", "800"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Spin & Spark — Truth or Dare Party Game",
  description:
    "Pass-and-play Truth or Dare party game with realistic bottle spin physics, 7 party modes, custom questions, and instant Gemini AI prompts.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07050f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plusJakarta.variable} dark`}
    >
      <body className="min-h-dvh font-sans antialiased selection:bg-fuchsia-500/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
