import type { Metadata } from "next";
import {
  Barlow_Condensed,
  Great_Vibes,
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-condensed",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-signature",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://nasrin-portfolio.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  title: "Nasrin Akther — AI Video & Ad Creative Producer",
  description:
    "Photorealistic product commercials (OVCs), 3D AI animation, multi-shot character consistency, and product lifestyle ad visuals for DTC brands and creative agencies worldwide.",
  openGraph: {
    title: "Nasrin Akther — AI Video & Ad Creative Producer",
    description:
      "AI product commercials, 3D animated campaigns, and character-locked ad visuals built from brief to finished cut.",
    type: "website",
    url: "/",
    images: [
      {
        url: "/media/posters/ai-video-showreel.jpg",
        width: 1280,
        height: 720,
        alt: "Nasrin Akther — AI Video & Ad Creative Producer Showreel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nasrin Akther — AI Video & Ad Creative Producer",
    description:
      "AI product commercials, 3D animated campaigns, and character-locked ad visuals built from brief to finished cut.",
    images: ["/media/posters/ai-video-showreel.jpg"],
  },
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var t = localStorage.getItem('nasrin-theme');
    var theme = (t === 'light' || t === 'dark') ? t : 'dark';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${barlowCondensed.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} ${greatVibes.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] antialiased selection:bg-[var(--accent)]/25">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
