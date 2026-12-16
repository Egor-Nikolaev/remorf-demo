import { PRODUCTS, CATEGORIES, COLORS, REVIEWS, FAQ, rub, byId, colorOf, TEDDY } from './data.js';
import { renderPdp, bindPdp } from './pdp.js';

const app = document.getElementById('app');
// Показ одной карточки (<meta name="solo">): id товара или пусто, если показываем весь сайт
const SOLO = byId(document.querySelector('meta[name="solo"]')?.content.trim())?.id || '';
const img = name => `assets/img/${name}.jpg`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const split = n => rub(Math.ceil(n / 4));
const plural = (n, one, few, many) => { const a = n % 100, b = n % 10; return `${n} ${a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many}`; };
const reviewsN = n => plural(n, 'отзыв', 'отзыва', 'отзывов');

// Корзина, избранное, заказы. Демо хранит их в localStorage.
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('remorf:' + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem('remorf:' + k, JSON.stringify(v)); counters(); },
};
const cart = () => store.get('cart', []).filter(l => !SOLO || l.id === SOLO);
const favs = () => store.get('fav', []);
function counters() {
  const n = cart().reduce((s, l) => s + l.qty, 0);
  const b = document.querySelector('[data-count="cart"]');
  if (b.textContent !== String(n || '')) { b.textContent = n || ''; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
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
const stub = text => `<p class="note">${text}</p>`;
const head = (title, extra = '', rest = '') => `<div class="sec-head"><h2>${title}${rest ? ` <span class="rest">${rest}</span>` : ''}</h2>${extra}</div>`;
function card(p) {
  const off = Math.round((1 - p.price / p.oldPrice) * 100);
  return `<article class="card">
    <a class="card__img" href="#/product/${p.id}">
      <img src="${img(p.img)}" alt="${esc(p.name)}" loading="lazy" width="600" height="660">
      <span class="card__tags"><span class="tag tag--red">−${off}%</span></span>
    </a>
    <button class="fav" type="button" data-fav="${p.id}" aria-pressed="${favs().includes(p.id)}" aria-label="В избранное: ${esc(p.name)}">${heart}</button>
    <a href="#/product/${p.id}" class="card__name">${esc(p.name)}</a>
    ${p.unfold ? `<span class="card__unfold">Раскладной${p.bed ? `, спальное место ${p.bed}` : ''}</span>` : ''}
    <div class="price"><b>${rub(p.price)}</b><s>${rub(p.oldPrice)}</s></div>
    <div class="card__meta"><span class="stars">${p.rating.toFixed(1)}</span><span>${reviewsN(p.reviews)}</span>
      <span class="dots" aria-label="${p.colors.length} цветов">${p.colors.slice(0, 5).map(c => `<i class="dot" style="background:${COLORS[c].hex}"></i>`).join('')}</span></div>
  </article>`;
}

// Заставка: снимок той же модели (tools/make_posters.sh), видна, пока грузится 3D.
const viewer = (attrs, poster) => `<model-viewer src="assets/models/teddy-sofa.glb" poster="assets/img/${poster}.webp" disable-zoom shadow-intensity="1.1" shadow-softness="0.9" exposure="0.95"
  environment-image="neutral" ${attrs}><div slot="progress-bar" class="mv-load"><span></span>Загружаем 3D</div></model-viewer>`;

/* ───────── Главная ───────── */
function home() {
  const hits = ['teddy-200', 'teddy-chair', 'teddison-190', 'luno-xxl'].map(byId);
  return `
  <section class="hero">
    <div class="hero__word" aria-hidden="true">реморф</div>
    <div class="hero__in">
      <div class="hero__copy">
        <h1>Диван приезжает в коробке и раскрывается сам</h1>
        <p class="hero__price">Диван-кровать Тедди <b>${rub(byId('teddy-200').price)}</b> <s>${rub(byId('teddy-200').oldPrice)}</s></p>
      </div>
      ${viewer('class="hero__model" alt="Диван Тедди, 3D-модель" camera-orbit="-28deg 74deg auto" auto-rotate auto-rotate-delay="0" rotation-per-second="14deg" interaction-prompt="none" data-tint="#B4553A"', 'poster-hero')}
      <div class="hero__act">
        <p class="hero__sub">Как попкорн: немного тепла дома, и диван принимает свою форму. Раскладывается без механизмов.</p>
        <div class="hero__cta">
          <a class="btn btn--ink" href="#/catalog?c=sofa">Выбрать диван</a>
          <a class="btn btn--white" href="#/product/teddy-200">Тедди в 3D</a>
        </div>
      </div>
      <ul class="hero__perks">
        <li>Доставка бесплатно</li><li>Оплата частями в Сплит</li><li>Примерка в комнате через камеру</li>
      </ul>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${head('Лучшее место в первом ряду.', '<a class="btn btn--ghost" href="#/catalog">Весь каталог</a>', 'Модели, которые берут чаще всего')}
      <div class="grid">${hits.map(card).join('')}</div>
    </div>
  </section>

  <section class="section program">
    <div class="wrap">
      ${head('Программа сеанса.', '', 'От заказа до первого вечера на диване')}
      <ol class="program__grid">
        ${[['Заказ', 'Выбираете модель и цвет на сайте. Можно поставить диван в комнату через камеру телефона.'],
           ['Доставка', 'Коробка приезжает курьером или в пункт выдачи. Бесплатно.'],
           ['Распаковка', 'Снимаете плёнку, и диван начинает расправляться.'],
           ['Сеанс', 'Занимайте места. Попкорн по желанию.']]
          .map(([t, d], i) => `<li class="step"><span class="step__n">${i + 1}</span><b>${t}</b><p>${d}</p></li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="section" id="delivery">
    <div class="wrap">
      ${head('Во всех залах страны.', '', 'Доставка и оплата')}
      <div class="bill">
        <p><span>Доставка по России</span><i></i><b>0 ₽</b></p>
        <p><span>Пункт выдачи или курьер</span><i></i><b>на выбор</b></p>
        <p><span>Оплата</span><i></i><b>Яндекс Пэй, Сплит, при получении</b></p>
        <p><span>Производство и склад</span><i></i><b>свои, без посредников</b></p>
        <p><span>Возврат</span><i></i><b>условия уточняем</b></p>
      </div>
      ${stub('Демо: условия возврата уточняем у «Реморфа».')}
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${head('Сейчас в прокате.', '', 'Коллекции «Реморфа»')}
      <div class="cols">
        <a class="col" href="#/catalog?col=Teddy"><img src="assets/img/cut-teddy-sofa.webp" alt="" loading="lazy"><span>Teddy</span></a>
        <a class="col" href="#/product/teddy-chair"><img src="assets/img/cut-teddy-chair.webp" alt="" loading="lazy"><span>Кресло Тедди</span></a>
        <a class="col" href="#/product/morrison"><img src="assets/img/cut-morrison.webp" alt="" loading="lazy"><span>Morrison</span></a>
      </div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">${head('Как это выглядит у людей дома.', '', 'Фото из отзывов')}${reviews()}</div>
  </section>

  <section class="section" id="faq">
    <div class="wrap split-sec">${head('Коротко о главном.', '', 'Доставка, ткань, уход')}${faq()}</div>
  </section>`;
}
const reviews = (p) => {
  const list = p ? REVIEWS.filter(r => r.product === p.id) : REVIEWS;
  if (!list.length) return `<p class="lead">${p.reviews ? `${reviewsN(p.reviews)} уже есть на сайте «Реморфа», перенесём их при запуске.` : 'Здесь будут отзывы с фото покупателей этой модели.'}</p>`;
  return `<div class="reviews">${list.map(r => `<figure class="review">
  <img src="${img(r.img)}" alt="Пример фото в отзыве" loading="lazy"><figcaption><span class="stars">${r.stars}.0</span><p>${esc(r.text)}</p><small>${r.name}, ${r.city}</small></figcaption></figure>`).join('')}</div>
  ${stub('Демо: так будут выглядеть отзывы с фото. Тексты и снимки условные, в бою только настоящие отзывы после модерации.')}`;
};
const faq = (items = FAQ) => `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const pageHead = (title, rest = '') => `<section class="page-head"><div class="wrap"><h1>${title}${rest ? ` <span class="rest">${rest}</span>` : ''}</h1></div></section>`;

/* ───────── Каталог ───────── */
function catalog(params) {
  const c = params.get('c') || 'all';
  const col = params.get('col') || '';
  const unfold = params.get('unfold') === '1';
  const sort = params.get('sort') || '';
  const qRaw = (params.get('q') || '').trim(), q = qRaw.toLowerCase();
  let list = PRODUCTS.filter(p => (c === 'all' || p.category === c) && (!col || p.collection === col) && (!unfold || p.unfold)
    && (!q || (p.name + ' ' + p.tagline + ' ' + p.collection).toLowerCase().includes(q)));
  if (sort === 'cheap') list = [...list].sort((a, b) => a.price - b.price);
  const link = patch => { const p = new URLSearchParams(params); for (const [k, v] of Object.entries(patch)) v ? p.set(k, v) : p.delete(k); return '#/catalog?' + p; };
  const pill = (href, on, text) => `<a class="pill" href="${href}" aria-pressed="${on}">${text}</a>`;
  return `
  ${pageHead(col ? `Коллекция ${esc(col)}` : 'Каталог', col ? '' : 'бескаркасной мебели')}
  <div class="wrap page">
    <form class="filters" role="search" data-search>
      <input class="search" name="q" type="search" placeholder="Найти: диван, кресло, Тедди" value="${esc(qRaw)}" aria-label="Поиск по каталогу">
      <div class="pills">
      ${CATEGORIES.map(k => pill(link({ c: k.id === 'all' ? '' : k.id, col: '' }), c === k.id && !col, k.name)).join('')}
      ${pill(link({ unfold: unfold ? '' : '1' }), unfold, 'Раскладные')}
      ${pill(link({ sort: sort === 'cheap' ? '' : 'cheap' }), sort === 'cheap', 'Сначала дешевле')}
      </div>
    </form>
    ${list.length ? `<div class="grid">${list.map(card).join('')}</div>`
      : `<div class="empty"><h2 class="empty__t">Ничего не нашли</h2><p>Попробуйте другое слово или сбросьте фильтры.</p><a class="btn btn--ink" href="#/catalog">Сбросить</a></div>`}
  </div>`;
}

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
      <div><p>${esc(p.name)}</p><small><i class="dot dot--s" style="background:${colorOf(p, l.color)?.hex || '#ccc'}"></i>${colorOf(p, l.color)?.name || ''}${sizeText(v) ? ', ' + sizeText(v) : ''}</small>
        <div class="qty"><button type="button" data-dq="${l.key}" data-d="-1" aria-label="Меньше"${l.qty === 1 ? ' disabled' : ''}>−</button><span>${l.qty}</span><button type="button" data-dq="${l.key}" data-d="1" aria-label="Больше">+</button></div></div>
      <div class="drawer__price"><span>${rub(v.price * l.qty)}</span>${v.oldPrice > v.price ? `<s>${rub(v.oldPrice * l.qty)}</s>` : ''}</div></div>`;
  }).join('');
  drawer.querySelector('.drawer__foot').innerHTML = n ? `<ul class="drawer__facts">
      <li>В Сплит: <b>4 платежа по ${split(total)}</b></li><li>Доставка <b>бесплатно</b>, в пункт выдачи или курьером</li></ul>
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
  const f = [...drawer.querySelectorAll('button:not(:disabled), a[href]')];
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
  else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
});

/* Полосы в подвале: раскрываются веером при появлении и раздуваются под курсором или пальцем */
(function stripes() {
  const box = document.querySelector('.foot .stripes'); if (!box) return;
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
})();

/* ───────── Корзина и оформление ───────── */
function cartPage() {
  const lines = cart();
  if (!lines.length) return `<div class="wrap"><div class="empty empty--page">
    <h1>Зал пока пуст</h1><p>Выберите место: вот что смотрят чаще всего.</p></div><div class="grid">${['teddy-200', 'teddy-chair', 'morrison', 'luno-xxl'].map(id => card(byId(id))).join('')}</div><div class="empty"><a class="btn btn--red" href="#/catalog">Весь каталог</a></div></div>`;
  const total = lines.reduce((s, l) => s + variant(byId(l.id), l.size).price * l.qty, 0);
  const old = lines.reduce((s, l) => s + variant(byId(l.id), l.size).oldPrice * l.qty, 0);
  const radio = (name, value, title, hint, on, right = '') => `<label><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}><span>${title}<small>${hint}</small></span>${right}</label>`;
  return `
  <div class="wrap">
    <div class="cart">
      <div>
        <h1>Корзина</h1>
        ${lines.map(l => { const p = byId(l.id); return `<div class="line">
          <img src="${linePhoto(p, l)}" alt="">
          <div><a class="line__name" href="#/product/${p.id}">${esc(p.name)}</a>
            <small><i class="dot dot--s" style="background:${colorOf(p, l.color)?.hex || '#ccc'}"></i>${colorOf(p, l.color)?.name || ''}${sizeText(variant(p, l.size)) ? ', ' + sizeText(variant(p, l.size)) : ''}</small>
            <div class="qty"><button type="button" data-q="${l.key}" data-d="-1" aria-label="Меньше"${l.qty === 1 ? ' disabled' : ''}>−</button><span>${l.qty}</span><button type="button" data-q="${l.key}" data-d="1" aria-label="Больше">+</button></div>
            <button class="line__rm" type="button" data-rm="${l.key}">Удалить</button></div>
          <b>${rub(variant(p, l.size).price * l.qty)}</b></div>`; }).join('')}

        <form class="checkout" novalidate>
          <h2>Оформление</h2>
          <div class="yaid">
            <button class="btn btn--ink" type="button" data-yaid><span class="yaid__logo" aria-hidden="true">Я</span>Войти с Яндекс ID</button>
            <p>Имя, телефон, карта и ближайший пункт выдачи подставятся сами</p>
          </div>
          <div class="checkout__row">
            <label class="field"><span>Телефон</span><input name="phone" type="tel" inputmode="tel" placeholder="+7 900 000-00-00" autocomplete="tel" aria-describedby="err-phone"><p class="err" id="err-phone"></p></label>
            <label class="field"><span>Имя</span><input name="name" placeholder="Как к вам обращаться" autocomplete="given-name" aria-describedby="err-name"><p class="err" id="err-name"></p></label>
          </div>
          <fieldset class="choice"><legend>Доставка</legend>
            ${radio('ship', 'pvz', 'Пункт выдачи', '<span data-pvz>Выберите пункт рядом с домом, срок покажем по адресу</span>', true, '<em class="free">0 ₽</em>')}
            ${radio('ship', 'door', 'Курьер до двери', 'При полной предоплате', false, '<em class="free">0 ₽</em>')}
          </fieldset>
          <fieldset class="choice"><legend>Оплата</legend>
            ${radio('pay', 'yapay', 'Яндекс Пэй', '<span data-card>Сохранённой картой, без ввода номера</span>', true)}
            ${radio('pay', 'split', 'Сплит', 'Оплата частями', false)}
            ${radio('pay', 'cod', 'При получении', 'Картой в пункте выдачи', false)}
          </fieldset>
        </form>
      </div>
      <aside class="panel">
        <h2>Итого</h2>
        <div class="sum">
          <p><span>Товары</span><span>${rub(old)}</span></p>
          <p><span>Скидка</span><span class="minus">−${rub(old - total)}</span></p>
          <p><span>Доставка</span><span class="free">бесплатно</span></p>
          <p class="total"><span>К оплате</span><span>${rub(total)}</span></p>
        </div>
        <button class="btn btn--red btn--wide" type="button" data-order>Оформить заказ</button>
        <p class="legal">Нажимая кнопку, вы соглашаетесь с офертой и политикой обработки персональных данных. Демо: оплата не проводится.</p>
      </aside>
    </div>
  </div>
  <div class="cart-bar"><div><small>К оплате</small><b>${rub(total)}</b></div><button class="btn btn--red" type="button" data-order>Оформить</button></div>`;
}
// Состояние формы переживает перерисовку корзины (кнопки +, − и «Удалить»).
const checkout = { yaid: false, phone: '', name: '', ship: 'pvz', pay: 'yapay' };
function signInYandex() {
  const f = app.querySelector('.checkout');
  if (!checkout.phone) checkout.phone = '+7 900 123-45-67';
  if (!checkout.name) checkout.name = 'Анна';
  f.phone.value = checkout.phone; f.name.value = checkout.name;
  app.querySelector('[data-pvz]').textContent = 'Ближайший: ул. Садовая, 12, 400 м от дома';
  app.querySelector('[data-card]').textContent = 'Карта •• 4242 из Яндекс ID';
  app.querySelector('.yaid').innerHTML = '<p class="yaid__ok">Вы вошли как Анна. Данные демо, выдуманные</p>';
  f.querySelectorAll('[aria-invalid]').forEach(el => { el.setAttribute('aria-invalid', false); el.parentElement.querySelector('.err').textContent = ''; });
}
function bindCart() {
  const f = app.querySelector('.checkout');
  if (f) {
    f.phone.value = checkout.phone; f.name.value = checkout.name;
    f.querySelector(`[name=ship][value=${checkout.ship}]`).checked = true;
    f.querySelector(`[name=pay][value=${checkout.pay}]`).checked = true;
    if (checkout.yaid) signInYandex();
    const syncCod = () => { // курьер только по полной предоплате
      const cod = f.querySelector('[name=pay][value=cod]');
      cod.disabled = f.ship.value === 'door';
      if (cod.disabled && cod.checked) { f.querySelector('[name=pay][value=yapay]').checked = true; checkout.pay = 'yapay'; }
    };
    syncCod();
    f.addEventListener('input', e => {
      if (e.target.name in checkout) checkout[e.target.name] = e.target.value;
      if (e.target.matches('[aria-invalid="true"]')) { e.target.setAttribute('aria-invalid', false); e.target.parentElement.querySelector('.err').textContent = ''; }
    });
    f.addEventListener('change', e => { if (e.target.name in checkout) checkout[e.target.name] = e.target.value; syncCod(); });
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
    const phone = f.phone.value.replace(/\D/g, ''), name = f.name.value.trim();
    const checks = [[f.phone, phone.length < 10 || phone.length > 11 ? 'Нужен телефон, чтобы прислать трек' : ''], [f.name, name ? '' : 'Как к вам обращаться?']];
    checks.forEach(([el, msg]) => { el.setAttribute('aria-invalid', !!msg); el.parentElement.querySelector('.err').textContent = msg; });
    const bad = checks.find(([, m]) => m);
    if (bad) { bad[0].focus(); return; }
    const lines = cart();
    const order = { n: 10000 + Math.floor(Math.random() * 89999), at: new Date().toISOString(), lines, ship: f.ship.value, pay: f.pay.value,
      total: lines.reduce((s, l) => s + variant(byId(l.id), l.size).price * l.qty, 0) };
    store.set('orders', [order, ...store.get('orders', [])]);
    store.set('cart', []);
    location.hash = '#/done/' + order.n;
  }));
}

