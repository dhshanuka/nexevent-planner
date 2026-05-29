import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NexEvent | Premium Event Planning & Discovery",
  description: "Create, discover, and RSVP to physical and virtual events. Experience seamless gathering orchestration with NexEvent.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased dark`}>
      <body className="min-h-screen flex flex-col bg-slate-950 text-zinc-100">
        <Providers>
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>
          <footer className="border-t border-white/5 bg-slate-950/45 py-8 text-center text-xs text-zinc-500">
            <p>© {new Date().getFullYear()} NexEvent. Built with Next.js, Tailwind CSS, Prisma, and SQLite.</p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
