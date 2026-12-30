// Готовит фотографию для сайта: npm run photo -- <файл> <имя>
// Получаются public/img/<имя>-800.webp и public/img/<имя>-1600.webp, кадр обрезается до 3:2.
import sharp from 'sharp';

const [, , file, name] = process.argv;
if (!file || !/^[a-z0-9-]+$/.test(name ?? '')) {
  console.error('Пример: npm run photo -- ~/foto.jpg zhk-nazvanie (имя: строчные латинские буквы, цифры, дефис)');
  process.exit(1);
}
for (const w of [800, 1600]) {
  const out = `public/img/${name}-${w}.webp`;
  await sharp(file).rotate().resize(w, Math.round((w * 2) / 3), { fit: 'cover', position: 'attention' }).webp({ quality: 71 }).toFile(out);
  console.log(out);
}
