import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Strict CSP, added to production builds only (dev needs inline HMR scripts).
// connect-src lists the API hosts the site may call; extend it with the real
// production API host before launch.
function contentSecurityPolicy(): Plugin {
  const csp = [
    "default-src 'self'",
    "script-src 'self' https://challenges.cloudflare.com",
    "frame-src https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://*.onrender.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  return {
    name: 'osbront-csp',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
    ],
  };
}

// Social previews (WhatsApp, Facebook) need absolute links. Set VITE_SITE_URL
// (e.g. https://osbront.com) for the public build.
function socialLinks(): Plugin {
  return {
    name: 'osbront-social-links',
    apply: 'build',
    transformIndexHtml(html) {
      const site = process.env.VITE_SITE_URL?.trim().replace(/\/$/, '');
      if (!site || !/^https:\/\/[a-z0-9.-]+$/i.test(site)) return html;
      return html
        .replace('content="/brand/osbront-social.png"', `content="${site}/brand/osbront-social.png"`)
        .replace('</head>', `  <meta property="og:url" content="${site}/" />\n    <link rel="canonical" href="${site}/" />\n  </head>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), contentSecurityPolicy(), socialLinks()],
  server: { port: 3000, host: true },
});
