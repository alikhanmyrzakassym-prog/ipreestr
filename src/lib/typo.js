// Неразрывные пробелы: предлог не остаётся в конце строки, частица не уезжает в начало следующей
const NB = '\u00a0';
const FORWARD = /(^|[\s(«])(в|к|с|о|у|и|а|но|на|по|за|из|от|до|не|ни|об|во|со|ко|для|при|без|под|над|про|или|кто|что|как|где|чем|[А-ЯЁ]то) (?=\S)/gi;
const BACK = / (же|ли|бы)(?=[\s.,!?]|$)/g;
export function typo(s) {
  return s
    .replaceAll('IP REESTR', `IP${NB}REESTR`)
    .replaceAll('Wi-Fi', 'Wi\u2011Fi')
    .replace(FORWARD, `$1$2${NB}`)
    .replace(FORWARD, `$1$2${NB}`)
    .replace(BACK, `${NB}$1`)
    .replace(/(\d) (?=[А-Яа-яЁё])/g, `$1${NB}`);
}
/** Обычные пробелы и дефисы: для title, описаний и разметки для поисковиков */
export const plain = (s) => s.replaceAll(NB, ' ').replaceAll('\u2011', '-');
export function typoDeep(v) {
  if (typeof v === 'string') return typo(v);
  if (Array.isArray(v)) return v.map(typoDeep);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, KEEP.has(k) ? x : typoDeep(x)]));
  return v;
}
const KEEP = new Set(['id', 'slug', 'img', 'view', 'photo', 'meta', 'desc']);
