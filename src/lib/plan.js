// Геометрия плана первого этажа и двора (примерный жилой дом).
// Масштаб: 1 м ≈ 27,7 единицы. Все трассы начинаются в серверной и идут по коридору общим пучком.

const CUT = 7; // фаска на поворотах трассы, как излом линии в логотипе

const r1 = (n) => Math.round(n * 10) / 10;

/** Ломаная со срезанными под 45° углами: { d, len } */
export function route(points) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  let len = 0;
  let prev = points[0];
  const go = (p) => {
    len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    d += `L${r1(p[0])} ${r1(p[1])}`;
    prev = p;
  };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], c = points[i + 1];
    if (!c) { go(b); break; }
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const bc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(CUT, ab / 2, bc / 2);
    go([b[0] - ((b[0] - a[0]) / ab) * k, b[1] - ((b[1] - a[1]) / ab) * k]);
    go([b[0] + ((c[0] - b[0]) / bc) * k, b[1] + ((c[1] - b[1]) / bc) * k]);
  }
  return { d, len: Math.round(len) };
}

/** Сектор обзора: центр, направление в градусах (0 = вправо, 90 = вниз), радиус, раствор */
export function sector([x, y], dir, r, spread) {
  const p = (deg) => {
    const a = (deg * Math.PI) / 180;
    return `${r1(x + r * Math.cos(a))} ${r1(y + r * Math.sin(a))}`;
  };
  return `M${x} ${y}L${p(dir - spread / 2)}A${r} ${r} 0 0 1 ${p(dir + spread / 2)}Z`;
}

/** Стена вдоль оси с проёмами */
const wallH = (y, x1, x2, gaps = []) => cut(x1, x2, gaps).map(([a, b]) => `M${a} ${y}H${b}`).join('');
const wallV = (x, y1, y2, gaps = []) => cut(y1, y2, gaps).map(([a, b]) => `M${x} ${a}V${b}`).join('');
function cut(from, to, gaps) {
  const out = [];
  let at = from;
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) { out.push([at, a]); at = b; }
  out.push([at, to]);
  return out.filter(([a, b]) => b > a);
}

// Проёмы
const win = {
  top: [[112, 162], [178, 228], [266, 316], [332, 382], [628, 660], [712, 786]],
  bottom: [[140, 194], [296, 364], [428, 490], [570, 632], [680, 770], [796, 886]],
  left: [[130, 204], [372, 448]],
  right: [[130, 204], [372, 448]],
};
const doors = [
  // [ось, координата стены, от, до, петля у начала?, сторона открывания, ключ]
  ['h', 84, 806, 846, true, -1, 'shop'],
  ['v', 84, 266, 304, true, -1],
  ['v', 916, 266, 304, true, 1],
  ['h', 500, 500, 530, true, 1, 'entrance'],
  ['h', 500, 530, 560, false, 1, 'entrance'],
  ['h', 250, 338, 372, false, -1, 'office'],
  ['h', 250, 414, 446, true, -1, 'server'],
  ['h', 250, 622, 656, false, -1, 'stairs'],
  ['h', 250, 704, 736, true, -1, 'shopback'],
  ['h', 320, 178, 212, true, 1, 'tech'],
  ['h', 320, 342, 374, false, 1, 'post'],
  ['h', 320, 678, 710, true, 1, 'cafe'],
  ['v', 150, 566, 600, true, 1, 'gate'],
];
const gapsH = (y) => doors.filter((d) => d[0] === 'h' && d[1] === y).map((d) => [d[2], d[3]]);
const gapsV = (x) => doors.filter((d) => d[0] === 'v' && d[1] === x).map((d) => [d[2], d[3]]);

export const outer =
  wallH(84, 79.5, 920.5, [...win.top, ...gapsH(84)]) +
  wallH(500, 79.5, 920.5, [...win.bottom, ...gapsH(500)]) +
  wallV(84, 79.5, 504.5, [...win.left, ...gapsV(84)]) +
  wallV(916, 79.5, 504.5, [...win.right, ...gapsV(916)]);

export const inner =
  wallH(250, 84, 916, [...gapsH(250), [506, 542], [554, 590]]) +
  wallH(320, 84, 412.5, gapsH(320)) + wallH(320, 647.5, 916, gapsH(320)) +
  wallV(410, 84, 250) + wallV(410, 320, 500, [[392, 446]]) +
  wallV(500, 84, 250) + wallV(596, 84, 250) + wallV(690, 84, 250) + wallV(650, 320, 500) +
  wallH(180, 500, 596, [[560, 588]]) + wallV(548, 180, 250);

export const glass =
  win.top.map(([a, b]) => `M${a} 81H${b}M${a} 87H${b}`).join('') +
  win.bottom.map(([a, b]) => `M${a} 497H${b}M${a} 503H${b}`).join('') +
  win.left.map(([a, b]) => `M81 ${a}V${b}M87 ${a}V${b}`).join('') +
  win.right.map(([a, b]) => `M913 ${a}V${b}M919 ${a}V${b}`).join('') +
  'M408 392V446M412 392V446M506 248H542M506 252H542M554 248H590M554 252H590';

