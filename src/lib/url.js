const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path) => `${base}${path}`;
/** Полный адрес страницы; пустая строка, пока домен не задан */
export const abs = (path) => (import.meta.env.SITE ? new URL(url(path), import.meta.env.SITE).href : '');