function done(n) {
  return `<div class="wrap"><div class="done">
    <p class="done__n">Заказ № ${esc(n)} принят</p>
    <h1>Сеанс начинается</h1>
    <p class="lead">Пришлём трек в СМС, как только коробка уедет со склада. Заказ виден в личном кабинете.</p>
    <div class="done__act"><a class="btn btn--ink" href="#/account">Мои заказы</a><a class="btn btn--ghost" href="#/catalog">В каталог</a></div>
  </div></div>`;
}

function account() {
  const orders = store.get('orders', []);
  const ship = { pvz: 'Пункт выдачи', door: 'Курьер до двери' };
  return `${pageHead('Мои заказы')}
  <div class="wrap page">${orders.length ? orders.map(o => `<div class="order">
    <div><b>Заказ № ${o.n}</b><small>${new Date(o.at).toLocaleDateString('ru-RU')} · ${ship[o.ship]} · ${o.lines.map(l => byId(l.id).name).join(', ')}</small>
    <small class="order__state">Собираем на складе</small></div>
    <div class="order__side"><b>${rub(o.total)}</b><button class="btn btn--ghost btn--s" type="button" data-repeat="${o.n}">Повторить</button></div></div>`).join('')
    : '<div class="empty"><h2 class="empty__t">Заказов пока нет</h2><a class="btn btn--red" href="#/catalog">В каталог</a></div>'}</div>`;
}

