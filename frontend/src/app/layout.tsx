import type { Metadata } from "next";
import { Space_Grotesk, Fira_Code } from "next/font/google";
import "./globals.css";
import ConditionalNavbar from "@/components/layout/ConditionalNavbar";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const firaCode = Fira_Code({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'https://disktroline.vercel.app'),
  title: {
    default: "Disktroline - Secure P2P Direct File Transfer",
    template: "%s | Disktroline"
  },
  description: "Free, unlimited, browser-based P2P file transfer. No file size limits, end-to-end encryption, and no server storage. The fastest way to share files directly.",
  keywords: [
    "P2P file transfer", "encrypted file sharing", "unlimited file share",
    "WebRTC", "direct transfer", "secure file share", "no cloud storage",
    "browser peer-to-peer", "free large file transfer", "Disktroline", "Jaywant Adhau"
  ],
  authors: [{ name: "Jaywant Adhau", url: "https://jaywant.vercel.app/" }],
  creator: "Jaywant Adhau",
  publisher: "Disktros Technologies & Solutions",
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Disktroline - The Future of File Transfer",
    description: "Send unlimited files directly between devices effectively instantly. No servers, no storage, just pure speed.",
    url: 'https://disktroline.vercel.app',
    siteName: 'Disktroline',
    images: [
      {
        url: '/og-image.jpg', // User should add this image
        width: 1200,
        height: 630,
        alt: 'Disktroline Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Disktroline - Secure P2P Direct File Transfer",
    description: "Send unlimited files directly. No servers, just speed.",
    creator: '@jaywantadhau', // Assuming handle
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'P37qYh--PZpYVl8gYEWU7M1C5CQiyxF4l-mSPksjRyE',
  },
  icons: {
    icon: '/disktros logo.svg',
    shortcut: '/disktros logo.svg',
    apple: '/disktros logo.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${firaCode.variable} font-sans antialiased`}
      >
        <ConditionalNavbar />
        {children}
      </body>

    </html>
  );
}
