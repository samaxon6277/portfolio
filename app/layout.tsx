import type { Metadata, Viewport } from 'next';
import './globals.css';
import AppShell from '../src/components/AppShell';

// Head/metadata/fonts ported verbatim from the Vite index.html.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1.0,
  maximumScale: 5.0,
  viewportFit: 'cover',
  themeColor: '#EEF0F4',
  colorScheme: 'light', // index.html: 'light only' (Next Viewport type accepts 'light')
};

export const metadata: Metadata = {
  metadataBase: new URL('https://samaxon.site'),
  title: 'SamaXon Digital Solutions — Custom Websites, Apps & AI Automation',
  description:
    'SamaXon Digital Solutions is a founder-led digital engineering studio in Delhi-NCR, India building high-performance web platforms, mobile apps, workflow automations, and interactive prototypes in 48 hours.',
  keywords:
    'SamaXon Digital Solutions, Custom Web Development India, 48-Hour Prototype Studio, Delhi NCR Software Studio, B2B Workflow Automation, Full-Stack App Engineering, Free SEO Audit Tools',
  authors: [{ name: 'SamaXon Digital Solutions' }],
  publisher: 'SamaXon Digital Solutions',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  alternates: {
    canonical: 'https://samaxon.site/',
    languages: { 'en-in': 'https://samaxon.site/', en: 'https://samaxon.site/', 'x-default': 'https://samaxon.site/' },
  },
  icons: {
    icon: [
      { url: '/favicon.svg?v=5', type: 'image/svg+xml' },
      { url: '/favicon.png?v=5', type: 'image/png', sizes: '64x64' },
      { url: '/favicon-32x32.png?v=5', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16x16.png?v=5', type: 'image/png', sizes: '16x16' },
    ],
    apple: [{ url: '/apple-touch-icon.png?v=5', sizes: '180x180' }],
  },
  manifest: '/site.webmanifest',
  appleWebApp: { capable: true, title: 'SamaXon', statusBarStyle: 'default' },
  openGraph: {
    type: 'website',
    siteName: 'SamaXon Digital Solutions',
    locale: 'en_IN',
    title: 'SamaXon Digital Solutions | Custom Web, App & AI Automation Studio',
    description:
      'Founder-led engineering studio delivering interactive web, mobile, and AI automation prototypes in 48 hours.',
    url: 'https://samaxon.site/',
    images: [
      {
        url: 'https://samaxon.site/og-image.jpg',
        secureUrl: 'https://samaxon.site/og-image.jpg',
        type: 'image/jpeg',
        width: 1200,
        height: 630,
        alt: 'SamaXon Digital Solutions — Custom Web, App & AI Automation Studio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@samaxon_studio',
    creator: '@samaxon_studio',
    title: 'SamaXon Digital Solutions | Custom Web, App & AI Automation Studio',
    description:
      'Founder-led engineering studio delivering interactive web, mobile, and AI automation prototypes in 48 hours.',
    images: [
      { url: 'https://samaxon.site/og-image.jpg', alt: 'SamaXon Digital Solutions — 48-Hour Interactive Demo Studio' },
    ],
  },
  other: {
    'supported-color-schemes': 'light',
    'mobile-web-app-capable': 'yes',
    'format-detection': 'telephone=no',
    'geo.region': 'IN-DL',
    'geo.placename': 'Delhi-NCR, India',
    'geo.position': '28.6280;77.3649',
    ICBM: '28.6280, 77.3649',
  },
};

const STATIC_JSON_LD = "{\n        \"@context\": \"https://schema.org\",\n        \"@graph\": [\n          {\n            \"@type\": \"Organization\",\n            \"@id\": \"https://samaxon.site/#organization\",\n            \"name\": \"SamaXon Digital Solutions\",\n            \"url\": \"https://samaxon.site\",\n            \"logo\": {\n              \"@type\": \"ImageObject\",\n              \"url\": \"https://samaxon.site/assets/brand/samaxon-logo.png?v=5\",\n              \"width\": 512,\n              \"height\": 512\n            },\n            \"image\": \"https://samaxon.site/og-image.jpg\",\n            \"email\": \"samaxonofficial@gmail.com\",\n            \"telephone\": \"+91-80768-74034\",\n            \"contactPoint\": [\n              {\n                \"@type\": \"ContactPoint\",\n                \"telephone\": \"+91-80768-74034\",\n                \"contactType\": \"customer service\",\n                \"email\": \"samaxonofficial@gmail.com\",\n                \"areaServed\": [\"IN\", \"US\", \"GB\", \"AE\", \"SG\"],\n                \"availableLanguage\": [\"English\", \"Hindi\"]\n              }\n            ],\n            \"address\": {\n              \"@type\": \"PostalAddress\",\n              \"addressLocality\": \"Delhi-NCR\",\n              \"addressRegion\": \"Delhi NCR\",\n              \"addressCountry\": \"IN\"\n            },\n            \"sameAs\": [\n              \"https://www.linkedin.com/in/mohd-samar-97782a458/\",\n              \"https://twitter.com/samaxon_studio\",\n              \"https://www.instagram.com/samaxon.digital/\",\n              \"https://t.me/samaxon_studio\",\n              \"https://github.com/samaxon-studio\"\n            ]\n          },\n          {\n            \"@type\": \"ProfessionalService\",\n            \"@id\": \"https://samaxon.site/#localbusiness\",\n            \"name\": \"SamaXon Digital Solutions\",\n            \"url\": \"https://samaxon.site\",\n            \"image\": \"https://samaxon.site/og-image.jpg\",\n            \"telephone\": \"+91-80768-74034\",\n            \"email\": \"samaxonofficial@gmail.com\",\n            \"priceRange\": \"\u20b9\u20b9\",\n            \"description\": \"Founder-led digital engineering studio in Delhi-NCR, India delivering custom web platforms, mobile apps, and AI workflow automations, starting with a clickable 48-hour interactive preview.\",\n            \"address\": {\n              \"@type\": \"PostalAddress\",\n              \"addressLocality\": \"Delhi-NCR\",\n              \"addressRegion\": \"Delhi NCR\",\n              \"addressCountry\": \"IN\"\n            },\n            \"geo\": {\n              \"@type\": \"GeoCoordinates\",\n              \"latitude\": 28.6280,\n              \"longitude\": 77.3649\n            },\n            \"openingHoursSpecification\": [\n              {\n                \"@type\": \"OpeningHoursSpecification\",\n                \"dayOfWeek\": [\"Monday\", \"Tuesday\", \"Wednesday\", \"Thursday\", \"Friday\", \"Saturday\", \"Sunday\"],\n                \"opens\": \"09:00\",\n                \"closes\": \"21:00\"\n              }\n            ],\n            \"areaServed\": [\n              { \"@type\": \"City\", \"name\": \"Noida\" },\n              { \"@type\": \"City\", \"name\": \"New Delhi\" },\n              { \"@type\": \"City\", \"name\": \"Gurugram\" },\n              { \"@type\": \"Country\", \"name\": \"India\" }\n            ]\n          },\n          {\n            \"@type\": \"WebSite\",\n            \"@id\": \"https://samaxon.site/#website\",\n            \"url\": \"https://samaxon.site\",\n            \"name\": \"SamaXon Digital Solutions\",\n            \"description\": \"Custom Web, App & AI Automation Studio \u2014 Interactive Prototype in 48 Hours.\",\n            \"publisher\": {\n              \"@id\": \"https://samaxon.site/#organization\"\n            },\n            \"inLanguage\": \"en-IN\"\n          }\n        ]\n      }";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        <script
          type="application/ld+json"
          id="samaxon-static-jsonld"
          dangerouslySetInnerHTML={{ __html: STATIC_JSON_LD }}
        />
      </head>
      <body style={{ margin: 0, backgroundColor: '#EEF0F4', color: '#171A24' }}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
