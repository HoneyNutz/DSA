import type { Metadata } from "next";
import { EB_Garamond, Open_Sans } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import DevUserSwitcher from "@/components/DevUserSwitcher";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  display: "swap",
});

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DSA Portal",
  description: "Search and manage Data Sharing Agreements",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${openSans.variable} ${ebGaramond.variable} antialiased`}>

        <header className="border-b bg-surface/70 backdrop-blur supports-[backdrop-filter]:bg-surface/60 md-elevation-1">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="md-title-medium font-semibold link-brand">DSA Portal</Link>
            <nav className="flex items-center gap-4 md-label-large">
              <Link className="link-brand" href="/submit">Submit</Link>
              <Link className="link-brand" href="/admin">Admin</Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <div className="mx-auto max-w-6xl px-4">
          {children}
        </div>
        
        <DevUserSwitcher />

        <footer className="mt-10 border-t">
          <div className="mx-auto max-w-6xl px-4 py-6 grid grid-cols-1 sm:grid-cols-3 gap-4 md-body-medium">
            <div>
              <div className="md-title-medium font-semibold" style={{ color: '#0a2240' }}>DSA Portal</div>
              <p className="text-secondary mt-1 md-body-medium">Data Sharing Agreement management platform</p>
            </div>
            <div className="flex flex-col gap-1">
              <Link href="/submit" className="link-brand">Submit</Link>
              <Link href="/admin" className="link-brand">Admin</Link>
            </div>
            <div className="flex flex-col gap-1">
              <a href="#" className="link-brand">Accessibility</a>
              <a href="#" className="link-brand">Privacy</a>
              <a href="#" className="link-brand">Contact</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
