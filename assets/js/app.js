import { PRODUCTS, CATEGORIES, COLORS, COVERS, FAQ, INFO, rub, byId, colorOf, TEDDY } from './data.js?v=1.1.7';
import { renderPdp, bindPdp, twoTone, bind, swatches, TEXTURES, arrives, faqSec, bindQa, bindScenes, icon, plusBadge } from './pdp.js?v=1.1.7';

const app = document.getElementById('app');
// Показ одной карточки (<meta name="solo">): id товара или пусто, если показываем весь сайт
const SOLO = byId(document.querySelector('meta[name="solo"]')?.content.trim())?.id || '';
const img = name => `assets/img/${name}.jpg`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const split = n => rub(Math.ceil(n / 4));
const plural = (n, one, few, many) => { const a = n % 100, b = n % 10; return `${n}\u00A0${a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many}`; };

// Корзина, избранное, заказы. Демо хранит их в localStorage.
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('remorf:' + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem('remorf:' + k, JSON.stringify(v)); counters(); },
};
const list = k => { const v = store.get(k, []); return Array.isArray(v) ? v.filter(Boolean) : []; }; // в браузере может лежать что угодно
const cart = () => list('cart').filter(l => byId(l.id) && l.key && l.qty > 0 && (!SOLO || l.id === SOLO));
const favs = () => list('fav');
function counters() {
  const n = cart().reduce((s, l) => s + l.qty, 0);
  const b = document.querySelector('[data-count="cart"]');
  if (b.textContent !== String(n || '')) { b.textContent = n || ''; b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
  document.querySelector('[data-count="fav"]').textContent = favs().length || '';
}
function toast(text) {
  const t = document.querySelector('.toast');
  t.textContent = text; t.classList.add('is-on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 2200);
}
function toggleFav(id) {
  const f = favs(); const on = !f.includes(id);
  store.set('fav', on ? [...f, id] : f.filter(x => x !== id));
  toast(on ? 'Добавили в избранное' : 'Убрали из избранного');
  return on;
}
function addToCart(id, color, size) {
  const c = cart(); const key = `${id}|${color}|${size || ''}`;
  const line = c.find(l => l.key === key);
  if (line) line.qty += 1; else c.push({ key, id, color, size, qty: 1 });
  store.set('cart', c);
}
const variant = (p, size) => p.sizes?.find(s => s.id === size) || p;
// Подпись варианта в корзине: размер в см или комплектация («с рамой»)
const sizeText = v => v.note || (v.label ? v.label + ' см' : '');

const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/></svg>';
// Фото строки заказа: у Тедди по цвету и комплектации, у остальных товаров общее
const linePhoto = (p, l) => (p.id === 'teddy-200' && p.colors.includes(l.color) ? TEDDY.thumb(l.color, variant(p, l.size).id || 'frame') : img(p.img));
/* ───────── Общее для страниц ───────── */
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const SVG = {
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  minus: svg('<path d="M6 12h12"/>'), plus: svg('<path d="M12 6v12M6 12h12"/>'),
};
const stripesBox = '<div class="stripes stripes--page" aria-hidden="true"></div>';
// Пустые экраны и «спасибо»: текст слева, под ним живые полосы. Полосы подвала на таких страницах прячем, чтобы не было двух
const plainPage = (lead, rest, text, actions) => `<section class="plain pp-wrap">
  <div class="plain__text">${twoTone(lead, rest, 'pp-h-l', 'h1')}${text ? `<p>${bind(text)}</p>` : ''}<div class="plain__act">${actions}</div></div>
  ${stripesBox}</section>`;
const pageHead = (lead, rest = '', extra = '') => `<header class="page-head pp-wrap">${twoTone(lead, rest, 'pp-h-l', 'h1')}${extra}</header>`;
const rowsSec = groups => groups.map(([name, rows]) => `<div class="rows"><h2 class="pp-h-s rows__name">${name}</h2><dl class="rows__list">${rows.map(([k, v]) => `<div><dt>${bind(k)}</dt><dd>${bind(v)}</dd></div>`).join('')}</dl></div>`).join('');

/* ───────── Карточка товара в списке ───────── */
// У Тедди в каталоге студийный снимок: диван виден целиком. У остальных товаров своё фото
const cover = p => COVERS[p.id] || { src: p.img };
const dotsOf = p => `<span class="card__dots" role="img" aria-label="${plural(p.colors.length, 'цвет', 'цвета', 'цветов')}">${p.colors.slice(0, 4).map(c => `<i class="dot" style="background:${colorOf(p, c).hex}"></i>`).join('')}${p.colors.length > 4 ? `<span>+${p.colors.length - 4}</span>` : ''}</span>`;
function card(p) {
  const c = cover(p);
  return `<article class="card">
    <a class="card__link" href="#/product/${p.id}">
      <span class="card__img"><img src="assets/img/${c.src}.${c.ext || 'jpg'}" alt="" loading="lazy" style="object-position:${c.pos || '50% 50%'};object-fit:${c.fit || 'cover'}"></span>
      <span class="card__row"><span class="card__name">${esc(p.name)}</span><span class="card__price"><s>${rub(p.oldPrice)}</s> <b>${rub(p.price)}</b></span></span>
      <span class="card__meta"><span>${bind(p.tagline)}</span>${dotsOf(p)}</span>
    </a>
    <button class="fav" type="button" data-fav="${p.id}" aria-pressed="${favs().includes(p.id)}" aria-label="В избранное: ${esc(p.name)}">${heart}</button>
  </article>`;
}

// Заставка: снимок той же модели (tools/make_posters.sh), видна, пока грузится 3D.
const viewer = (attrs, poster) => `<model-viewer src="assets/models/teddy-sofa.glb" poster="assets/img/${poster}.webp" disable-zoom shadow-intensity="1.1" shadow-softness="0.9" exposure="0.95"
  environment-image="neutral" ${attrs}><div slot="progress-bar" class="mv-load"><span></span>Загружаем 3D</div></model-viewer>`;

/* ───────── Главная ───────── */
function home() {
  const t = byId('teddy-200'), colors = t.colors.map(id => ({ id, ...TEDDY.colors[id] }));
  return `<div class="pp home">
  ${TEXTURES}
  <section class="h-hero">
    <div class="h-hero__stage">
      ${twoTone('Диван приезжает в коробке.', 'Раскрывается дома сам.', 'pp-h-l', 'h1')}
      ${viewer('class="h-hero__model" alt="Диван Тедди, 3D-модель" camera-orbit="-24deg 76deg ' + (innerWidth < 761 ? '108%' : innerWidth < 1101 ? '88%' : '72%') + '" min-camera-orbit="auto 60deg 50%" max-camera-orbit="auto 88deg 110%" camera-controls disable-pan touch-action="pan-y" interaction-prompt="none" data-tint="' + TEDDY.colors.terra.hex + '"', 'poster-hero')}
    </div>
    <div class="h-hero__panel pp-wrap">
      <div class="h-hero__color"><p class="pp-t-caption">Цвет <b data-home-color>${TEDDY.colors.terra.name}</b></p>${swatches(colors, 'terra')}</div>
      <a class="pp-buy pp-buy--l pp-t-ui" href="#/product/teddy-200?c=terra" data-home-buy><span>${t.name}</span><span class="pp-buy__prices"><s class="pp-buy__old">${rub(t.oldPrice)}</s><b>${rub(t.price)}</b></span></a>
    </div>
  </section>

  <section class="h-sec pp-wrap">
    <div class="h-sec__head">${twoTone('Днём сидеть, ночью спать.', 'Раскладываются в пару движений, без механизмов.')}<a class="pp-pill pp-t-ui" href="#/catalog">Весь каталог</a></div>
    <div class="grid">${['teddy-200', 'teddy-chair', 'morrison'].map(id => card(byId(id))).join('')}</div>
  </section>

  <section class="h-sec h-duo">
    <div class="pp-photo h-duo__photo"><img src="assets/img/chair-teddy-man.jpg" alt="Мужчина сидит в зелёном кресле-кровати Тедди" width="1200" height="1072" loading="lazy"></div>
    <div class="h-duo__col">
      ${twoTone('Мягкая со всех сторон.', 'Внутри пенополиуретан, жёсткого каркаса и острых углов нет.')}
      <div class="pp-photo h-duo__small"><img src="assets/img/sofa-teddy-cat.jpg" alt="Кот лежит на вельветовом диване" width="1200" height="848" loading="lazy"></div>
    </div>
  </section>

  ${arrives(TEDDY.colors.terra.hex)}

  <section class="h-sec pp-wrap">
    <div class="h-sec__head">${twoTone('Доставка бесплатная.', 'Заплатить можно сразу или частями.')}</div>
    ${rowsSec(INFO.delivery.groups)}
  </section>

  ${faqSec({ faq: FAQ })}
  </div>`;
}
function bindHome() {
  const box = app.querySelector('.home'), off = [];
  const on = (el, ev, f) => { el?.addEventListener(ev, f); off.push(() => el?.removeEventListener(ev, f)); };
  const observe = (el, cb, o) => { const io = new IntersectionObserver(cb, o); io.observe(el); off.push(() => io.disconnect()); };
  bindQa(box, on); bindScenes(box, observe);
  const mv = box.querySelector('model-viewer');
  // Пока виден первый экран, кнопка чата не лезет на кнопку покупки
  observe(box.querySelector('.h-hero__panel'), ([e]) => document.body.classList.toggle('hero-in', e.isIntersecting));
  cleanup.push(() => document.body.classList.remove('hero-in'));
  box.querySelectorAll('.h-hero [data-color]').forEach(b => on(b, 'click', () => {
    const c = TEDDY.colors[b.dataset.color];
    box.querySelectorAll('.h-hero [data-color]').forEach(o => o.setAttribute('aria-checked', o === b));
    box.querySelector('[data-home-color]').textContent = c.name;
    box.querySelector('[data-home-buy]').href = '#/product/teddy-200?c=' + b.dataset.color;
    mv.dataset.tint = c.hex; if (mv.loaded) paint(mv);
    box.querySelectorAll('[data-fabric-fill]').forEach(f => f.setAttribute('fill', c.hex));
  }));
  cleanup.push(() => off.forEach(f => f()));
}

/* ───────── Каталог ───────── */
const filtered = params => {
  const c = params.get('c') || 'all', col = params.get('col') || '', q = (params.get('q') || '').trim().toLowerCase();
  const list = PRODUCTS.filter(p => (c === 'all' || p.category === c) && (!col || p.collection === col) && (params.get('unfold') !== '1' || p.unfold)
    && (!q || q.split(/\s+/).every(w => (p.name + ' ' + p.tagline + ' ' + p.collection + (p.collection === 'Teddy' ? ' Тедди' : '')).toLowerCase().includes(w))));
  return params.get('sort') === 'cheap' ? list.sort((a, b) => a.price - b.price) : list;
};
const results = params => {
  const list = filtered(params);
  return list.length ? `<div class="grid">${list.map(card).join('')}</div>`
    : `<div class="none">${twoTone('Ничего не нашли.', 'Попробуйте другое слово или уберите фильтры.', 'pp-h-m', 'h2')}<a class="pp-pill pp-t-ui" href="#/catalog">Сбросить всё</a></div>`;
};
function catalog(params) {
  const c = params.get('c') || 'all', unfold = params.get('unfold') === '1', cheap = params.get('sort') === 'cheap';
  const link = patch => { const p = new URLSearchParams(params); p.delete('find'); for (const [k, v] of Object.entries(patch)) v ? p.set(k, v) : p.delete(k); const s = String(p); return '#/catalog' + (s ? '?' + esc(s) : ''); };
  const toggle = (href, on, text) => `<a class="pp-pill pp-t-ui toggle" href="${href}"${on ? ' aria-current="true"' : ''}>${text}</a>`;
  return `<div class="pp catalog">
  ${pageHead('Каталог.', 'Мягкая мебель без каркаса.')}
  <div class="pp-wrap page">
    <form class="filters" role="search" data-search>
      <label class="search">${SVG.search}<input name="q" type="search" placeholder="Диван, кресло, Тедди" value="${esc((params.get('q') || '').trim())}" aria-label="Поиск по каталогу" autocomplete="off"></label>
      <nav class="pp-seg cats" aria-label="Категории">${CATEGORIES.map(k => `<a class="pp-seg__opt pp-t-ui${c === k.id ? ' is-on' : ''}" href="${link({ c: k.id === 'all' ? '' : k.id, col: '' })}"${c === k.id ? ' aria-current="true"' : ''}>${k.name}</a>`).join('')}</nav>
      <div class="toggles">${toggle(link({ unfold: unfold ? '' : '1' }), unfold, 'Раскладные')}${toggle(link({ sort: cheap ? '' : 'cheap' }), cheap, 'Сначала дешевле')}</div>
    </form>
    <div data-results aria-live="polite">${results(params)}</div>
  </div></div>`;
}
function bindCatalog(params) {
  const form = app.querySelector('[data-search]'), input = form.q, box = app.querySelector('[data-results]');
  form.addEventListener('submit', e => { e.preventDefault(); input.blur(); });
  // Ищем по мере ввода: список обновляется, поле не теряет фокус, адрес можно скопировать
  input.addEventListener('input', () => {
    const q = input.value.trim(); q ? params.set('q', q) : params.delete('q'); params.delete('find');
    const s = String(params); history.replaceState(null, '', '#/catalog' + (s ? '?' + s : ''));
    box.innerHTML = results(params); bindFavs(box);
    form.querySelectorAll('a').forEach(a => { const [p, r = ''] = a.getAttribute('href').split('?'), u = new URLSearchParams(r); q ? u.set('q', q) : u.delete('q'); a.setAttribute('href', p + (String(u) ? '?' + u : '')); });
  });
  if (params.get('find')) input.focus({ preventScroll: true });
  form.querySelector('.cats .is-on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
const bindFavs = box => box.querySelectorAll('[data-fav]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); b.setAttribute('aria-pressed', toggleFav(b.dataset.fav));
  if (location.hash.startsWith('#/fav')) render({ keepScroll: true });
}));

/* ───────── Карточка товара (верстка и поведение — pdp.js) ───────── */
function product(id) {
  const p = byId(id);
  if (!p) return notFound();
  return renderPdp(p, { isFav: favs().includes(p.id) });
}
function bindProduct(id) {
  const p = byId(id); if (!p) return;
  bindPdp(p, { addToCart, toggleFav, openDrawer, toast, showQR, qrTarget, cleanup: f => cleanup.push(f) });
}

// Красим ткань модели после загрузки и после смены модели.
function paint(mv) {
  const apply = () => {
    mv.model?.materials.find(x => x.name === 'fabric')?.pbrMetallicRoughness.setBaseColorFactor(mv.dataset.tint);
    mv.classList.add('is-loaded');
  };
  if (mv.loaded) apply();
  if (!mv.dataset.painted) { mv.dataset.painted = '1'; mv.addEventListener('load', apply); }
}

// Телефон не откроет localhost или адрес домашней сети, а камера для примерки работает только по https.
// Поэтому с такого адреса QR ведёт на опубликованное демо из <meta name="public-url">, если оно задано.
const isLocal = h => /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$)|\.local$|\.test$/.test(h);
// pick: выбранные на компьютере цвет и комплектация, телефон откроет диван таким же
function qrTarget(pick = {}) {
  const publicUrl = document.querySelector('meta[name="public-url"]')?.content.trim();
  const local = location.protocol === 'file:' || isLocal(location.hostname);
  const base = local && publicUrl ? publicUrl : location.href.split('#')[0];
  return { publicUrl, local, base, url: base + '#/product/teddy-200?' + new URLSearchParams({ ar: 1, ...pick }) };
}
function showQR() {
  const dlg = document.querySelector('.qr');
  const { publicUrl, local, base, url } = qrTarget();
  const box = dlg.querySelector('.qr__code');
  const note = dlg.querySelector('.qr__note');
  if (local && !publicUrl) {
    box.textContent = '';
    note.hidden = false;
    note.textContent = 'Сайт открыт с локального адреса, телефон его не откроет. QR заработает на опубликованном адресе по https.';
  } else {
    if (window.qrcode) { const q = qrcode(0, 'M'); q.addData(url); q.make(); box.innerHTML = q.createImgTag(6, 8, 'QR-код для телефона'); }
    else box.textContent = url;
    note.hidden = !local;
    note.textContent = local ? 'Код ведёт на опубликованное демо: ' + base : '';
  }
  dlg.showModal();
}
// Клик по затемнению вокруг окна тоже закрывает QR.
document.querySelector('.qr').addEventListener('click', e => {
  const r = e.currentTarget.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.currentTarget.close();
});

/* ───────── Корзина сбоку ───────── */
// После «В корзину» справа выезжает панель, страница за ней размывается. Закрывается крестиком, кликом мимо и Esc.
const drawer = document.querySelector('.drawer');
let drawerFrom = null;
function drawerHtml() {
  const lines = cart();
  const n = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + variant(byId(l.id), l.size).price * l.qty, 0);
  drawer.querySelector('.drawer__count').textContent = n ? plural(n, 'товар', 'товара', 'товаров') : 'Пусто';
  drawer.querySelector('.drawer__list').innerHTML = lines.map(l => {
    const p = byId(l.id), v = variant(p, l.size);
    return `<div class="drawer__item"><img src="${linePhoto(p, l)}" alt="">
      <div><p>${esc(p.name)}</p><small class="line__opt">${lineText(p, l)}</small>
        <div class="line__ctl">${qtyBox(l, 'data-dq')}<button class="line__rm" type="button" data-drm="${l.key}" aria-label="Удалить: ${esc(p.name)}">Удалить</button></div></div>
      <div class="drawer__price"><span>${rub(v.price * l.qty)}</span>${v.oldPrice > v.price ? `<s>${rub(v.oldPrice * l.qty)}</s>` : ''}</div></div>`;
  }).join('');
  drawer.querySelector('.drawer__foot').innerHTML = n ? `<ul class="drawer__facts">
      <li><img src="assets/img/brands/split.svg" alt="Сплит" height="14">4 платежа по ${split(total)}</li>
      <li>${plusBadge(Math.floor(total * TEDDY.plusRate))}баллов Плюса</li>
      <li>${icon('truck', 18)}Доставка бесплатная</li></ul>
    <a class="buybtn" href="#/cart" data-close><span>Оформить заказ</span><span class="buybtn__prices"><b>${rub(total)}</b></span></a>`
    : SOLO ? '<button class="btn btn--ink btn--wide" type="button" data-close>Вернуться к дивану</button>'
    : '<a class="btn btn--ink btn--wide" href="#/catalog" data-close>В каталог</a>';
}
function openDrawer(from) {
  drawerFrom = from || document.activeElement;
  drawerHtml();
  drawer.classList.remove('is-closing'); drawer.hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => drawer.querySelector('.icon-btn').focus({ preventScroll: true }), 50);
}
function closeDrawer() {
  if (drawer.hidden || drawer.classList.contains('is-closing')) return;
  drawer.classList.add('is-closing');
  document.body.style.overflow = '';
  const done = () => { drawer.hidden = true; drawer.classList.remove('is-closing'); };
  matchMedia('(prefers-reduced-motion: reduce)').matches ? done() : setTimeout(done, 320);
  if (drawerFrom?.isConnected) drawerFrom.focus({ preventScroll: true });
}
drawer.addEventListener('click', e => {
  const rm = e.target.closest('[data-drm]');
  if (rm) {
    store.set('cart', cart().filter(v => v.key !== rm.dataset.drm)); drawerHtml();
    drawer.querySelector('.icon-btn').focus({ preventScroll: true });
    if (location.hash.startsWith('#/cart')) render({ keepScroll: true });
    return;
  }
  const q = e.target.closest('[data-dq]');
  if (q) {
    const c = cart(); const l = c.find(x => x.key === q.dataset.dq);
    l.qty = Math.max(1, l.qty + Number(q.dataset.d)); store.set('cart', c); drawerHtml();
    drawer.querySelector(`[data-dq="${CSS.escape(q.dataset.dq)}"][data-d="${q.dataset.d}"]`)?.focus();
    return;
  }
  if (e.target.closest('[data-close]')) closeDrawer();
});
drawer.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.stopPropagation(); closeDrawer(); }
  if (e.key !== 'Tab') return;
  // Ведём фокус сами: Safari по умолчанию пропускает ссылки, и фокус уходил бы на страницу
  e.preventDefault();
  const f = [...drawer.querySelectorAll('button:not(:disabled), a[href]')], at = f.indexOf(document.activeElement);
  f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
});

