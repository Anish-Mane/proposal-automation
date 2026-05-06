import type { Metadata } from "next";
import { Inter, Outfit, Noto_Sans } from "next/font/google"; // Modern fonts
import { Navbar } from "@/components/navbar";
import { ToastProvider } from "@/components/ui/toast-simple";
import { SpeedInsights } from '@vercel/speed-insights/next';
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const noto = Noto_Sans({ subsets: ["latin"], variable: "--font-noto", weight: ['400', '700', '900'] });

export const metadata: Metadata = {
  title: "Indlabs - Proposal & Inventory",
  description: "Advanced Proposal Automation System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${outfit.variable} ${noto.variable} font-sans antialiased min-h-screen bg-background`}>
        <ToastProvider>
          <Navbar />
          <main className="container mx-auto py-8">
            {children}
          </main>
        </ToastProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
