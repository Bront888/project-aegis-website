import fs from 'node:fs';
import path from 'node:path';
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

// Search engines and social previews.
// Public build (VITE_SITE_URL set and the API is not staging/localhost):
//   absolute social links, a canonical link per page, robots.txt allowing
//   everything, sitemap.xml, and about.html / waitlist.html so each page has
//   its own title and description without JavaScript.
// Any other build (demo, local): robots.txt blocks everything and every page
//   carries noindex, so test sites never show up in Google.
const PAGES: { file: string; path: string; canonical: string; title: string; description: string; inSitemap: boolean }[] = [
  {
    file: 'about.html', path: '/about', canonical: '/about', inSitemap: true,
    title: 'About us · OSBRONT',
    description: 'OSBRONT is a Nigerian health-care start-up building a simple way to get your medicines: choose from a pharmacy in your town, pay on your phone, and a rider brings them to your door.',
  },
  {
    // In pre-launch "/" shows the same waiting list, so this page points search engines to "/".
    file: 'waitlist.html', path: '/waitlist', canonical: '/', inSitemap: false,
    title: 'Waiting list · OSBRONT',
    description: 'Tell us your town and we will let you know when OSBRONT arrives there.',
  },
];

function siteUrl(): string | null {
  const site = process.env.VITE_SITE_URL?.trim().replace(/\/$/, '');
  return site && /^https:\/\/[a-z0-9.-]+$/i.test(site) ? site : null;
}

function isPublicBuild(): boolean {
  const api = process.env.VITE_API_BASE_URL?.trim() ?? '';
  // Same rule as IS_STAGING in src/lib/config.ts: no API set means staging.
  return siteUrl() !== null && api !== '' && !api.includes('staging') && !api.includes('localhost');
}

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function seo(): Plugin {
  let outDir = 'dist';
  return {
    name: 'osbront-seo',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      const site = siteUrl();
      if (!isPublicBuild() || !site) {
        return html.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n  </head>');
      }
      const org = JSON.stringify({
        '@context': 'https://schema.org', '@type': 'Organization',
        name: 'OSBRONT', url: `${site}/`, logo: `${site}/icon-512.png`,
      });
      return html
        .replace('content="/brand/osbront-social.png"', `content="${site}/brand/osbront-social.png"`)
        .replace('</head>', `  <meta property="og:url" content="${site}/" />\n    <link rel="canonical" href="${site}/" />\n    <script type="application/ld+json">${org}</script>\n  </head>`);
    },
    closeBundle() {
      const site = siteUrl();
      if (!isPublicBuild() || !site) {
        fs.writeFileSync(path.join(outDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
        return;
      }
      const index = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      for (const p of PAGES) {
        const title = escapeAttr(p.title);
        const description = escapeAttr(p.description);
        const page = index
          .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
          .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
          .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`)
          .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`)
          .replace(`<meta property="og:url" content="${site}/" />`, `<meta property="og:url" content="${site}${p.path}" />`)
          .replace(`<link rel="canonical" href="${site}/" />`, `<link rel="canonical" href="${site}${p.canonical}" />`);
        fs.writeFileSync(path.join(outDir, p.file), page);
      }
      const urls = ['/', ...PAGES.filter((p) => p.inSitemap).map((p) => p.path)];
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'),
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + urls.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n') + '\n</urlset>\n');
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), contentSecurityPolicy(), seo()],
  server: { port: 3000, host: true },
});