/* Полосы: раскрываются веером при появлении и раздуваются под курсором или пальцем */
function stripes(box) {
  if (!box) return;
  const N = 28;
  box.innerHTML = '<span></span>'.repeat(N);
  const els = [...box.children];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const grow = Array(N).fill(0.05), vel = Array(N).fill(0);
  let pointer = null, start = 0, raf = 0, last = 0, still = 0;
  const tick = now => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    let moving = false;
    for (let i = 0; i < N; i++) {
      const open = Math.min(Math.max((now - start - i * 28) / 500, 0), 1);
      let target = 0.05 + 0.95 * open;
      if (pointer != null && open === 1) { const d = (i + 0.5) / N - pointer; target += 2.4 * Math.exp(-(d * d) / (2 * 0.07 * 0.07)); }
      vel[i] += (220 * (target - grow[i]) - 18 * vel[i]) * dt;
      grow[i] += vel[i] * dt;
      if (Math.abs(vel[i]) > 0.001 || Math.abs(target - grow[i]) > 0.001) moving = true;
      els[i].style.flexGrow = Math.max(grow[i], 0.01).toFixed(4);
    }
    still = moving ? 0 : still + 1;
    raf = still > 10 ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) { last = performance.now(); still = 0; raf = requestAnimationFrame(tick); } };
  els.forEach(el => el.style.flexGrow = 0.05);
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { start = performance.now(); wake(); io.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' }).observe(box);
  const move = e => { const r = box.getBoundingClientRect(); pointer = (e.clientX - r.left) / r.width; wake(); };
  box.addEventListener('pointermove', move); box.addEventListener('pointerdown', move);
  box.addEventListener('pointerleave', () => { pointer = null; wake(); });
  box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { pointer = null; wake(); } });
}
stripes(document.querySelector('.foot .stripes'));

