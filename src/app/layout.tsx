import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ToastContainer } from "@/components/ui/toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DreamNest - Multi-Community Real Estate Platform",
  description: "Browse multiple communities, customize interiors, and get instant quotations. Your dream home awaits.",
  keywords: ["real estate", "property", "homes", "interior design", "customization", "quotations"],
  authors: [{ name: "DreamNest" }],
  openGraph: {
    title: "DreamNest - Find Your Dream Home",
    description: "Explore communities and customize your perfect living space",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "DreamNest - Multi-Community Real Estate Platform",
    description: "Browse multiple communities, customize interiors, and get instant quotations",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
        <ToastContainer />
      </body>
    </html>
  );
}
