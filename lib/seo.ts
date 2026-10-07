import type { Metadata } from "next";
import { canonicalOrigin, indexingAllowed } from "./site-config";

export const siteUrl = canonicalOrigin(process.env.NEXT_PUBLIC_SITE_URL || undefined);
export const allowIndexing = indexingAllowed(process.env);
export const indexableRobots = {
  index: allowIndexing,
  follow: true,
  googleBot: { index: allowIndexing, follow: true, "max-image-preview": "large" as const, "max-snippet": -1, "max-video-preview": -1 },
};

export const serviceAreaJsonLd = [
  { "@type": "City", name: "Москва" },
  { "@type": "AdministrativeArea", name: "Московская область" },
  { "@type": "Country", name: "Россия" },
  { "@type": "Place", name: "СНГ" },
];

export const defaultOgImage = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "ПечатБетон — печатный бетон под ключ: Москва и МО, Россия, СНГ",
};

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}

export function jsonLdScript(data: unknown) {
  return {
    __html: JSON.stringify(data).replace(/</g, "\\u003c"),
  };
}

// Child pages replace (not merge) the parent's openGraph/twitter objects, so every page
// builds its full social block through this helper.
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
}): Metadata {
  const image = opts.image ?? defaultOgImage;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    robots: opts.noindex ? { index: false, follow: true } : indexableRobots,
    openGraph: {
      type: opts.type ?? "website",
      locale: "ru_RU",
      siteName: "ПечатБетон",
      title: opts.title,
      description: opts.description,
      url: opts.path,
      images: [image],
      ...(opts.type === "article"
        ? { publishedTime: opts.publishedTime, modifiedTime: opts.modifiedTime }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [image.url],
    },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
