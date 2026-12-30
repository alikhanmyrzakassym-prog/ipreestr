import { objects } from './objects.js';
export const nav = [
  ['/sistemy/', 'Системы'],
  ['/zastroyshchikam/', 'Застройщикам'],
  ...(objects.length ? [['/obekty/', 'Объекты']] : []),
  ['/servis/', 'Сервис'],
  ['/kontakty/', 'Контакты'],
];
