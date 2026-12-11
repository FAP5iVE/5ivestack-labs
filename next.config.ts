import type { NextConfig } from "next";

// Security headers (decisions D-45 and D-57).
// Content-Security-Policy: this site loads nothing from other websites (fonts, images and scripts
// are all its own; the form posts to its own /api/consult; the email provider is called by the
// server, not the browser). So every source is 'self', plus:
//  - data: and blob: for images (next/image placeholders, canvas),
//  - 'unsafe-inline' for scripts and styles. Next.js writes small inline bootstrap scripts into
//    statically built pages and React uses inline style attributes. Removing 'unsafe-inline' from
//    script-src needs a per-request nonce, which forces every page to render on demand (D-57).
//  - 'unsafe-eval' and WebSocket only in development (React dev tools and hot reload).
// upgrade-insecure-requests is left out on purpose: it would break a local `next start` over http.
// To log problems without blocking anything, set CSP_REPORT_ONLY=true and redeploy.
const dev = process.env.NODE_ENV === "development";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${dev ? " ws: wss:" : ""}`,
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  {
    key:
      process.env.CSP_REPORT_ONLY === "true"
        ? "Content-Security-Policy-Report-Only"
        : "Content-Security-Policy",
    value: csp,
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  // Do not advertise the framework in response headers.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