export const doorPaths = doors.map(([axis, at, a, b, atStart, side, key]) => {
  const w = b - a, h = atStart ? a : b, o = atStart ? b : a;
  const s = (atStart ? 1 : 0) ^ (side > 0 ? 1 : 0) ^ (axis === 'v' ? 1 : 0);
  const d = axis === 'h'
    ? `M${h} ${at}V${at + side * w}A${w} ${w} 0 0 ${s ? 1 : 0} ${o} ${at}`
    : `M${at} ${h}H${at + side * w}A${w} ${w} 0 0 ${s ? 1 : 0} ${at} ${o}`;
  return { d, key };
});

// Мебель, лестница, лифты, стоянка: тонкие линии
const rect = (x, y, w, h, r = 0) => r
  ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`
  : `M${x} ${y}h${w}v${h}h-${w}z`;
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0z`;
const desks = (cx) => [[-48, 124], [4, 124], [-48, 154], [4, 154]].map(([dx, y]) => rect(cx + dx, y, 44, 26)).join('')
  + [[-26, 112], [26, 112], [-26, 192], [26, 192]].map(([dx, y]) => circle(cx + dx, y, 7)).join('');
const table = (x, y) => circle(x, y, 13) + [[-22, 0], [22, 0], [0, -22], [0, 22]].map(([a, b]) => circle(x + a, y + b, 5)).join('');
const steps = Array.from({ length: 14 }, (_, i) => `M601 ${116 + i * 8}h38M647 ${116 + i * 8}h38`).join('');

export const furniture =
  desks(160) + desks(290) +
  rect(94, 206, 26, 36) + rect(362, 96, 38, 18) +
  steps + 'M643 112V222M620 216V124l-5 9M620 124l5 9' +
  rect(505, 186, 38, 56) + 'M505 186l38 56M543 186l-38 56' + rect(553, 186, 38, 56) + 'M553 186l38 56M591 186l-38 56' +
  [712, 742, 772].map((x) => rect(x, 128, 16, 84)).join('') + rect(846, 124, 22, 50, 5) +
  rect(94, 344, 30, 60) + rect(94, 412, 30, 60) + circle(166, 402, 15) + circle(166, 444, 15) + 'M181 402H232V480M181 444H214V480' +
  rect(372, 396, 28, 56) + rect(330, 396, 42, 20) + circle(352, 434, 9) + rect(262, 446, 26, 44, 4) +
  rect(424, 344, 16, 34) + rect(622, 352, 18, 74, 5) + circle(626, 446, 9) + circle(434, 482, 9) +
  table(702, 384) + table(702, 450) + table(764, 450) + table(826, 450) + table(764, 384) + rect(846, 332, 24, 76, 4) + rect(878, 332, 30, 76);

export const racks = rect(448, 100, 22, 50) + rect(474, 100, 22, 50) +
  [108, 115, 122, 129, 136, 143].map((y) => `M452 ${y}h14M478 ${y}h14`).join('');

const car = (x, y) => rect(x, y, 48, 114, 12) + `M${x + 6} ${y + 34}q18 -9 36 0l-3 15q-15 -5 -30 0zM${x + 8} ${y + 94}q16 6 32 0l-2 -11q-14 4 -28 0zM${x} ${y + 32}l-5 5M${x + 48} ${y + 32}l5 5`;
export const yard =
  'M150 504.5V566M150 600V700' + // забор
  'M150 566H500V505M560 505V600H150' + // дорожка ко входу
  'M-1400 700H2400M-1400 802H2400' + // проезд
  [648, 714, 780, 846, 912].map((x) => `M${x} 552V690`).join('') +
  'M648 552H912';
export const cars = car(657, 562) + car(723, 566) + car(855, 560);
// Машина перед шлагбаумом, носом ко двору
export const guest = 'translate(138 727) rotate(90)';
export const guestCar = car(0, 0);
export const trees = [
  [246, 652, 34], [322, 660, 27], [394, 648, 35], [474, 658, 26], [548, 650, 32], [610, 668, 20],
  [230, 536, 15], [258, 540, 11], [286, 534, 14], [440, 538, 13], [466, 534, 11], [608, 536, 14], [960, 590, 26], [968, 654, 20], [44, 566, 22], [58, 634, 17],
].map(([x, y, r]) => ({
  d: circle(x, y, r) + Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 + x;
    return `M${r1(x + Math.cos(a) * r * 0.2)} ${r1(y + Math.sin(a) * r * 0.2)}L${r1(x + Math.cos(a) * r * 0.78)} ${r1(y + Math.sin(a) * r * 0.78)}`;
  }).join(''),
}));

