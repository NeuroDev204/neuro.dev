import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const sansSoft = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-sans-soft",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const description =
  "Pham Van Sy (neuro) — AI Engineer at AIDT HUTECH. Building production Vietnamese NLP, event-driven microservices, and 100% offline Rust desktop software.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://neuro.io.vn"),
  title: "Pham Van Sy (neuro) — AI & Systems Engineer",
  description,
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  keywords: [
    "AI Engineer",
    "AIDT HUTECH",
    "Morphix",
    "Rust",
    "NLP",
    "PhoBERT",
    "ONNX",
    "FastAPI",
    "Spring Boot",
    "Kafka",
    "Backend Developer",
    "Pham Van Sy",
    "Phạm Văn Sỹ",
  ],
  authors: [{ name: "Pham Van Sy", url: "https://github.com/NeuroDev204" }],
  openGraph: {
    title: "Pham Van Sy (neuro) — AI & Systems Engineer",
    description,
    type: "website",
    locale: "en_US",
    images: [{ url: "/profile.webp", width: 1000, height: 934, alt: "Pham Van Sy" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pham Van Sy (neuro) — AI & Systems Engineer",
    description,
    images: ["/profile.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sansSoft.variable} ${geistMono.variable}`}>
      <head>
        {/* AdSense site verification: must be in the server-rendered <head>, so no next/script. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7965148254310152"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