function favPage() {
  const list = favs().map(byId).filter(Boolean);
  return `${pageHead('Избранное')}
  <div class="wrap page">${list.length ? `<div class="grid">${list.map(card).join('')}</div>`
    : '<div class="empty"><h2 class="empty__t">Пока пусто</h2><p>Нажмите на сердечко у товара, чтобы вернуться к нему позже.</p><a class="btn btn--red" href="#/catalog">В каталог</a></div>'}</div>`;
}
const notFound = () => `<div class="wrap"><div class="empty empty--page"><h1 class="big404">404</h1><p>Такой страницы нет. Зато есть диваны.</p><a class="btn btn--red" href="#/catalog">В каталог</a></div></div>`;

/* ───────── Показ одной карточки: шапка и подвал из эталона дизайнера, ссылки никуда не ведут ───────── */
function soloSetup() {
  document.body.classList.add('is-solo');
  document.querySelector('.nav').innerHTML = document.querySelector('.nav__cat').outerHTML + '<a href="#">Доставка и оплата</a><a href="#">О бренде</a>';
  document.querySelector('.top__tools [href="#/account"]').remove();
  const cols = [
    ['Покупателям', ['Оплата', 'Доставка', 'Правила возврата', 'Вопросы и ответы']],
    ['Реморф', ['О бренде', 'Блог', 'Контакты', 'Реквизиты']],
    ['Документы', ['Оферта', 'Политика конфиденциальности', 'Согласие на обработку персональных данных']],
  ];
  document.querySelectorAll('.foot__col').forEach(n => n.remove());
  document.querySelector('.foot .credits').outerHTML = '<p class="foot__hours">Пн–Вс, 10:00–19:00</p>';
  document.querySelector('.foot__in').insertAdjacentHTML('beforeend', cols.map(([t, l]) =>
    `<nav class="foot__col" aria-label="${t}"><b>${t}</b>${l.map(x => `<a href="#">${x}</a>`).join('')}</nav>`).join(''));
  document.querySelector('.foot__note').textContent = '© «Реморф», 2026';
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.dataset.scroll) return;
    e.preventDefault();
    if (a.getAttribute('href') === '#/cart' && a.closest('.top')) openDrawer(a);
    if (a.matches('.logo')) window.scrollTo({ top: 0, behavior: 'smooth' });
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
  const [, page = '', arg] = SOLO ? ['', 'product', SOLO] : path.split('/');
  const views = { '': home, catalog: () => catalog(params), product: () => product(arg), cart: cartPage, done: () => done(arg), account, fav: favPage };
  app.innerHTML = (views[page] || notFound)();
  document.querySelectorAll('.nav a').forEach(a => a.getAttribute('href') === '#/' + page
    ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  app.querySelectorAll('[data-fav]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); b.setAttribute('aria-pressed', toggleFav(b.dataset.fav)); }));
  app.querySelectorAll('model-viewer[data-tint]').forEach(paint);
  app.querySelector('[data-search]')?.addEventListener('submit', e => {
    e.preventDefault(); const q = e.target.q.value.trim();
    q ? params.set('q', q) : params.delete('q'); params.delete('col'); location.hash = '#/catalog?' + params;
  });
  document.body.classList.toggle('is-pdp', page === 'product' && !!byId(arg));
  if (page === 'product') bindProduct(arg);
  if (page === 'cart') bindCart();
  document.body.classList.toggle('has-cartbar', page === 'cart' && cart().length > 0);
  if (page === 'account') app.querySelectorAll('[data-repeat]').forEach(b => b.addEventListener('click', () => {
    const o = store.get('orders', []).find(x => String(x.n) === b.dataset.repeat);
    o.lines.forEach(l => { for (let i = 0; i < l.qty; i++) addToCart(l.id, l.color, l.size); }); location.hash = '#/cart';
  }));
  document.title = page === 'product' && byId(arg) ? `${byId(arg).name}: купить в «Реморфе»` : '«Реморф»: бескаркасная мебель с доставкой по России';
  if (keepScroll) window.scrollTo({ top: y, behavior: 'instant' });
  else if (anchor) requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
  else window.scrollTo({ top: 0, behavior: 'instant' });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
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
  [/сплит|частям|рассроч|оплат/i, () => 'Можно оплатить Яндекс Пэй, частями в Сплит или картой при получении в пункте выдачи.'],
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

if (SOLO) soloSetup();
counters();
render();