/* Полосы подвала — коробка попкорна (Popcorn.jsx Богдана): от нажатия или быстрого движения мыши вылетает зёрнышко,
   раскрывается, падает на край коробки горкой и через несколько секунд исчезает */
function popcorn(bar) {
  if (!bar || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const G = 1700, MAX = 36, LIFE = 5200, SIZE = 34;
  // Пухлые знаки из логотипа-попкорна, цвета полос
  const SHAPES = [
    ['799.9 749.5 65.2 53.5', 'M812.11 753.08C800.36 755.91 803.89 762.49 807.12 765.43C802.14 765.43 799.90 770.76 804.53 774.45C802.38 775.80 799.90 781.58 806.18 786.06C831.01 802.98 857.19 791.28 861.59 785.03C865.10 780.03 860.99 777.68 858.49 777.13C859.69 776.70 861.99 774.49 861.59 769.14C861.08 762.45 844.93 758.41 838.05 762.95C840.74 754.11 826.79 749.54 812.11 753.08Z'],
    ['995.7 751.0 68.0 44.5', 'M1032.04 751.05C1052.27 751.00 1051.17 756.70 1048.09 759.56C1063.71 764.21 1058.14 784.64 1052.34 785.94C1054.79 789.89 1049.85 795.26 1029.80 795.37C1009.76 795.48 1005.93 788.57 1009.50 785.72C995.67 776.72 1006.08 760.68 1010.42 760.27C1006.88 757.47 1006.76 751.10 1032.04 751.05Z'],
  ];
  const FILL = ['#78d3fd', '#ec370f', '#27b2f2'], any = a => a[Math.floor(Math.random() * a.length)];
  const box = document.createElement('div'), layer = document.createElement('div');
  box.className = 'pop'; layer.className = 'pop__layer'; layer.setAttribute('aria-hidden', 'true');
  bar.replaceWith(box); box.append(bar, layer);
  let list = [], raf = 0, last = 0, shot = 0, prev = null;
  const tick = now => {
    const dt = Math.min((now - last) / 1000, 0.04); last = now;
    for (const k of list) {
      k.sv += (320 * (1 - k.s) - 16 * k.sv) * dt; k.s += k.sv * dt;
      if (!k.landed) {
        k.vy += G * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.r += k.vr * dt;
        if (k.vy > 0 && k.y >= k.rest) {
          k.y = k.rest;
          if (k.vy > 260) { k.vy *= -0.28; k.vx *= 0.5; } else k.landed = now;
        }
      }
      const age = k.landed ? now - k.landed : 0;
      k.fade = age > LIFE ? Math.max(0, 1 - (age - LIFE) / 600) : 1;
      k.el.style.opacity = k.fade;
      k.el.style.transform = `translate(${k.x - SIZE / 2}px, ${k.y - SIZE / 2}px) rotate(${k.r}deg) scale(${Math.max(k.s, 0.05)})`;
      if (!k.fade) k.el.remove();
    }
    list = list.filter(k => k.fade);
    raf = list.length ? requestAnimationFrame(tick) : 0;
  };
  const spawn = clientX => {
    const r = box.getBoundingClientRect(), x = Math.min(Math.max(clientX - r.left, 12), r.width - 12);
    const near = list.filter(k => Math.abs(k.restX - x) < 18).length; // горка: рядом уже лежат, новая ляжет выше
    const el = document.createElement('span'), [vb, d] = any(SHAPES), [, , w, h] = vb.split(' ');
    el.className = 'pop__k';
    el.innerHTML = `<svg viewBox="${vb}" width="${SIZE}" height="${Math.round(SIZE * h / w)}"><path fill="${any(FILL)}" d="${d}"/></svg>`;
    layer.append(el);
    const vx = (Math.random() - 0.5) * 260;
    list.push({ el, x, y: 4, vx, vy: -(420 + Math.random() * 220), r: Math.random() * 40 - 20, vr: (Math.random() - 0.5) * 520,
      s: 0.22, sv: 0, landed: 0, restX: x + vx * 0.55, rest: -SIZE * 0.36 - Math.min(near, 5) * 9 });
    if (list.length > MAX) list.shift().el.remove();
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };
  box.addEventListener('pointerdown', e => spawn(e.clientX));
  box.addEventListener('pointermove', e => {
    const now = performance.now(), was = prev;
    prev = { x: e.clientX, t: now };
    if (!was || e.pointerType !== 'mouse') return;
    if (Math.abs(e.clientX - was.x) / Math.max(now - was.t, 1) > 1.6 && now - shot > 140) { shot = now; spawn(e.clientX); }
  });
}
popcorn(document.querySelector('.foot .stripes'));

/* ───────── Корзина и оформление ───────── */
const lineSum = (l, k = 'price') => variant(byId(l.id), l.size)[k] * l.qty;
const sumOf = (lines, k = 'price') => lines.reduce((s, l) => s + lineSum(l, k), 0);
const lineText = (p, l) => `<i class="dot" style="background:${colorOf(p, l.color)?.hex || '#ccc'}"></i>${[colorOf(p, l.color)?.name, sizeText(variant(p, l.size))].filter(Boolean).join(', ')}`;
const qtyBox = (l, attr) => `<div class="qty"><button type="button" ${attr}="${l.key}" data-d="-1" aria-label="Меньше"${l.qty === 1 ? ' disabled' : ''}>${SVG.minus}</button><span>${l.qty}</span><button type="button" ${attr}="${l.key}" data-d="1" aria-label="Больше">${SVG.plus}</button></div>`;
const catalogBtn = SOLO ? `<a class="btn btn--red" href="#/product/${SOLO}">Вернуться к дивану</a>` : '<a class="btn btn--red" href="#/catalog">Перейти в каталог</a>';
const docLink = (href, text) => (SOLO ? text : `<a href="${href}">${text}</a>`); // на показе документы закрыты
function cartPage() {
  const lines = cart();
  if (!lines.length) return plainPage('В корзине пусто.', SOLO ? 'Добавьте диван, и мы привезём его бесплатно.' : 'Выберите диван или кресло, и мы привезём их бесплатно.', '', catalogBtn);
  const total = sumOf(lines), old = sumOf(lines, 'oldPrice'), n = lines.reduce((s, l) => s + l.qty, 0);
  const radio = (name, value, title, hint, on, right = '') => `<label><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}><span class="choice__text">${title}<small>${hint}</small></span>${right}</label>`;
  const logo = (f, h) => `<img class="choice__logo" src="assets/img/brands/${f}.svg" alt="" height="${h}">`;
  return `<div class="pp cart-page">
  ${pageHead('Корзина.', plural(n, 'товар', 'товара', 'товаров') + ', доставка бесплатная.')}
  <div class="pp-wrap cart">
    <div class="cart__main">
      <div class="lines">${lines.map(l => { const p = byId(l.id); return `<div class="line">
        <a class="line__img" href="#/product/${p.id}" tabindex="-1" aria-hidden="true"><img src="${linePhoto(p, l)}" alt=""></a>
        <div class="line__info"><a class="line__name pp-h-s" href="#/product/${p.id}">${esc(p.name)}</a><p class="line__opt">${lineText(p, l)}</p>
          <div class="line__ctl">${qtyBox(l, 'data-q')}<button class="line__rm" type="button" data-rm="${l.key}" aria-label="Удалить: ${esc(p.name)}">Удалить</button></div></div>
        <p class="line__price"><b>${rub(lineSum(l))}</b>${lineSum(l, 'oldPrice') > lineSum(l) ? `<s>${rub(lineSum(l, 'oldPrice'))}</s>` : ''}</p></div>`; }).join('')}</div>

      <form class="checkout" novalidate>
        <section class="step"><h2 class="pp-h-m">Получатель</h2>
          <div class="yaid">
            <button class="btn btn--ink" type="button" data-yaid><img class="yaid__logo" src="assets/img/brands/yandex-id.svg" alt="" width="24" height="24">Войти с Яндекс ID</button>
            <p>${bind('Имя, телефон, карта и ближайший пункт выдачи подставятся сами')}</p>
          </div>
          <div class="checkout__row">
            <label class="field"><span>Телефон</span><input name="phone" type="tel" inputmode="tel" placeholder="+7 900 000-00-00" autocomplete="tel" aria-describedby="err-phone"><p class="err" id="err-phone"></p></label>
            <label class="field"><span>Имя</span><input name="name" placeholder="Как к вам обращаться" autocomplete="given-name" aria-describedby="err-name"><p class="err" id="err-name"></p></label>
          </div></section>
        <fieldset class="step choice"><legend class="pp-h-m">Доставка</legend>
          ${radio('ship', 'pvz', 'Пункт выдачи', '<span data-pvz>Выберите пункт рядом с домом, срок покажем по адресу</span>', true, '<em>Бесплатно</em>')}
          ${radio('ship', 'door', 'Курьер до двери', 'Привезём по вашему адресу', false, '<em>Бесплатно</em>')}
          <label class="field" data-addr hidden><span>Адрес</span><input name="addr" placeholder="Город, улица, дом, квартира" autocomplete="street-address" aria-describedby="err-addr"><p class="err" id="err-addr"></p></label>
        </fieldset>
        <fieldset class="step choice"><legend class="pp-h-m">Оплата</legend>
          ${radio('pay', 'yapay', 'Яндекс Пэй', '<span data-card>Сохранённой картой, без ввода номера</span>', true, logo('yandex-pay', 24))}
          ${radio('pay', 'split', 'Сплит', `Четыре платежа по ${split(total)}`, false, logo('split', 20))}
        </fieldset>
      </form>
    </div>
    <aside class="panel" aria-label="Итог заказа">
      <div class="sum">
        <p><span>${plural(n, 'товар', 'товара', 'товаров')}</span><span>${rub(old)}</span></p>
        ${old > total ? `<p><span>Скидка</span><span>−${rub(old - total)}</span></p>` : ''}
        <p><span>Доставка</span><span>Бесплатно</span></p>
      </div>
      <p class="total pp-h-m"><span>Итого</span><span>${rub(total)}</span></p>
      <button class="buybtn" type="button" data-order><span>Оформить заказ</span><span class="buybtn__prices"><b>${rub(total)}</b></span></button>
      <p class="legal">Нажимая кнопку, вы принимаете ${docLink('#/offer', 'оферту')} и ${'соглашаетесь на '}${docLink('#/consent', 'обработку персональных данных')}. Это демо: оплата не проводится, данные никуда не уходят.</p>
    </aside>
  </div>
  <div class="cart-bar"><div><small>Итого</small><b>${rub(total)}</b></div><button class="btn btn--red" type="button" data-order>Оформить</button></div></div>`;
}
// Состояние формы переживает перерисовку корзины (кнопки +, − и «Удалить»).
const checkout = { yaid: false, phone: '', name: '', addr: '', ship: 'pvz', pay: 'yapay' };
function signInYandex() {
  const f = app.querySelector('.checkout');
  if (!checkout.phone) checkout.phone = '+7 900 123-45-67';
  if (!checkout.name) checkout.name = 'Анна';
  if (!checkout.addr) checkout.addr = 'Москва, ул. Садовая, 20, кв. 5';
  f.phone.value = checkout.phone; f.name.value = checkout.name; f.addr.value = checkout.addr;
  app.querySelector('[data-pvz]').textContent = 'Ближайший: ул. Садовая, 12, 400 м от дома';
  app.querySelector('[data-card]').textContent = 'Карта •• 4242 из Яндекс ID';
  app.querySelector('.yaid').innerHTML = '<p class="yaid__ok">Вы вошли как Анна. Данные выдуманы для демо</p>';
  f.querySelectorAll('[aria-invalid]').forEach(el => { el.setAttribute('aria-invalid', false); el.parentElement.querySelector('.err').textContent = ''; });
}
function bindCart() {
  const f = app.querySelector('.checkout');
  if (f) {
    f.phone.value = checkout.phone; f.name.value = checkout.name; f.addr.value = checkout.addr;
    f.querySelector(`[name=ship][value=${checkout.ship}]`).checked = true;
    f.querySelector(`[name=pay][value=${checkout.pay}]`).checked = true;
    const syncAddr = () => { f.querySelector('[data-addr]').hidden = f.ship.value !== 'door'; };
    syncAddr();
    if (checkout.yaid) signInYandex();
    f.addEventListener('input', e => {
      if (e.target.name in checkout) checkout[e.target.name] = e.target.value;
      if (e.target.matches('[aria-invalid="true"]')) { e.target.setAttribute('aria-invalid', false); e.target.parentElement.querySelector('.err').textContent = ''; }
    });
    f.addEventListener('change', e => { if (e.target.name in checkout) checkout[e.target.name] = e.target.value; syncAddr(); });
    // Кнопка на экране одна: нижняя панель прячется, когда видна кнопка в итоге
    new IntersectionObserver(([e]) => document.body.classList.toggle('sum-in', e.isIntersecting)).observe(app.querySelector('.panel [data-order]'));
  }
  app.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
    const c = cart(); const l = c.find(x => x.key === b.dataset.q);
    l.qty = Math.max(1, l.qty + Number(b.dataset.d)); store.set('cart', c); render({ keepScroll: true });
  }));
  app.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
    store.set('cart', cart().filter(x => x.key !== b.dataset.rm)); render({ keepScroll: true });
  }));
  // Демо входа: подставляем выдуманные данные, как это сделает Яндекс ID после согласия покупателя.
  app.querySelector('[data-yaid]')?.addEventListener('click', () => {
    checkout.yaid = true; signInYandex(); toast('Данные подставлены из Яндекс ID');
  });
  app.querySelectorAll('[data-order]').forEach(btn => btn.addEventListener('click', () => {
    const lines = cart();
    if (!lines.length) return; // второй клик подряд: заказ уже оформлен
    const phone = f.phone.value.replace(/\D/g, ''), door = f.ship.value === 'door';
    const checks = [[f.phone, /^([78]\d{10}|9\d{9})$/.test(phone) ? '' : phone ? 'Проверьте номер: в нём 11 цифр' : 'Нужен телефон, чтобы прислать трек'],
      [f.name, f.name.value.trim() ? '' : 'Как к вам обращаться?'], [f.addr, door && !f.addr.value.trim() ? 'Куда привезти диван?' : '']];
    checks.forEach(([el, msg]) => { el.setAttribute('aria-invalid', !!msg); el.parentElement.querySelector('.err').textContent = msg; });
    const bad = checks.find(([, m]) => m);
    if (bad) { bad[0].focus({ preventScroll: true }); bad[0].scrollIntoView({ block: 'center' }); return; } // не под шапку
    const order = { n: 10000 + Math.floor(Math.random() * 89999), at: new Date().toISOString(), lines, ship: f.ship.value, pay: f.pay.value, addr: door ? f.addr.value.trim() : '',
      total: lines.reduce((s, l) => s + variant(byId(l.id), l.size).price * l.qty, 0) };
    store.set('orders', [order, ...list('orders')]);
    store.set('cart', []);
    location.hash = '#/done/' + order.n;
  }));
}

