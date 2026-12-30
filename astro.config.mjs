import { defineConfig } from 'astro/config';
// Без SITE_URL сайт собирается как черновик: noindex, без canonical и sitemap.
// Когда появится домен: SITE_URL=https://домен npm run build
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' }, // стили в самой странице: первый экран не ждёт отдельных файлов
});
