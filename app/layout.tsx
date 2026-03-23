import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dua By Names",
  description:
    "A mobile-first collection of duas through the beautiful names of Allah, organized by theme."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
