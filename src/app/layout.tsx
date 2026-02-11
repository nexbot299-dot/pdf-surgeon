import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDF Surgeon",
  description: "Merge, edit, and convert PDFs with ease",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
