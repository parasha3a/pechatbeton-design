import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { AnalyticsGoals } from "@/components/site/AnalyticsGoals";
import { Analytics } from "@/components/site/Analytics";
import { CookieConsent } from "@/components/site/CookieConsent";
import { company } from "@/lib/content/company";
import { servicePages } from "@/lib/content/services";
import { defaultOgImage, indexableRobots, jsonLdScript, serviceAreaJsonLd, siteUrl } from "@/lib/seo";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--pb-font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Печатный бетон под ключ в Москве — ПечатБетон",
    template: "%s — ПечатБетон",
  },
  description:
    "Печатный бетон в Москве и МО: базовое покрытие от 2 500 ₽/м², дорожки под ключ от 6 570 ₽/м². Фактуры, цены и реальные фотографии работ.",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: company.brandFull,
    url: siteUrl,
    images: [defaultOgImage],
  },
  twitter: { card: "summary_large_image", images: [defaultOgImage.url] },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
  },
  applicationName: "ПечатБетон",
  appleWebApp: { title: "ПечатБетон", capable: true, statusBarStyle: "black-translucent" },
  robots: indexableRobots,
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#141613",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": `${siteUrl}/#organization`,
  name: company.brandFull,
  alternateName: company.brandLatin,
  url: siteUrl,
  telephone: company.phoneHref,
  email: company.email,
  image: `${siteUrl}/og-image.jpg`,
  logo: `${siteUrl}/images/site/logo.webp`,
  priceRange: "от 2500 ₽/м²",
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address,
    addressLocality: "Москва",
    addressCountry: "RU",
  },
  areaServed: serviceAreaJsonLd,
  knowsAbout: ["Печатный бетон", "Штампованный бетон", "Пресс-бетон", "Декоративный бетон", "Отмостка", "Благоустройство территории"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Услуги по печатному бетону",
    itemListElement: servicePages.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, url: `${siteUrl}/services/${s.slug}` },
      priceSpecification: { "@type": "UnitPriceSpecification", price: s.priceFrom, priceCurrency: "RUB", unitText: "м²" },
    })),
  },
  // Exact coordinates and working days have not been confirmed by the operator.
  sameAs: [company.telegramChannelUrl, company.avitoUrl],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: company.brandFull,
  url: siteUrl,
  inLanguage: "ru-RU",
  publisher: { "@id": `${siteUrl}/#organization` },
};


export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={manrope.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLdScript([organizationJsonLd, websiteJsonLd])}
        />
      </head>
      <body>
        <div className="pb-site pb-page pb-motion pb-site--top">
          <Header />
          <main id="pb-main">{children}</main>
        </div>
        <div className="pb-site pb-motion">
          <Footer />
        </div>
        <AnalyticsGoals />
        <Analytics />
        <CookieConsent />
      </body>
    </html>
  );
}
