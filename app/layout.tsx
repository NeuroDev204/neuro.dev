import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
  preload: false,
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

const description =
  "Phạm Văn Sỹ (neuro) — Kỹ sư Phần mềm & AI, Freelance Full-stack Developer. Thiết kế, lập trình và bàn giao trọn gói Web doanh nghiệp, Backend chịu tải, AI tiếng Việt và hạ tầng AWS Cloud.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://neuro.io.vn"),
  alternates: {
    canonical: "/",
  },
  title: "Phạm Văn Sỹ (neuro) — Kỹ sư Phần mềm & AI · Freelance Full-stack",
  description,
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  keywords: [
    "Freelance Developer",
    "AI Engineer",
    "Full-stack Developer",
    "Phạm Văn Sỹ",
    "Pham Van Sy",
    "neuro",
    "Next.js",
    "Spring Boot",
    "AWS DevOps",
    "Morphix",
    "Rust",
    "PhoBERT",
  ],
  authors: [{ name: "Pham Van Sy", url: "https://github.com/NeuroDev204" }],
  openGraph: {
    url: "https://neuro.io.vn/",
    siteName: "Phạm Văn Sỹ (neuro)",
    title: "Phạm Văn Sỹ (neuro) — Kỹ sư Phần mềm & AI · Freelance Full-stack",
    description,
    type: "website",
    locale: "vi_VN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Phạm Văn Sỹ (neuro) — Kỹ sư Phần mềm & AI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Phạm Văn Sỹ (neuro) — Kỹ sư Phần mềm & AI · Freelance Full-stack",
    description,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript = `(function(){try{var s=localStorage.getItem('portfolio-theme');var d=s==='dark';document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${beVietnam.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* AdSense site verification: must be in the server-rendered <head>, so no next/script. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7965148254310152"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-[#FAFAFA] dark:bg-[#09090B] text-[#18181B] dark:text-zinc-100 antialiased selection:bg-[#7C5CBF]/15 dark:selection:bg-[#8B5CF6]/30 selection:text-[#6B4BA8] dark:selection:text-blue-200 transition-colors duration-300">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
