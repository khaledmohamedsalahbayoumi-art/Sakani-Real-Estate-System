import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Baseline security headers. In production set the same headers on the web
// server / host that serves the built files.
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

// Admin panel runs on its own port, separate from the public site (5173).
/**
 * Content-Security-Policy written into the built index.html: only our own
 * scripts run, and data can only be sent to the API. Build only, because the
 * dev server relies on inline scripts.
 */
function contentSecurityPolicy(apiUrl) {
  const api = new URL(apiUrl).origin;
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    `img-src 'self' data: blob: https: ${api}`,
    `media-src 'self' blob: https: ${api}`,
    `connect-src 'self' ${api} https://api.cloudinary.com`,
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  return {
    name: "content-security-policy",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: policy },
        injectTo: "head-prepend",
      },
    ],
  };
}

const DEFAULT_API_URL = "http://127.0.0.1:8000/api"; // same fallback as src/services/api.js

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    contentSecurityPolicy(loadEnv(mode, import.meta.dirname).VITE_API_URL || DEFAULT_API_URL),
  ],
  server: { port: 5174, strictPort: true, headers: securityHeaders },
  preview: { port: 4174, headers: securityHeaders },
}));