const SHIP_NAME = { pvz: 'Пункт выдачи', door: 'Курьер до двери' }, PAY_NAME = { yapay: 'Яндекс Пэй', split: 'Сплит' };
const orders = () => list('orders').filter(o => Array.isArray(o.lines)).map(o => ({ ...o, lines: o.lines.filter(l => byId(l.id)) }));
const orderLines = o => `<ul class="order__lines">${o.lines.map(l => { const p = byId(l.id); return `<li><img src="${linePhoto(p, l)}" alt=""><div><a class="pp-h-s" href="#/product/${p.id}">${esc(p.name)}</a><p class="line__opt">${lineText(p, l)}${l.qty > 1 ? `, ${l.qty} шт.` : ''}</p></div><b>${rub(lineSum(l))}</b></li>`; }).join('')}</ul>`;
function done(n) {
  const o = orders().find(v => String(v.n) === n);
  if (!o) return plainPage('Такого заказа нет.', SOLO ? 'Проверьте номер.' : 'Проверьте номер или посмотрите список заказов.', '', SOLO ? catalogBtn : '<a class="btn btn--red" href="#/account">Мои заказы</a>');
  return `<div class="pp done">
  <section class="plain pp-wrap"><div class="plain__text">
    ${twoTone('Спасибо за заказ.', `Номер ${o.n}. Пришлём трек в СМС, когда коробка уедет со склада.`, 'pp-h-l', 'h1')}
    <div class="plain__act">${SOLO ? catalogBtn : '<a class="btn btn--red" href="#/account">Мои заказы</a><a class="btn btn--ghost" href="#/catalog">В каталог</a>'}</div></div>
    ${stripesBox}</section>
  <section class="pp-wrap done__body">
    ${rowsSec([['Ваш заказ', [['Доставка', SHIP_NAME[o.ship]], ...(o.addr ? [['Адрес', esc(o.addr)]] : []), ['Оплата', PAY_NAME[o.pay]], ['Итого', rub(o.total)]]]])}
    ${orderLines(o)}
  </section></div>`;
}

