const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
const store = {
  get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* хранилище недоступно */ } },
};

function menu() {
  const m = $('.menu');
  if (!m) return;
  m.addEventListener('click', (e) => { if (e.target.closest('a')) m.open = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.open) { m.open = false; $('summary', m).focus(); } });
  document.addEventListener('click', (e) => { if (m.open && !m.contains(e.target)) m.open = false; });
}

// План: выбор системы. На телефоне план приближается к выбранной части.
const focus = { all: null, sks: [400, 262], video: [300, 520], skud: [470, 330], domofon: [320, 524], ohrana: [712, 330] };
function plan() {
  const stage = $('[data-plan]');
  if (!stage) return;
  const svg = $('.plan', stage), world = $('.world', stage);
  const buttons = $$('[data-show]'), tips = $$('[data-tip]');
  let id = 'all';
  const frame = () => {
    const f = focus[id], W = stage.clientWidth, H = stage.clientHeight;
    if (!f || !matchMedia('(max-width: 940px)').matches) { world.style.transform = ''; return; }
    const unit = W / 1000; // пикселей на единицу плана без увеличения
    const k = Math.max(1, Math.min(1.75, 0.62 / unit));
    const x = Math.min(0, Math.max(W - W * k, W / 2 - f[0] * unit * k));
    const y = Math.min(0, H / 2 - f[1] * unit * k);
    world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
  };
  const show = (next) => {
    id = next;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.show === id));
    for (const t of tips) t.hidden = t.dataset.tip !== id;
    svg.dataset.on = id;
    svg.classList.remove('run');
    void svg.getBoundingClientRect();
    svg.classList.add('run');
    frame();
  };
  // После выбора подвинуть страницу ровно настолько, чтобы были видны и план, и вкладки
  const reveal = (row) => {
    const bar = $('.site-head').offsetHeight, plan = stage.getBoundingClientRect(), tabs = row.getBoundingClientRect();
    let by;
    if (tabs.top > plan.top) by = -Math.min(bar - plan.top, innerHeight - tabs.bottom);
    else by = Math.min($('[data-tip]:not([hidden])').getBoundingClientRect().bottom + 20 - innerHeight, tabs.top - bar);
    if (tabs.top > plan.top ? by < -8 : by > 8) scrollBy({ top: by, behavior: smooth() });
  };
  for (const b of buttons) {
    b.addEventListener('click', () => {
      show(b.dataset.show);
      const row = b.parentElement.parentElement;
      row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: smooth() });
      reveal(row);
    });
  }
  addEventListener('resize', frame);
}

// Форма собирает текст и открывает WhatsApp. На сервер ничего не отправляется.
function estimate() {
  const form = $('[data-estimate]');
  if (!form) return;
  const need = JSON.parse(form.dataset.need);
  const preset = JSON.parse(form.dataset.preset || '[]');
  const out = $('[data-message]', form), go = $('[data-go]', form), hint = $('[data-hint]', form);
  const boxes = $$('[name="system"]', form);
  const fields = Object.fromEntries(['type', 'stage', 'city', 'comment'].map((n) => [n, form.elements[n]]));
  let touched = preset.length > 0;

  const text = () => {
    const picked = boxes.filter((b) => b.checked).map((b) => b.value);
    const line = (label, value) => value && `${label}: ${value}`;
    return [
      form.dataset.hello,
      line('Объект', fields.type.value),
      line('Город', fields.city.value.trim()),
      line('Этап', fields.stage.value),
      line('Системы', picked.join(', ')),
      line('Комментарий', fields.comment.value.trim()),
    ].filter(Boolean).join('\n').replaceAll('\u00a0', ' ');
  };
  const sync = () => {
    out.textContent = text();
    go.href = `https://wa.me/${form.dataset.phone}?text=${encodeURIComponent(text())}`;
  };
  const save = () => store.set('estimate', {
    ...Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.value])),
    systems: boxes.filter((b) => b.checked).map((b) => b.dataset.id),
    touched,
  });

  const saved = store.get('estimate');
  if (saved) {
    for (const [k, f] of Object.entries(fields)) if (typeof saved[k] === 'string') f.value = saved[k];
    if (!preset.length) {
      touched = Boolean(saved.touched);
      for (const b of boxes) b.checked = saved.systems?.includes(b.dataset.id) ?? false;
    }
  }

  fields.type.addEventListener('change', () => {
    const list = need[fields.type.value];
    hint.hidden = touched || !list;
    if (!hint.hidden) for (const b of boxes) b.checked = list.includes(b.dataset.id);
  });
  for (const b of boxes) b.addEventListener('change', () => { touched = true; hint.hidden = true; });
  for (const type of ['input', 'change']) form.addEventListener(type, () => { sync(); save(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); go.click(); });

  const said = $('[data-said]', form);
  $('[data-copy]', form).addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text());
      said.textContent = form.dataset.copied;
    } catch {
      said.textContent = form.dataset.copyfail;
    }
  });
  sync();
}

// Линия этапов прокладывается один раз, когда до неё долистали
function stages() {
  const el = $('[data-stages]');
  if (!el || !('IntersectionObserver' in window)) return;
  el.classList.add('wait');
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    el.classList.remove('wait');
    io.disconnect();
  }, { threshold: 0.3 });
  io.observe(el);
}

menu();
plan();
estimate();
stages();