// Координационные оси и размеры
export const axes = {
  x: [[84, '1'], [250, '2'], [410, '3'], [500, '4'], [690, '5'], [916, '6']],
  y: [[84, 'Г'], [250, 'В'], [320, 'Б'], [500, 'А']],
  dx: [[167, '6000'], [330, '5800'], [595, '6850'], [752, '8150']],
};

export const labels = [
  [317, 232, 'Офис'], [472, 182, 'Серверная', true], [548, 103, 'Стояк'], [840, 216, 'Магазин'],
  [142, 341, 'Щитовая'], [349, 374, 'Консьерж'], [463, 352, 'Холл'], [800, 356, 'Кафе'],
  [264, 588, 'Калитка'], [780, 640, 'Парковка'], [292, 758, 'Въезд'],
];

// Трассы и точки
const X = [456, 464, 472, 480, 488];
const Y = [270, 277.5, 285, 292.5, 300];
const start = 150;

/** Собирает слой: из серверной по своей полосе коридора до каждой точки */
function layer(i, items) {
  const x = X[i], y = Y[i];
  return items.map(({ via = [], at, raw, ...rest }) => {
    const pts = raw ?? [[x, start], [x, y], ...via, at];
    return { at, ...rest, ...route(pts) };
  });
}

export const layers = {
  sks: layer(0, [
    ...[134, 186].flatMap((x) => [137, 167].map((y) => ({ via: [[160, 270], [160, y]], at: [x, y], kind: 'port' }))),
    ...[264, 316].flatMap((x) => [137, 167].map((y) => ({ via: [[290, 270], [290, y]], at: [x, y], kind: 'port' }))),
    { via: [[225, 270]], at: [225, 214], kind: 'wifi' },
    { via: [[530, 270]], at: [530, 402], kind: 'wifi' },
    { via: [[733, 270]], at: [733, 417], kind: 'wifi' },
    { via: [[386, 270]], at: [386, 424], kind: 'port' },
    { raw: [[456, 100], [456, 6]], at: null, kind: 'line' },
  ]),
  video: layer(1, [
    { via: [[420, 277.5]], at: [420, 330], kind: 'cam', dir: 54, r: 178, a: 62 },
    { via: [], at: [98, 277.5], kind: 'cam', dir: 3, r: 250, a: 15 },
    { via: [[104, 277.5]], at: [104, 514], kind: 'cam', dir: 64, r: 150, a: 70 },
    { via: [[596, 277.5]], at: [596, 514], kind: 'cam', dir: 100, r: 132, a: 84 },
    { via: [[900, 277.5]], at: [900, 514], kind: 'cam', dir: 124, r: 192, a: 66 },
    { via: [[206, 277.5], [206, 676]], at: [172, 676], kind: 'cam', dir: 146, r: 158, a: 38 },
    { via: [[884, 277.5], [884, 116]], at: [904, 96], kind: 'cam', dir: 135, r: 176, a: 70 },
  ]),
  skud: layer(2, [
    { raw: [[472, 150], [472, 262], [456, 262]], at: [456, 262], kind: 'reader' },
    { via: [[384, 285]], at: [384, 262], kind: 'reader' },
    { via: [[330, 285]], at: [330, 308], kind: 'reader' },
    { via: [[224, 285]], at: [224, 308], kind: 'reader' },
    { via: [[494, 285]], at: [494, 486], kind: 'reader' },
    { via: [[612, 285]], at: [612, 262], kind: 'reader' },
    { via: [[666, 285]], at: [666, 308], kind: 'reader' },
    { via: [[748, 285]], at: [748, 262], kind: 'reader' },
  ]),
  domofon: layer(3, [
    { raw: [[480, 150], [480, 168], [548, 168], [548, 143]], at: [548, 143], kind: 'riser' },
    { via: [[568, 292.5]], at: [568, 514], kind: 'panel' },
    { via: [[300, 292.5]], at: [300, 424], kind: 'panel' },
    { via: [[216, 292.5], [216, 554]], at: [150, 554], kind: 'panel' },
    { via: [[216, 292.5], [216, 692]], at: [150, 692], kind: 'panel' },
  ]),
  ohrana: layer(4, [
    { via: [[794, 300], [794, 116]], at: [816, 94], kind: 'contact' },
    { via: [[794, 300], [794, 116], [772, 94]], at: [750, 94], kind: 'contact' },
    { via: [[892, 300], [892, 254]], at: [906, 240], kind: 'motion', dir: 216, r: 150, a: 84 },
    { via: [[194, 300]], at: [194, 326], kind: 'contact' },
    { via: [[662, 300]], at: [662, 332], kind: 'motion', dir: 42, r: 150, a: 84 },
    { via: [[266, 300]], at: [266, 332], kind: 'contact' },
    { via: [[740, 300]], at: [740, 514], kind: 'siren' },
  ]),
};
