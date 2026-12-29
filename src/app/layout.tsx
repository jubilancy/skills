/**
 * Root application layout for the statically exported marketplace site.
 *
 * Responsibilities:
 * - publish stable metadata for the marketplace shell
 * - render the persistent header and plugin navigation used across pages
 * - host the routed page content within the shared page frame
 *
 * Dependency rules:
 * - imports configuration from the catalog module
 * - does not perform GitHub or marketplace business logic directly
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Newsreader } from "next/font/google";
import localFont from "next/font/local";
import Footer from "@/components/Footer";
import MobileHeaderMenu, { type MobileHeaderMenuItem } from "@/components/MobileHeaderMenu";
import StructuredData from "@/components/StructuredData";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";
import { ADD_SKILL_URL, MARKETPLACE } from "@/lib/catalog";
import {
  SEO_KEYWORDS,
  buildOrganizationStructuredData,
  buildWebsiteStructuredData,
  getHomeUrl,
  getRssUrl,
  getSocialPreviewImageUrl,
} from "@/lib/seo";
import { getThemeBootstrapScript } from "@/lib/theme";

/** Body face, shared with glosse.me and notes.glosse.me. */
const luxiMono = localFont({
  src: [
    { path: "../fonts/luximr.ttf", weight: "400", style: "normal" },
    { path: "../fonts/luximb.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});

/** Title face, shared with notes.glosse.me. */
const newsreader = Newsreader({
  subsets: ["latin"],
  style: "italic",
  variable: "--font-title",
  display: "swap",
});

/**
 * Static metadata used by Next.js during build and export.
 */
export const metadata: Metadata = {
  metadataBase: new URL(MARKETPLACE.siteUrl),
  title: {
    template: `%s | ${MARKETPLACE.title}`,
    default: MARKETPLACE.title,
  },
  description: MARKETPLACE.description,
  applicationName: MARKETPLACE.title,
  creator: MARKETPLACE.owner.name,
  publisher: MARKETPLACE.owner.name,
  keywords: SEO_KEYWORDS,
  icons: {
    icon: [{ url: getHomeUrl() + "favicon.png", type: "image/png" }],
    shortcut: [{ url: getHomeUrl() + "favicon.png", type: "image/png" }],
    apple: [{ url: getHomeUrl() + "favicon.png", type: "image/png" }],
  },
  alternates: {
    canonical: getHomeUrl(),
    languages: {
      en: getHomeUrl(),
      "x-default": getHomeUrl(),
    },
    types: {
      "application/rss+xml": getRssUrl(),
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: MARKETPLACE.title,
    url: getHomeUrl(),
    title: MARKETPLACE.title,
    description: MARKETPLACE.description,
    images: [
      {
        url: getSocialPreviewImageUrl(),
        width: 1200,
        height: 630,
        alt: `${MARKETPLACE.title} social preview`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: MARKETPLACE.title,
    description: MARKETPLACE.description,
    images: [getSocialPreviewImageUrl()],
  },
};

/**
 * Precomputed mobile-only navigation entries that move out of the header row on phones.
 */
const MOBILE_MENU_ITEMS: MobileHeaderMenuItem[] = [
  { key: "skills", href: "/skills", label: "All skills", iconKey: "skills", isExternal: false },
  { key: "guides", href: "/guides", label: "Learn", iconKey: "guides", isExternal: false },
  { key: "add", href: ADD_SKILL_URL, label: "Add a skill", iconKey: "add", isExternal: true },
];

/**
 * Wraps all routed pages in the shared marketplace chrome.
 *
 * @param children Rendered page content for the active route.
 * @returns The full application shell for the marketplace site.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${luxiMono.variable} ${newsreader.variable}`}>
      <body suppressHydrationWarning className="min-h-screen overflow-x-hidden font-sans text-gray-950 dark:text-gray-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-gray-900 focus:shadow-lg dark:focus:bg-stone-950 dark:focus:text-white"
        >
          Skip to main content
        </a>
        <script dangerouslySetInnerHTML={{ __html: getThemeBootstrapScript() }} />
        <StructuredData data={[buildOrganizationStructuredData(), buildWebsiteStructuredData()]} />
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="inline-flex min-h-11 items-center font-bold text-gray-900 dark:text-white">
            {MARKETPLACE.title}
          </Link>
          <div className="flex items-center gap-2">
            <nav className="hidden items-center text-sm text-gray-600 dark:text-gray-300 md:flex">
              <Link href="/skills" className="inline-flex min-h-11 items-center px-3 hover:text-brand-700 dark:hover:text-brand-300">
                All skills
              </Link>
              <Link href="/guides" className="inline-flex min-h-11 items-center px-3 hover:text-brand-700 dark:hover:text-brand-300">
                Learn
              </Link>
              <a href={ADD_SKILL_URL} className="inline-flex min-h-11 items-center px-3 hover:text-brand-700 dark:hover:text-brand-300">
                Add a skill
              </a>
            </nav>
            <ThemeToggle />
            <MobileHeaderMenu items={MOBILE_MENU_ITEMS} />
          </div>
        </header>
        <main id="main-content" className="mx-auto max-w-6xl px-4 py-4 sm:px-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

