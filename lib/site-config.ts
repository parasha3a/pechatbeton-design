// Canonical origin is deployment configuration, never the incoming Host header.
export function canonicalOrigin(value = "https://pechatbeton.ru"): string {
  const url = new URL(value);
  const host = url.hostname.toLowerCase();
  if (
    url.protocol !== "https:" || url.username || url.password || url.port ||
    url.pathname !== "/" || url.search || url.hash ||
    !host.includes(".") || /(?:^|\.)(?:localhost|local|test|invalid|example)$/.test(host) ||
    host.endsWith(".vercel.app") || host.endsWith(".netlify.app") ||
    /^[\d.]+$/.test(host) || host.includes(":")
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a public HTTPS production origin without a path, port or query.");
  }
  return url.origin;
}

export function indexingAllowed(env: Record<string, string | undefined>): boolean {
  const mode = env.SITE_INDEXING;
  if (mode && mode !== "enabled" && mode !== "disabled") {
    throw new Error("SITE_INDEXING must be enabled or disabled.");
  }
  // Platform previews remain noindex even if production configuration is copied.
  if ((env.VERCEL_ENV && env.VERCEL_ENV !== "production") ||
      ["deploy-preview", "branch-deploy"].includes(env.CONTEXT ?? "")) return false;
  return mode !== "disabled";
}
