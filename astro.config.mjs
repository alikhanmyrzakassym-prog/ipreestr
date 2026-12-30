import { defineConfig } from 'astro/config';

// Браузеры примерно с 2021 года. Без этого списка сборщик пишет условия для телефонов
// в новой записи, которую iPhone понимают только с iOS 16.4: на старых рассыпалась бы вёрстка.
const target = ['chrome87', 'edge88', 'firefox78', 'safari14'];

// Без SITE_URL сайт собирается как черновик: noindex, без canonical и sitemap.
// Когда появится домен: SITE_URL=https://домен npm run build
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  vite: { build: { target, cssTarget: target } },
  build: { inlineStylesheets: 'always' }, // стили в самой странице: первый экран не ждёт отдельных файлов
});