function account() {
  const list = orders();
  if (!list.length) return plainPage('Заказов пока нет.', 'Оформите первый, и он появится здесь.', '', catalogBtn);
  return `<div class="pp account">${pageHead('Мои заказы.', 'Хранятся в этом браузере.')}
  <div class="pp-wrap page orders">${list.map(o => `<article class="order">
    <div class="order__head"><h2 class="pp-h-s">Заказ ${o.n}</h2><p class="order__state">Собираем на складе</p>
      <p class="order__meta">${new Date(o.at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', '')}<br>${SHIP_NAME[o.ship]}<br>${PAY_NAME[o.pay]}</p></div>
    <div class="order__main">${orderLines(o)}
      <div class="order__foot"><button class="pp-pill pp-t-ui" type="button" data-repeat="${o.n}">Повторить заказ</button><p>Итого <b>${rub(o.total)}</b></p></div></div></article>`).join('')}</div></div>`;
}

function favPage() {
  const list = favs().map(byId).filter(Boolean);
  if (!list.length) return plainPage('В избранном пусто.', 'Нажмите на сердечко у товара, и он сохранится здесь.', '', catalogBtn);
  return `<div class="pp fav-page">${pageHead('Избранное.', plural(list.length, 'товар', 'товара', 'товаров') + '.')}<div class="pp-wrap page"><div class="grid">${list.map(card).join('')}</div></div></div>`;
}
const notFound = () => plainPage('Такой страницы нет.', 'Возможно, ссылка устарела.', '', catalogBtn + '<a class="btn btn--ghost" href="#/">На главную</a>');

/* ───────── Справочные страницы (тексты — data.js, INFO) ───────── */
const info = d => `<article class="pp info">${pageHead(d.title, d.rest)}<div class="pp-wrap page">
  ${d.groups ? rowsSec(d.groups) : ''}
  ${d.text || d.photo ? `<div class="info__body">${d.photo ? `<div class="pp-photo info__photo"><img src="assets/img/${d.photo}.jpg" alt=""></div>` : ''}<div class="info__text">${(d.text || []).map(t => `<p>${bind(t)}</p>`).join('')}</div></div>` : ''}
  ${d.chat ? '<div class="info__chat"><button class="btn btn--red" type="button" data-chat>Написать в чат</button></div>' : ''}</div></article>`;
const faqPage = () => `<div class="pp faq-page">${faqSec({ faq: FAQ })}</div>`;

/* ───────── Показ одной карточки: шапка и подвал из эталона дизайнера, кроме оформления ссылки никуда не ведут ───────── */
function soloSetup() {
  document.body.classList.add('is-solo');
  document.querySelectorAll('.only-full, .top__tools [href="#/account"]').forEach(n => n.remove());
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.dataset.scroll) return;
    const href = a.getAttribute('href'), checkoutOpen = /^#\/(cart|done)/.test(location.hash);
    if (href === '#/product/' + SOLO || (href === '#/cart' && !a.closest('.top'))) return; // карточка и оформление открыты
    e.preventDefault();
    if (href === '#/cart' && !checkoutOpen) openDrawer(a);
    if (a.matches('.logo')) checkoutOpen ? location.hash = '#/product/' + SOLO : window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ───────── Роутер ───────── */
let cleanup = [];
function render({ keepScroll = false } = {}) {
  cleanup.forEach(f => f()); cleanup = [];
  const y = window.scrollY;
  const raw = location.hash.slice(1) || '/';
  const [pathAndAnchor, query = ''] = raw.split('?');
  const [path, anchor] = pathAndAnchor.split('#');
  const params = new URLSearchParams(query);
  const [, page = '', arg] = SOLO && !/^\/(cart|done)(\/|$)/.test(path) ? ['', 'product', SOLO] : path.split('/');
  const views = { '': home, catalog: () => catalog(params), product: () => product(arg), cart: cartPage, done: () => done(arg || ''), account, fav: favPage, faq: faqPage };
  const view = Object.hasOwn(views, page) ? views[page] : Object.hasOwn(INFO, page) ? () => info(INFO[page]) : notFound;
  app.innerHTML = view();
  stripes(app.querySelector('.stripes')); document.body.classList.toggle('has-stripes', !!app.querySelector('.stripes'));
  document.querySelectorAll('.nav a').forEach(a => a.getAttribute('href') === '#/' + page
    ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  bindFavs(app);
  app.querySelectorAll('model-viewer[data-tint]').forEach(paint);
  if (page === '') bindHome();
  if (page === 'catalog') bindCatalog(params);
  if (page === 'faq') { const f = app.querySelector('.faq-page'); bindQa(f, (el, ev, fn) => el.addEventListener(ev, fn)); }
  document.body.classList.toggle('is-pdp', page === 'product' && !!byId(arg));
  if (page === 'product') bindProduct(arg);
  if (page === 'cart') bindCart();
  document.body.classList.toggle('has-cartbar', page === 'cart' && cart().length > 0);
  if (page === 'account') app.querySelectorAll('[data-repeat]').forEach(b => b.addEventListener('click', () => {
    const o = orders().find(x => String(x.n) === b.dataset.repeat);
    o.lines.forEach(l => { for (let i = 0; i < l.qty; i++) addToCart(l.id, l.color, l.size); }); location.hash = '#/cart';
  }));
  const TITLES = { catalog: 'Каталог', cart: 'Корзина', done: 'Заказ', account: 'Мои заказы', fav: 'Избранное', faq: 'Вопросы и ответы' };
  const name = page === 'product' && byId(arg) ? `${byId(arg).name}: купить в «Реморфе»` : TITLES[page] || (view !== notFound && INFO[page]?.title.replace(/\.$/, '')) || '';
  document.title = !name ? '«Реморф»: бескаркасная мебель с доставкой по России' : page === 'product' ? name : `${name} · «Реморф»`;
  if (keepScroll) window.scrollTo({ top: y, behavior: 'instant' });
  else if (anchor) requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
  else window.scrollTo({ top: 0, behavior: 'instant' });
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-chat]')) { e.preventDefault(); fab.click(); return; }
  const a = e.target.closest('a[href]'); if (!a) return;
  if (a.matches('[data-find]') && location.hash.startsWith('#/catalog')) { e.preventDefault(); if (!SOLO) app.querySelector('[data-search] input').focus(); return; }
  const id = a.dataset.scroll || (a.getAttribute('href') === location.hash && location.hash.split('#')[2]);
  if (id && document.getElementById(id)) { e.preventDefault(); document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); }
});
window.addEventListener('hashchange', () => { document.querySelector('.toast').classList.remove('is-on'); closeDrawer(); render(); });

