import type { NextConfig } from "next";

import { venues } from "./src/platform/tenant/registry";
import { buildTenantHeaders, buildTenantRewrites } from "./src/platform/tenant/rewrites";

/**
 * Live preview in the portfolio (talha-keskin-site → docs/onizleme-izinleri.md): public pages may
 * be framed only by the origins in PORTFOLIO_ORIGINS (space separated, plain https origins).
 * Empty or unset → 'none', exactly as before. Changing the list needs a redeploy, not a code change.
 */
const portfolioOrigins = (process.env.PORTFOLIO_ORIGINS ?? "")
  .split(/\s+/)
  .filter((origin) => /^https:\/\/[a-z0-9.-]+$/i.test(origin));
const frameAncestors = portfolioOrigins.length > 0 ? portfolioOrigins.join(" ") : "'none'";

/**
 * Tenant routing (ADR-0002 v2, K-39): host-based beforeFiles rewrites built from the venue
 * registry at build time. The platform's own host comes from NEXT_PUBLIC_PLATFORM_URL.
 */
const platformHost = new URL(process.env.NEXT_PUBLIC_PLATFORM_URL ?? "http://localhost:3020")
  .hostname;
const tenantRewrites = buildTenantRewrites(venues, { platformHosts: [platformHost] });

/**
 * Security headers for every response (11-guvenlik §8). The panel gets a stricter nonce-based
 * CSP from src/proxy.ts, so the static CSP below skips it (two CSP headers would be combined
 * into the stricter intersection).
 *
 * Venue menu pages are static (ADR-0005): Next.js' own inline bootstrap scripts cannot carry a
 * per-request nonce, so 'unsafe-inline' stays. Do NOT add a script hash here: in CSP Level 2+
 * browsers a hash or nonce makes them ignore 'unsafe-inline' and Next.js' inline scripts break
 * (plan K-33). The pre-paint daypart script (ADR-0005 §2) is covered by 'unsafe-inline' too.
 */
const isDev = process.env.NODE_ENV === "development";

const publicCsp = [
  "default-src 'self'",
  // React's dev tools need eval in development only.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'none'",
  "worker-src 'self'", // per-venue service worker (D-13)
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  `frame-ancestors ${frameAncestors}`,
  "upgrade-insecure-requests",
].join("; ");

// The preview page (D-36, K-59) is framed by the panel on the same origin, nothing else.
const previewCsp = publicCsp.replace(`frame-ancestors ${frameAncestors}`, "frame-ancestors 'self'");

const workerCsp = [
  "default-src 'none'",
  "connect-src 'self' https://images.unsplash.com https://images.pexels.com",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Plan §10: venue menus are static with tag revalidation; the panel is dynamic.
  cacheComponents: true,
  // Off on purpose (DERSLER D-012, 12-performans PF-08): create-next-app 16.4.3 turns it on; a tag
  // update followed by a client navigation received a half-filled prefetch on 16.4.2 (React #412).
  partialPrefetching: false,
  experimental: {
    // Multiple root layouts (platform + one per theme, ADR-0003) leave no single layout for a
    // global 404; this is the documented convention for that case (plan K-32).
    globalNotFound: true,
    // Panel photo uploads (D-28, plan K-51): under Vercel's 4.5 MB request body limit; the
    // browser scales a larger file to 2560 px before it sends it.
    serverActions: { bodySizeLimit: "4mb" },
    // Off on purpose (K-67): Vercel restores .next/cache, and a warm build shipped the previous
    // sade.css and rakim.css beside the new markup. A cold build is about a minute longer.
    turbopackFileSystemCacheForBuild: false,
  },
  typedRoutes: true,
  // Pages read content/ (legal texts now; venue content from D-04) with "use cache"; a
  // revalidation on Vercel must find the files in the function bundle.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  images: {
    // Stock photos come from the Unsplash / Pexels CDN at the requested width (20 §6, SY-06);
    // Vercel's image optimisation is never used (plan K-16: the quota is per account).
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    qualities: [60, 75, 85, 90],
  },
  poweredByHeader: false,
  rewrites() {
    return Promise.resolve({ beforeFiles: tenantRewrites, afterFiles: [], fallback: [] });
  },
  headers() {
    return Promise.resolve([
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/((?!panel|api|sw\\.js|(?:.*/)?onizleme$).*)",
        headers: [{ key: "Content-Security-Policy", value: publicCsp }],
      },
      { source: "/onizleme", headers: [{ key: "Content-Security-Policy", value: previewCsp }] },
      {
        source: "/:prefix*/onizleme",
        headers: [{ key: "Content-Security-Policy", value: previewCsp }],
      },
      // The venue service worker (D-13) is bound by its own response's CSP: it may fetch the
      // venue's own files and the stock photo CDNs (K-16), nothing else. no-cache keeps a new
      // deploy's worker from waiting on the HTTP cache.
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Security-Policy", value: workerCsp },
          { key: "Cache-Control", value: "no-cache" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      // Self-hosted faces of the ready-made theme (K-62): names carry no hash, so a week, not
      // immutable; a changed subset gets a new file name.
      {
        source: "/fonts/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
      ...buildTenantHeaders(),
    ]);
  },
};

export default nextConfig;
