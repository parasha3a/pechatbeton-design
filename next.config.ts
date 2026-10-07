import type { NextConfig } from "next";
import { canonicalOrigin, indexingAllowed } from "./lib/site-config";

canonicalOrigin(process.env.NEXT_PUBLIC_SITE_URL || undefined);
const allowIndexing = indexingAllowed(process.env);

const nextConfig: NextConfig = {
  output: "standalone",
  // Open the dev server from phones/tablets on the local network (http://<LAN-IP>:3000): without this
  // Next.js blocks the HMR websocket and the page never hydrates, so every JS animation stays dead.
  allowedDevOrigins: ["127.0.0.1", "192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  compress: true,
  poweredByHeader: false,
  // Permanent redirects from the old WordPress site so existing rankings and backlinks carry over.
  async redirects() {
    const permanent = true;
    return [
      { source: "/wp-sitemap.xml", destination: "/sitemap.xml", permanent },
      { source: "/portfolio", destination: "/works", permanent },
      { source: "/about-us-3", destination: "/about", permanent },
      { source: "/contact-us", destination: "/contacts", permanent },
      { source: "/requisites", destination: "/contacts", permanent },
      { source: "/home-architecture-studio", destination: "/", permanent },
      // Unrelated/deleted WordPress URLs return 404 rather than redirecting to home.
      { source: encodeURI("/печатный-бетон-своими-руками"), destination: "/blog/pechatnyj-beton-svoimi-rukami", permanent },
      { source: encodeURI("/секреты-долговечности-печатного-бет"), destination: "/blog/sekrety-dolgovechnosti-pechatnogo-betona", permanent },
      { source: encodeURI("/печатный-бетон-преобразите-свой-двор"), destination: "/blog/preobrazite-dvor-bez-lishnih-zatrat", permanent },
      { source: encodeURI("/метод-укладки-печатного-бетона"), destination: "/blog/metod-ukladki-pechatnogo-betona", permanent },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          ...(!allowIndexing ? [{ key: "X-Robots-Tag", value: "noindex, follow" }] : []),
        ],
      },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