/* ───────── ИИ-оператор (демо: готовые ответы, в бою перенос из Jivo) ───────── */
// Ответы зависят от открытой модели: на карточке Morrison бот не должен рассказывать про Тедди.
const current = () => byId((location.hash.match(/#\/product\/([\w-]+)/) || [])[1]);
const AI = [
  [/доставк|привез|срок|курьер|пвз|пункт/i, () => 'Доставка бесплатная по всей России: в пункт выдачи или курьером. Срок зависит от города, его покажем при оформлении заказа.'],
  [/стира|чехол|уход|пятн|чист/i, () => 'Чехол съёмный, его можно стирать. Подскажу уход для вашей модели, если напишете, какая у вас.'],
  [/раскла|разлож|кроват|спать|спальн/i, p => !p ? 'Раскладываются диваны Тедди и Теддисон, кресла Тедди и Morrison, без механизмов, в пару движений. Они отмечены в каталоге фильтром «Раскладные».'
    : !p.unfold ? `${p.name} не раскладывается. Если нужно спальное место, посмотрите раскладные модели в каталоге.`
    : `${p.name} раскладывается без механизмов, в пару движений${p.bed ? `, спальное место ${p.bed} см` : ''}.${p.model ? ' На 3D-модели есть кнопка «Разложить».' : ''}`],
  [/ребён|дет(и|ей|ск)|(^|[^а-яё])кот(ы|а|у|ом|ов|ик)?(?![а-яё])|кошк|собак|живот/i, () => 'Мебель мягкая, без острых углов. Ткань антивандальная, не боится детей и животных.'],
  [/возврат|вернуть|обмен/i, () => 'Условия возврата сейчас уточняем. Передам вопрос менеджеру, он ответит здесь же.'],
  [/сплит|частям|рассроч|оплат/i, () => 'Можно оплатить картой через Яндекс Пэй или частями в Сплит.'],
  [/цвет|ткан|оттен/i, p => p ? `У модели ${p.name} ${plural(p.colors.length, 'цвет', 'цвета', 'цветов')} велюра: ${p.colors.map(c => COLORS[c].name.toLowerCase()).join(', ')}.${p.model ? ' Выберите кружок в карточке, и 3D-модель перекрасится сразу.' : ''}`
    : 'Цвета у каждой модели свои, их видно кружками в карточке товара.'],
  [/размер|влез|габарит|комнат|войд/i, p => p?.id === 'teddy-200' ? 'Тедди в сложенном виде 200×100 см, высота 65 см. Проверить, как встанет, можно кнопкой «Поставить в комнате»: камера телефона покажет диван у вас в комнате.'
    : 'Размеры уточню у менеджера, напишите модель. Для Тедди есть примерка через камеру телефона: кнопка «Поставить в комнате».'],
  [/заказ|оформ|купить/i, () => 'Добавьте модель в корзину и нажмите «Оформить». С Яндекс ID имя, телефон и ближайший пункт выдачи подставятся сами, останется выбрать оплату.'],
  [/распак|коробк|расправ/i, () => 'Откройте коробку там, где будет стоять мебель, и снимите плёнку. Диваны и кресла расправляются примерно за сутки.'],
];
const ai = document.querySelector('.ai'), fab = document.querySelector('.ai-fab'), log = ai.querySelector('.ai__log');
const say = (t, who = 'bot') => { const m = document.createElement('div'); m.className = 'msg msg--' + who; m.textContent = t; log.append(m); log.scrollTop = log.scrollHeight; };
let busy = Promise.resolve();
function ask(q) {
  say(q, 'me');
  const hit = AI.find(([re]) => re.test(q));
  const p = current();
  busy = busy.then(() => new Promise(r => setTimeout(() => { say(hit ? hit[1](p) : 'Передам вопрос менеджеру, он ответит здесь же. А пока могу рассказать про доставку, ткань, уход или раскладку.'); r(); }, 450)));
}
fab.addEventListener('click', () => {
  if (SOLO) return; // на показе карточки оператора нет
  ai.hidden = false; fab.hidden = true;
  if (!log.children.length) say('Привет! Я ИИ-оператор «Реморфа». Спросите про доставку, ткань, уход или раскладку. В демо ответы готовые, в бою они придут из базы знаний «Реморфа».');
  ai.querySelector('input').focus();
});
const closeAi = () => { ai.hidden = true; fab.hidden = false; fab.focus(); };
ai.querySelector('.ai__close').addEventListener('click', closeAi);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ai.hidden) closeAi(); });
ai.querySelector('.ai__chips').innerHTML = ['Сколько стоит доставка?', 'Как раскладывается?', 'Подойдёт для ребёнка?', 'Влезет в комнату?', 'Как стирать чехол?']
  .map(q => `<button type="button">${q}</button>`).join('');
ai.querySelector('.ai__chips').addEventListener('click', e => { if (e.target.matches('button')) ask(e.target.textContent); });
ai.querySelector('.ai__form').addEventListener('submit', e => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) { ask(q); e.target.reset(); } });

// У подвала кнопка чата прячется, чтобы не закрывать ссылки
new IntersectionObserver(([e]) => document.body.classList.toggle('at-foot', e.isIntersecting)).observe(document.querySelector('.foot'));

if (SOLO) soloSetup();
counters();
render();
