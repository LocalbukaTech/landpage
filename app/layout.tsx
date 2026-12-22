import type { Metadata, Viewport } from "next";
import { Nunito_Sans, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";
import { ScrollToTop } from "@/components/common";
import { CookieConsentBanner } from "@/components/common/CookieConsentBanner";
import { GoogleAnalytics } from "@/components/google-analytics";
import { AnalyticsPageView } from "@/components/analytics-page-view";
import { PATHNAME_HEADER, SITE_URL, isPublicContentPath } from "@/lib/site";
import { isMissingBlogPost } from "@/lib/blog-server";

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
  weight: ["300", "400", "600", "700", "800", "900"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const hakuna = localFont({
  src: "../public/fonts/Hakuna.otf",
  variable: "--font-display",
  weight: "400",
  display: "swap",
});

// Site configuration
const siteConfig = {
  name: "LocalBuka",
  description:
    "Find the best restaurants - from hidden gems to local favorites - in any city. Discover authentic Nigerian cuisine, local food spots, and culinary experiences near you.",
  url: SITE_URL,
  ogImage: "/images/og-image.png",
  keywords: [
    "LocalBuka",
    "restaurants",
    "Nigerian cuisine",
    "local food",
    "food discovery",
    "restaurant finder",
    "buka",
    "African food",
    "food delivery",
    "restaurant reviews",
    "nearby restaurants",
    "food app",
    "culinary experiences",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBBE15" },
    { media: "(prefers-color-scheme: dark)", color: "#0A1F44" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "./",
  },

  // Basic metadata
  title: {
    default: "LocalBuka - Taste the world, one plate at a time",
    template: "%s | LocalBuka",
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: "LocalBuka Team", url: siteConfig.url }],
  creator: "LocalBuka",
  publisher: "LocalBuka",

  // Favicon and icons
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  // Manifest for PWA
  manifest: "/manifest.json",

  // Open Graph metadata for social sharing
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: "LocalBuka - Taste the world, one plate at a time",
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "LocalBuka - Discover local restaurants and authentic cuisine",
      },
    ],
  },

  // Twitter Card metadata
  twitter: {
    card: "summary_large_image",
    title: "LocalBuka - Taste the world, one plate at a time",
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: "@localbuka",
    site: "@localbuka",
  },

  // Robots directives
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Verification tags
  verification: {
    google: "rHMJyMhob2VyENTxqizb6NjC-N5FxDIdiveFvQB3jBg", // Replace with actual verification code
  },

  // Additional metadata
  category: "Food & Drink",

  // Other metadata
  other: {
    "google-adsense-account": "ca-pub-2319578381550272",
  },
};

import Script from "next/script";

import { cookies, headers } from "next/headers";
import type { User } from "@/lib/api/services/auth.service";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = (await headers()).get(PATHNAME_HEADER);
  // No ad code on missing blog posts either (they answer with a 404 page)
  const loadAdSense =
    isPublicContentPath(pathname) && !(await isMissingBlogPost(pathname));
  const cookieStore = await cookies();
  const userCookie = cookieStore.get("localbuka_user")?.value;
  const tokenCookie = cookieStore.get("localbuka_user_token")?.value;

  let initialUser: User | null = null;
  if (userCookie) {
    try {
      initialUser = JSON.parse(userCookie);
    } catch (e) {
      console.error("Failed to parse user cookie", e);
    }
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google AdSense verification & Auto Ads script (native SSR <head> tag).
            Content pages only: never on login, admin, account or unknown URLs. */}
        {loadAdSense && (
          <script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2319578381550272"
            crossOrigin="anonymous"
          />
        )}

        {/* Preconnect to external domains for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        {/* Schema.org Structured Data (Organization, WebSite, SearchAction & WebApplication) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://www.localbuka.com/#organization",
                  name: "LocalBuka",
                  url: "https://www.localbuka.com",
                  logo: {
                    "@type": "ImageObject",
                    url: "https://www.localbuka.com/images/localBuka_logo.png",
                  },
                  description: siteConfig.description,
                  sameAs: [
                    "https://www.linkedin.com/company/localbuka/",
                    "https://www.instagram.com/localbuka_app",
                    "https://www.tiktok.com/@localbuka_app",
                    "https://x.com/LocalBuka_app",
                    "https://web.facebook.com/people/Local-Buka/61569877310017/",
                    "https://www.youtube.com/@LocalBuka__App",
                  ],
                  contactPoint: {
                    "@type": "ContactPoint",
                    email: "support@localbuka.com",
                    contactType: "customer support",
                    areaServed: "NG",
                    availableLanguage: ["English"],
                  },
                },
                {
                  "@type": "WebSite",
                  "@id": "https://www.localbuka.com/#website",
                  url: "https://www.localbuka.com",
                  name: "LocalBuka",
                  publisher: {
                    "@id": "https://www.localbuka.com/#organization",
                  },
                  potentialAction: {
                    "@type": "SearchAction",
                    target: "https://www.localbuka.com/search?q={search_term_string}",
                    "query-input": "required name=search_term_string",
                  },
                },
                {
                  "@type": "WebApplication",
                  name: "LocalBuka",
                  url: "https://www.localbuka.com",
                  applicationCategory: "LifestyleApplication",
                  operatingSystem: "Web, iOS, Android",
                  offers: {
                    "@type": "Offer",
                    price: "0",
                    priceCurrency: "NGN",
                  },
                },
                {
                  "@type": "ItemList",
                  "@id": "https://www.localbuka.com/#navigation",
                  name: "Main Navigation",
                  itemListElement: [
                    {
                      "@type": "SiteNavigationElement",
                      position: 1,
                      name: "About Us",
                      url: "https://www.localbuka.com/about-us",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 2,
                      name: "Contact Us",
                      url: "https://www.localbuka.com/contact",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 3,
                      name: "Discover Bukas",
                      url: "https://www.localbuka.com/buka",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 4,
                      name: "Community",
                      url: "https://www.localbuka.com/community",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 5,
                      name: "Blog",
                      url: "https://www.localbuka.com/blog",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 6,
                      name: "FAQs",
                      url: "https://www.localbuka.com/faqs",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 7,
                      name: "Privacy Policy & Terms",
                      url: "https://www.localbuka.com/privacy",
                    },
                  ],
                },
              ],
            }),
          }}
        />
      </head>
      {/* Body start here */}
      <body
        className={`${nunitoSans.variable} ${plusJakartaSans.variable} ${hakuna.variable} font-sans antialiased`}
      >
        <Script id="google-consent-mode-v2" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            // Visitors in the EEA, UK and Switzerland start denied until they accept
            gtag('consent', 'default', {
              'ad_storage': 'denied',
              'ad_user_data': 'denied',
              'ad_personalization': 'denied',
              'analytics_storage': 'denied',
              'region': ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'],
              'wait_for_update': 500
            });
            gtag('consent', 'default', {
              'ad_storage': 'granted',
              'ad_user_data': 'granted',
              'ad_personalization': 'granted',
              'analytics_storage': 'granted',
              'wait_for_update': 500
            });
          `}
        </Script>
        <Script id="clarity-script" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "w03esrpked");
          `}
        </Script>
        <GoogleAnalytics gaId="G-7VR656FT47" />
        <AnalyticsPageView />
        <ScrollToTop />
        <Providers initialUser={initialUser} initialToken={tokenCookie}>
          {children}
          <CookieConsentBanner />
        </Providers>
      </body>
    </html>
  );
}
