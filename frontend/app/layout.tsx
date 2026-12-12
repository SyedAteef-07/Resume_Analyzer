import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ResumeAI | Resume match analysis", template: "%s | ResumeAI" },
  description: "Compare your resume with a job description and see the skills and evidence behind your match.",
  icons: { icon: "/brand.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header">
          <div className="shell header-inner">
            <Link href="/" className="brand"><span aria-hidden="true">R</span>ResumeAI</Link>
            <nav aria-label="Main navigation">
              <Link href="/dashboard">Analyze</Link>
              <Link href="/history">History</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="shell footer">ResumeAI <span>Resume and job description comparison</span></footer>
      </body>
    </html>
  );
}
