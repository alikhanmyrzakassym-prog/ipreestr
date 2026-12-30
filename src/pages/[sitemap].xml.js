// Карта сайта. Собирается только с доменом (SITE_URL), в черновике её нет
import { abs } from '../lib/url.js';
import { nav } from '../data/nav.js';
import { systems } from '../data/systems.js';
export const getStaticPaths = () => (import.meta.env.SITE ? [{ params: { sitemap: 'sitemap' } }] : []);
export const GET = () => {
  const paths = ['/', ...nav.map(([href]) => href), ...systems.map((s) => `/sistemy/${s.slug}/`)];
  const urls = paths.map((p) => `<url><loc>${abs(p)}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
