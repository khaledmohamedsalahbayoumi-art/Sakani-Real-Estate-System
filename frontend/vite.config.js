import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Baseline security headers. In production set the same headers (plus a CSP)
// on the web server / host that serves the built files.
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: { headers: securityHeaders },
  preview: { headers: securityHeaders },
});
