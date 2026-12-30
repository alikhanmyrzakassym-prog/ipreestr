import { abs } from '../lib/url.js';
export const GET = () => new Response(['User-agent: *', 'Allow: /', abs('/') && `\nSitemap: ${abs('/sitemap.xml')}`].filter(Boolean).join('\n') + '\n');
