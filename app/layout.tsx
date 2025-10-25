'use client';

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Galaxy from "../components/Galaxy";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}>
          <Galaxy transparent={false} mouseInteraction={true} mouseRepulsion={true} />
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
        {children}
        </div>
      </body>
    </html>
  );
}
