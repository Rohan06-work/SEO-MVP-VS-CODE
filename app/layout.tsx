import "./globals.css";
import type { Metadata } from "next";
import { Footer, Navbar } from "@/components/layout";

export const metadata: Metadata = {
  title: {
    default: "Vibe SEO | AI SEO Content Factory",
    template: "%s | Vibe SEO",
  },
  description:
    "Vibe SEO helps teams research, brief, draft, optimize, audit, and publish SEO content in one AI-powered workflow.",
  keywords: [
    "AI SEO",
    "SEO content workflow",
    "keyword clustering",
    "AI content generation",
    "SEO audit platform",
  ],
  category: "software",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Vibe SEO | AI SEO Content Factory",
    description:
      "One smoother platform for keyword research, AI writing, SEO scoring, audits, and publishing workflows.",
    type: "website",
    siteName: "Vibe SEO",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vibe SEO | AI SEO Content Factory",
    description:
      "Research, write, optimize, and publish SEO content in one AI-powered workflow.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
