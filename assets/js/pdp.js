// Карточка товара по эталону дизайнера ONY (Богдан, 14.12.2026, React + Motion), перенесена на голый JS.
// Порядок: купить → рассказ → раскладка → 3D → как приезжает → ткань → характеристики → отзывы → вопросы.
// У Тедди полная версия. У остальных товаров данных под рассказ, схему и 3D нет — показываем тот же шаблон
// в упрощённом виде: первый экран, характеристики, отзывы, вопросы.
// Анимации Motion заменены на CSS-переходы, IntersectionObserver и requestAnimationFrame.
// innerHTML здесь получает только текст, написанный в коде и в data.js; ввода пользователя и данных из URL нет.
import { TEDDY, COLORS, FAQ, PHOTO_SIZE } from './data.js?v=1.1.6';

const NB = ' ';
const fmt = n => n.toLocaleString('ru-RU').replace(/\s/g, NB) + NB + '₽';
const num = n => n.toLocaleString('ru-RU').replace(/\s/g, NB);
// Короткие предлоги и союзы не висят в конце строки, перед тире неразрывный пробел
export const bind = x => x.replace(/(^|[\s ])([А-Яа-яЁё]{1,2}) /g, '$1$2 ').replace(/(^|[\s ])([А-Яа-яЁё]{1,2}) /g, '$1$2 ').replace(/ —/g, ' —');
export const twoTone = (lead, rest, cls = 'pp-h-l', tag = 'h2') => `<${tag} class="pp-twotone ${cls}">${bind(lead)} <span class="pp-twotone__rest">${bind(rest)}</span></${tag}>`;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = v => Math.min(Math.max(v, 0), 1);
const nbsp = s => s.replace(/(\d) × (\d)/g, '$1 × $2').replace(/(\d) (см|кг)/g, '$1 $2');

/* ───────── Значки: линия 1.75, сетка 24 ───────── */
const PATHS = {
  heart: '<path d="M12 19.5s-7.25-4.4-7.25-9.6A4.15 4.15 0 0 1 12 7.6a4.15 4.15 0 0 1 7.25 2.3c0 5.2-7.25 9.6-7.25 9.6Z"/>',
  cube: '<path d="M12 3.75 19.25 7.9v8.2L12 20.25 4.75 16.1V7.9L12 3.75Z"/><path d="m4.75 7.9 7.25 4.15 7.25-4.15"/><path d="M12 12.05v8.2"/>',
  ar: '<path d="M4.5 8.5v-3h3"/><path d="M16.5 5.5h3v3"/><path d="M19.5 15.5v3h-3"/><path d="M7.5 18.5h-3v-3"/><path d="M12 8 15.5 10v4L12 16l-3.5-2v-4L12 8Z"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  close: '<path d="m6.5 6.5 11 11m0-11-11 11"/>',
  truck: '<path d="M3.5 7.5h10v9h-10z"/><path d="M13.5 10.5h3.6l2.4 3v3h-6"/><circle cx="7.5" cy="17.5" r="1.6"/><circle cx="16.5" cy="17.5" r="1.6"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
};
export const icon = (name, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
const star = size => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1.6c.3 0 .55.17.67.44l1.55 3.4 3.7.42c.3.03.54.23.63.51.09.28 0 .59-.22.78L11.56 9.7l.77 3.66a.74.74 0 0 1-1.08.8L8 12.3l-3.25 1.86a.74.74 0 0 1-1.08-.8l.77-3.66-2.77-2.54a.74.74 0 0 1 .41-1.29l3.7-.42 1.55-3.4A.74.74 0 0 1 8 1.6Z"/></svg>`;

/* ───────── Данные карточки ───────── */
function model(p) {
  if (p.id === 'teddy-200') {
    return {
      full: true, id: p.id, name: p.name, split: TEDDY.split, plusRate: TEDDY.plusRate, rating: TEDDY.rating,
      colors: p.colors.map(id => ({ id, ...TEDDY.colors[id] })),
      variants: p.sizes.map(s => ({ id: s.id, short: s.label, price: s.price, oldPrice: s.oldPrice })),
      photos: TEDDY.photos, specs: TEDDY.specs, reviews: TEDDY.reviews, faq: TEDDY.faq,
      sticky: TEDDY.thumb(p.colors[0], p.sizes[0].id),
    };
  }
  // Упрощённая версия: фото товара в ленте, характеристики из того, что о нём известно
  let photos = p.gallery.map((g, i) => ({ src: `assets/img/${g}.jpg`, w: (PHOTO_SIZE[g] || [4, 5])[0], h: (PHOTO_SIZE[g] || [4, 5])[1], alt: i ? `${p.name}, фото ${i + 1}` : p.name }));
  // Один-два снимка показываем неподвижно: лента из повторов одного кадра выглядит ошибкой
  const still = photos.length < 3;
  while (!still && photos.length < 5) photos = photos.concat(photos); // лента должна быть шире экрана
  const rows = [['Коллекция', p.collection]];
  if (p.bed) rows.push(['Спальное место', p.bed.replace('×', ' × ') + ' см']);
  rows.push(['Трансформация', p.unfold ? 'Раскладывается без механизмов' : 'Не раскладывается'], ['Чехол', 'Съёмный, можно стирать'], ['Доставка', 'Бесплатно, в пункт выдачи или курьером']);
  const n = p.reviews;
  const word = n % 10 === 1 && n % 100 !== 11 ? 'отзыв' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'отзыва' : 'отзывов';
  return {
    full: false, id: p.id, name: p.name, split: { parts: 4, everyDays: 14 }, plusRate: 0.01,
    rating: { value: p.rating.toFixed(1).replace('.', ','), count: `${n} ${word}`, reviews: 'на сайте «Реморфа»', source: 'Перенесём их при запуске' },
    colors: p.colors.map(id => ({ id, ...COLORS[id] })),
    variants: [{ id: '', short: '', price: p.price, oldPrice: p.oldPrice }],
    photos, still, specs: [{ group: 'Основное', rows }], reviews: [],
    faq: FAQ.filter(([q]) => p.unfold || !/расклад/i.test(q)),
    sticky: `assets/img/${p.img}.jpg`,
  };
}

/* ───────── Контролы ───────── */
export const swatches = (colors, value, { size = 32, wide = 56, label = 'Цвет ткани' } = {}) =>
  `<div class="pp-swatches" role="radiogroup" aria-label="${label}" style="--sz:${size}px;--wide:${wide}px">${colors.map(c =>
    `<button type="button" role="radio" aria-checked="${c.id === value}" aria-label="${c.name}" class="pp-swatch" data-color="${c.id}"><span class="pp-swatch__dot" style="background:${c.hex}"></span></button>`).join('')}</div>`;

const seg = (options, value, label, key) =>
  `<div class="pp-seg" role="radiogroup" aria-label="${label}" data-seg="${key}"><span class="pp-seg__thumb" aria-hidden="true"></span>${options.map(o =>
    `<button type="button" role="radio" aria-checked="${o.id === value}" class="pp-seg__opt pp-t-ui${o.id === value ? ' is-on' : ''}" data-val="${o.id}"><span class="pp-seg__label">${o.label}</span></button>`).join('')}</div>`;

// Цена-счётчик: каждая цифра — колонка 0–9, при смене цены колонки прокручиваются
const rollingInner = value => [...num(value)].map((ch, i, a) => /\d/.test(ch)
  ? `<span class="pp-roll__col"><span class="pp-roll__strip" style="transform:translateY(${-ch}em);transition-delay:${((a.length - i) * 0.025).toFixed(3)}s">${'0123456789'.split('').map(d => `<span>${d}</span>`).join('')}</span></span>`
  : `<span class="pp-roll__sep">${ch}</span>`).join('') + `<span class="pp-roll__sep">${NB}₽</span>`;
const rolling = (value, cls) => `<span class="pp-roll pp-price ${cls}" data-roll-price aria-label="${num(value)} ₽"><span class="pp-roll__chars" aria-hidden="true">${rollingInner(value)}</span></span>`;
function setRolling(el, value) {
  el.setAttribute('aria-label', `${num(value)} ₽`);
  const chars = el.querySelector('.pp-roll__chars');
  const digits = [...num(value)];
  const strips = chars.querySelectorAll('.pp-roll__strip');
  if (strips.length !== digits.filter(c => /\d/.test(c)).length || chars.children.length !== digits.length + 1) { chars.innerHTML = rollingInner(value); return; }
  let k = 0;
  digits.forEach(ch => { if (/\d/.test(ch)) strips[k++].style.transform = `translateY(${-ch}em)`; });
}

const check = '<svg class="pp-buy__check" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.6 3.6 7.4-8.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>';
const buyBtn = (v, size, withOld = true) => `<button type="button" class="pp-buy pp-buy--${size} pp-t-ui" data-buy>
  <span class="pp-buy__glow" aria-hidden="true"></span>
  <span class="pp-buy__label" aria-live="polite"><span class="pp-buy__row">В корзину</span></span>
  <span class="pp-buy__prices">${withOld ? `<s class="pp-buy__old" data-old${v.oldPrice > v.price ? '' : ' hidden'} aria-label="Было ${num(v.oldPrice)} ₽">${num(v.oldPrice)}</s>` : ''}${rolling(v.price, 'pp-buy__price')}</span>
</button>`;

export const plusBadge = value => `<span class="pp-plus-badge"><svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6 3.4v5.2M3.4 6h5.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg><span data-plus>${value}</span></span>`;

// Сплит: «4 платежа по …» раскрывает график — сегодня и дальше раз в две недели
const splitDates = split => Array.from({ length: split.parts }, (_, i) => {
  if (!i) return 'сегодня';
  const d = new Date(); d.setDate(d.getDate() + i * split.everyDays);
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', '');
});
const splitCard = (price, split) => {
  const part = Math.ceil(price / split.parts);
  return `<p class="pp-split__title pp-t-ui">${fmt(part)} × ${split.parts} платежа</p>
    <ol class="pp-split__plan">${splitDates(split).map((d, i) => `<li style="--i:${i}"><span class="pp-split__bar${i ? '' : ' is-now'}"></span><span class="pp-t-caption pp-hero__muted">${d}</span><span class="pp-t-caption">${fmt(part)}</span></li>`).join('')}</ol>
    <p class="pp-t-caption pp-hero__muted pp-split__note">Раз в две недели, первый платеж — при оформлении заказа.</p>`;
};
const splitLine = (price, split) => `<div class="pp-split" data-split>
  <button type="button" class="pp-split__btn pp-t-caption" aria-expanded="false"><img src="assets/img/brands/split.svg" alt="Сплит" width="65" height="16"><span data-split-text>${split.parts} платежа по ${fmt(Math.ceil(price / split.parts))}</span><span class="pp-split__chev">${icon('chevron', 16)}</span></button>
  <div class="pp-split__card" role="dialog" aria-label="График платежей в Сплит" inert>${splitCard(price, split)}</div>
</div>`;

/* ───────── Текстуры для схем: одна система на странице ───────── */
export const TEXTURES = `<svg class="pp-tx" width="0" height="0" aria-hidden="true" focusable="false"><defs>
  <pattern id="tx-rib" width="12" height="2.6" patternUnits="userSpaceOnUse"><rect width="12" height="1.1" y="1.5" fill="rgba(0,0,0,.13)"/><rect width="12" height=".45" y=".35" fill="rgba(255,255,255,.18)"/></pattern>
  <pattern id="tx-rib-v" width="2.6" height="12" patternUnits="userSpaceOnUse"><rect width="1.1" height="12" x="1.5" fill="rgba(0,0,0,.13)"/><rect width=".45" height="12" x=".35" fill="rgba(255,255,255,.18)"/></pattern>
  <pattern id="tx-dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="#27b2f2"/></pattern>
  <pattern id="tx-dots-l" width="1.45" height="1.45" patternUnits="userSpaceOnUse"><circle cx=".72" cy=".72" r=".3" fill="#27b2f2"/></pattern>
  <pattern id="tx-floor" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".7" height="4" fill="rgba(22,22,22,.22)"/></pattern>
  <pattern id="tx-floor-l" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".28" height="1.6" fill="rgba(22,22,22,.22)"/></pattern>
  <pattern id="tx-stripes" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="3" height="6" fill="#ec370f"/><rect x="3" width="3" height="6" fill="#78d3fd"/></pattern>
  <pattern id="tx-film" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="rgba(214,239,252,.55)"/><circle cx="2" cy="2" r=".6" fill="rgba(39,178,242,.55)"/></pattern>
</defs></svg>`;
const chip = (kind, color) => `<svg class="pp-chip" viewBox="0 0 28 18" aria-hidden="true">${{
  fabric: `<rect x="1" y="1" width="26" height="16" rx="8" fill="${color}" data-fabric-fill/><rect x="1" y="1" width="26" height="16" rx="8" fill="url(#tx-rib)"/>`,
  space: '<rect x="1" y="1" width="26" height="16" rx="8" fill="url(#tx-dots)"/>',
  frame: '<rect x="2" y="2" width="24" height="14" rx="7" fill="none" stroke="#161616" stroke-width="1.5"/>',
  dim: '<path d="M3 9h22" stroke="#ec370f" stroke-width="1.25"/><path d="M3 5v8M25 5v8" stroke="#ec370f" stroke-width="1.25"/>',
}[kind]}</svg>`;

/* ───────── Первый экран ───────── */
function ribbon(photos) {
  const items = [...photos, ...photos];
  return `<div class="pp-ribbon" aria-roledescription="лента фотографий"><ul class="pp-ribbon__track">${items.map((p, i) => {
    const dup = i >= photos.length;
    return `<li class="pp-ribbon__item" style="aspect-ratio:${p.w} / ${p.h}"${dup ? ' aria-hidden="true"' : ''}>${p.video
      ? `<video src="${p.video}" poster="${p.src}" muted loop autoplay playsinline preload="metadata"${dup ? '' : ` aria-label="${p.alt}"`}></video>`
      : `<img src="${p.src}" alt="${dup ? '' : p.alt}" draggable="false" loading="${i < 4 ? 'eager' : 'lazy'}">`}</li>`;
  }).join('')}</ul></div>`;
}

function hero(m, s) {
  const v = m.variants[0];
  const c = m.colors[0];
  return `<section class="pp-hero" aria-label="${m.name}">
    <div class="pp-hero__stage">
      ${m.still ? `<div class="pp-still">${m.photos.map(x => `<img src="${x.src}" alt="${x.alt}" width="${x.w}" height="${x.h}">`).join('')}</div>` : ribbon(m.photos)}
      ${m.full ? `<a class="pp-pill pp-hero__3d pp-t-ui" href="#/product/${m.id}#model" data-scroll="model">${icon('cube', 20)} Покрутить в 3D</a>` : ''}
    </div>
    <div class="pp-hero__panel">
      <h1 class="pp-h-l pp-hero__name${m.name.length > 18 ? ' pp-hero__name--long' : ''}">${m.name.replace(/-/g, '‑')}</h1>
      <div class="pp-hero__stack pp-hero__color">
        <span class="pp-t-caption pp-hero__colorname pp-hero__cap" aria-live="polite" data-roll-color><span>${c.name}</span></span>
        <div class="pp-hero__swatches">${swatches(m.colors, c.id)}</div>
      </div>
      <div class="pp-hero__seg">${m.variants.length > 1 ? seg(m.variants.map(x => ({ id: x.id, label: x.short })), v.id, 'Комплектация', 'variant') : ''}</div>
      <div class="pp-hero__stack pp-hero__buy">
        <div class="pp-hero__pay pp-hero__cap">
          ${splitLine(v.price, m.split)}
          <span class="pp-t-caption pp-hero__perk">${plusBadge(Math.floor(v.price * m.plusRate))} баллов Плюса</span>
        </div>
        <div class="pp-hero__buyRow" data-hero-buy>
          <button type="button" class="pp-fav-btn${s.fav ? ' is-on' : ''}" data-pfav aria-pressed="${s.fav}" aria-label="${s.fav ? 'Убрать из избранного' : 'В избранное'}"><span class="pp-fav-btn__in">${icon('heart')}</span></button>
          ${buyBtn(v, 'l')}
        </div>
      </div>
    </div>
  </section>`;
}

/* ───────── Рассказ: блок прилипает, при прокрутке текст слева сменяется ───────── */
function story() {
  const slides = [[TEDDY.story.lead, TEDDY.story.leadRest], [TEDDY.story.soft, TEDDY.story.softRest]];
  const media = TEDDY.storyMedia;
  return `<section class="pp-story pp-story--pinned" data-story>
    <div class="pp-story__pin"><div class="pp-story__duo">
      <div class="pp-story__col">
        <ol class="pp-story__dots" aria-label="Рассказ о диване">${slides.map(([lead], i) => `<li>
          <button type="button" class="pp-story__dot pp-t-caption${i ? '' : ' is-on'}" data-dot="${i}" aria-label="${lead}"${i ? '' : ' aria-current="step"'}>
            <svg viewBox="-6 -6 44 44" aria-hidden="true"><circle cx="16" cy="16" r="20" class="pp-story__ring"/><circle cx="16" cy="16" r="20" class="pp-story__fill" pathLength="1" stroke-dasharray="0 1" transform="rotate(-90 16 16)"/></svg>
            <span aria-hidden="true">${i + 1}</span></button></li>`).join('')}</ol>
        <div class="pp-story__slides">${slides.map(([lead, rest], i) => `<div class="pp-story__slide${i ? ' is-after' : ' is-on'}" data-slide="${i}"${i ? ' aria-hidden="true"' : ''}>${twoTone(lead, rest)}</div>`).join('')}</div>
      </div>
      <div class="pp-photo pp-story__vert" data-fade>${media.video ? `<video src="${media.video}" poster="${media.src}" muted loop autoplay playsinline preload="metadata" aria-label="${media.alt}"></video>` : `<img src="${media.src}" alt="${media.alt}" loading="lazy">`}</div>
    </div></div>
  </section>`;
}

/* ───────── Раскладка: схема сбоку, верхняя часть сиденья откидывается вперёд ───────── */
function unfoldSection() {
  return `<section class="pp-unfold pp-wrap" id="unfold" data-unfold>
    <div class="pp-unfold__head">
      <div>${twoTone('Раскладывается за пару движений.', 'Без механизмов: просто откиньте сиденье вперёд.')}</div>
      ${seg([{ id: 'sofa', label: 'Диван' }, { id: 'bed', label: 'Кровать' }], 'sofa', 'Вид', 'mode')}
    </div>
    <div class="pp-unfold__stage"><svg viewBox="-35 -5 270 105" role="img" aria-label="Диван: глубина 100, высота 65, сиденье на высоте 40 сантиметров"></svg></div>
    <ul class="pp-legend pp-t-caption" data-unfold-legend></ul>
  </section>`;
}
const FLOOR = 80, PIVOT = { x: 100, y: 60 };
function dim(x1, y1, x2, y2, label, fs, vertical) {
  const tick = 2.2, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return `<g><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${vertical
    ? `<line x1="${x1 - tick}" y1="${y1}" x2="${x1 + tick}" y2="${y1}"/><line x1="${x2 - tick}" y1="${y2}" x2="${x2 + tick}" y2="${y2}"/><rect x="${x1 - fs * 1.1}" y="${my - fs * 0.75}" width="${fs * 2.2}" height="${fs * 1.5}" rx="${fs * 0.5}" class="pp-dim__bg"/><text x="${x1}" y="${my}" text-anchor="middle" dominant-baseline="central">${label}</text>`
    : `<line x1="${x1}" y1="${y1 - tick}" x2="${x1}" y2="${y1 + tick}"/><line x1="${x2}" y1="${y2 - tick}" x2="${x2}" y2="${y2 + tick}"/><rect x="${mx - fs * 1.6}" y="${y1 - fs * 0.75}" width="${fs * 3.2}" height="${fs * 1.5}" rx="${fs * 0.5}" class="pp-dim__bg"/><text x="${mx}" y="${y1}" text-anchor="middle" dominant-baseline="central">${label}</text>`}</g>`;
}
const fabricRect = (color, x, y, w, h, r, light = 1) => `<g${light !== 1 ? ` style="filter:brightness(${light})"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" data-fabric-fill/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#tx-rib)"/></g>`;
function unfoldDraw({ t, bump, unit, color, frame }) {
  const dims = TEDDY.dims, f = dims.folded;
  const k = clamp01(t), turn = k * 180, contactY = k > 0.5 ? 40 : 60;
  const squish = 1 - 0.14 * bump, lift = clamp01((k - 0.45) / 0.55);
  const pillowY = 15 + 20 * lift, pillowSquish = 1 - 0.08 * bump * lift;
  const fs = 14 / unit, shift = 50 - 50 * k;
  const showSofa = 1 - clamp01(k * 2), showBed = clamp01((k - 0.6) * 2.5);
  return `<g transform="translate(${shift} 0)">
    <rect x="-60" y="${FLOOR}" width="320" height="4" fill="url(#tx-floor-l)"/><line x1="-60" y1="${FLOOR}" x2="260" y2="${FLOOR}" class="pp-floor-line"/>
    <rect x="2" y="47" width="196" height="11" rx="5.5" fill="url(#tx-dots-l)" opacity="${showBed}"/>
    ${fabricRect(color, 0, 60, 100, 20, 7)}
    <g transform="rotate(${turn} ${PIVOT.x} ${PIVOT.y})"><g transform="translate(50 ${contactY}) scale(${1 + (1 - squish) * 0.4} ${squish}) translate(-50 ${-contactY})">${fabricRect(color, 0, 40, 100, 20, 7, 1.06)}</g></g>
    <g transform="translate(12.5 ${pillowY + 25}) scale(1 ${pillowSquish}) translate(-12.5 ${-(pillowY + 25)})">${fabricRect(color, 0, pillowY, 25, 25, 10, 0.92)}</g>
    ${frame ? '<path class="pp-unfold__frame" d="M16 80 V50 Q16 44 22 44 H78 Q84 44 84 50 V80"/>' : ''}
    <g class="pp-dim" font-size="${fs}" opacity="${showSofa}">${dim(0, FLOOR + 11, 100, FLOOR + 11, f.depth, fs)}${dim(-12, 15, -12, FLOOR, f.height, fs, true)}${dim(112, 40, 112, FLOOR, f.seat, fs, true)}</g>
    <g class="pp-dim" font-size="${fs}" opacity="${showBed}">${dim(0, FLOOR + 11, 200, FLOOR + 11, dims.unfolded.length, fs)}${dim(212, 60, 212, FLOOR, dims.unfolded.height, fs, true)}</g>
  </g>`;
}
const unfoldLegend = (color, frame) => `<li>${chip('fabric', color)}Ткань</li>${frame ? `<li>${chip('frame')}Металлическая рама</li>` : ''}<li>${chip('space')}Спальное место</li><li>${chip('dim')}Размеры в${NB}см, ширина${NB}— ${TEDDY.dims.width} в${NB}обоих видах</li>`;

/* ───────── 3D ───────── */
function stage3d(m) {
  const c = m.colors[0];
  return `<section class="pp-stage" id="model" data-stage>
    <div class="pp-wrap pp-stage__head">${twoTone('Покрутите его.', 'Посмотрите со всех сторон и примерьте у себя в комнате.')}</div>
    <div class="pp-wrap pp-stage__bar">
      ${seg(m.variants.map(x => ({ id: x.id, label: x.short })), m.variants[0].id, 'Комплектация', 'variant')}
      <div class="pp-stage__colors"><span class="pp-t-ui" data-color-name>${c.name}</span>${swatches(m.colors, c.id, { size: 28, wide: 48 })}</div>
      <div class="pp-stage__ar" data-ar-desk hidden>
        <button type="button" class="pp-pill pp-pill--ghost pp-t-ui" aria-expanded="false" data-qr-btn>${icon('ar', 20)} Примерить в комнате</button>
        <div class="pp-qr" role="dialog" aria-label="QR-код для примерки" inert>
          <div class="pp-qr__code"></div>
          <p class="pp-t-caption" data-qr-text>Наведите камеру телефона${NB}— диван появится у${NB}вас в${NB}комнате</p>
          <button type="button" class="pp-icon-btn pp-qr__close" aria-label="Закрыть" data-qr-close>${icon('close', 20)}</button>
        </div>
      </div>
    </div>
    <div class="pp-stage__view" data-stage-view></div>
  </section>`;
}
const viewerHtml = (m, narrow) => `<model-viewer class="pp-viewer" src="assets/models/teddy-sofa.glb" alt="${m.name}, 3D-модель" camera-controls disable-zoom disable-pan touch-action="pan-y" interaction-prompt="none"
  camera-orbit="-32deg 72deg ${narrow ? '96%' : '80%'}" min-camera-orbit="auto 40deg 0m" max-camera-orbit="auto 88deg 150%" field-of-view="26deg" interpolation-decay="120"
  shadow-intensity="0.55" shadow-softness="1" exposure="0.9" environment-image="neutral" tone-mapping="neutral" ar ar-modes="webxr scene-viewer quick-look" ar-placement="floor" ar-scale="fixed">
  <button slot="ar-button" class="pp-pill pp-pill--ghost pp-t-ui pp-ar-button">Примерить у себя в комнате</button></model-viewer>`;

/* ───────── Как приезжает ───────── */
function scene(stage, color) {
  const floor = '<rect x="10" y="103" width="180" height="6" fill="url(#tx-floor)"/><line x1="10" y1="103" x2="190" y2="103" class="pp-floor-line"/>';
  const body = [
    // коробка с фирменной полосатой лентой: диван приезжает сжатым
    `<g class="pp-scene__box"><rect x="60" y="50" width="80" height="53" rx="5" fill="#fff" stroke="rgba(22,22,22,.28)" stroke-width="1"/><path d="M60 62 H140" stroke="rgba(22,22,22,.14)" stroke-width="1"/><rect x="60.5" y="72" width="79" height="12" fill="url(#tx-stripes)"/></g>`,
    `<g>${fabricRect(color, 50, 61, 100, 42, 15)}<g class="pp-scene__film"><rect x="45" y="55" width="110" height="48" rx="18" fill="url(#tx-film)" stroke="#27b2f2" stroke-width="1"/><path d="M58 62 L74 94" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/></g></g>`,
    `<g class="pp-scene__grow">${fabricRect(color, 34, 82, 132, 21, 7)}${fabricRect(color, 34, 61, 132, 21, 7, 1.06)}${fabricRect(color, 34, 33, 32, 29, 11, 0.92)}${fabricRect(color, 68, 36, 30, 26, 10, 0.96)}</g>`,
  ][stage];
  return `<svg class="pp-scene" viewBox="0 0 200 120" aria-hidden="true" data-scene>${floor}${body}</svg>`;
}
export const arrives = color => `<section class="pp-arrives pp-wrap">
  <div class="pp-sec__head">${twoTone('Никакой сборки.', 'Диван приезжает сжатым и раскрывается дома сам.')}</div>
  <ol class="pp-arrives__list">${TEDDY.arrives.map((s, i) => `<li class="pp-arrives__item">${scene(i, color)}<h3 class="pp-h-s">${s.title}</h3><p class="pp-arrives__text">${bind(s.text)}</p></li>`).join('')}</ol>
</section>`;

/* ───────── Ткань ───────── */
const fabric = m => `<section class="pp-fabric pp-wrap">
  <div class="pp-sec__head">${twoTone(TEDDY.fabric.title, TEDDY.fabric.rest)}</div>
  <div class="pp-sec__body">
    <div class="pp-sec__aside pp-fabric__pick">
      <p class="pp-t-caption pp-fabric__label"><span class="pp-hero__muted">Цвет</span><span class="pp-fabric__name" data-roll-fabric><span>${m.colors[0].name}</span></span></p>
      ${swatches(m.colors, m.colors[0].id)}
      <p class="pp-t-caption pp-hero__muted pp-fabric__note">Цвет меняется у${NB}всего дивана: на${NB}первом экране, в${NB}3D и${NB}на${NB}схеме. Оттенки приблизительные.</p>
    </div>
    <div class="pp-fabric__img" data-fade><img src="${TEDDY.fabric.img}" alt="Велюр терапи крупным планом, цвет «${m.colors[0].name}»" loading="lazy"><span class="pp-fabric__tint" style="background-color:${m.colors[0].hex}"></span></div>
  </div>
</section>`;

/* ───────── Характеристики ───────── */
function plan(color) {
  const d = TEDDY.dims, w = 200, D = d.folded.depth, L = d.unfolded.length;
  return `<figure class="pp-plan"><svg viewBox="0 0 250 250" role="img" aria-label="Вид сверху: сложенный ${w} на ${D} см, разложенный ${w} на ${L} см">
    <rect x="20" y="20" width="${w}" height="${L}" rx="8" fill="url(#tx-dots)" opacity=".8"/>
    <rect x="20" y="20" width="${w}" height="${D}" rx="8" fill="${color}" data-fabric-fill/><rect x="20" y="20" width="${w}" height="${D}" rx="8" fill="url(#tx-rib-v)"/>
    <g class="pp-dim">
      <line x1="20" y1="9" x2="${20 + w}" y2="9"/><line x1="20" y1="6" x2="20" y2="12"/><line x1="${20 + w}" y1="6" x2="${20 + w}" y2="12"/>
      <line x1="234" y1="20" x2="234" y2="${20 + D}"/><line x1="231" y1="20" x2="237" y2="20"/><line x1="231" y1="${20 + D}" x2="237" y2="${20 + D}"/>
      <line x1="234" y1="${20 + D}" x2="234" y2="${20 + L}"/><line x1="231" y1="${20 + L}" x2="237" y2="${20 + L}"/>
      <rect x="105" y="2.5" width="30" height="13" rx="5" class="pp-dim__bg"/><text x="120" y="9" text-anchor="middle" dominant-baseline="central">${w}</text>
      <rect x="222" y="${20 + D / 2 - 6.5}" width="24" height="13" rx="5" class="pp-dim__bg"/><text x="234" y="${20 + D / 2}" text-anchor="middle" dominant-baseline="central">${D}</text>
      <rect x="222" y="${20 + D * 1.5 - 6.5}" width="24" height="13" rx="5" class="pp-dim__bg"/><text x="234" y="${20 + D * 1.5}" text-anchor="middle" dominant-baseline="central">${L - D}</text>
    </g></svg>
    <figcaption class="pp-legend pp-t-caption"><span>${chip('fabric', color)}Сложенный, ${w}${NB}×${NB}${D}</span><span>${chip('space')}Разложенный, ${w}${NB}×${NB}${L}</span></figcaption>
  </figure>`;
}
function specGroups(m, frame, wide) {
  const groups = m.specs.map(g => (g.group === 'Устройство' && frame ? { ...g, rows: [...g.rows, ['Рама', 'Металлическая, по бокам']] } : g));
  return groups.map((g, i) => {
    const rows = `<dl class="pp-specs__rows">${g.rows.map(([k, v]) => `<div class="pp-specs__row"><dt>${k}</dt><dd>${nbsp(v)}</dd></div>`).join('')}</dl>`;
    // На телефоне группы сворачиваются: открыта первая, остальные по нажатию
    return wide ? `<div class="pp-specs__group"><h3 class="pp-specs__name">${g.group}</h3>${rows}</div>`
      : `<details class="pp-specs__group pp-specs__group--fold"${i ? '' : ' open'}><summary class="pp-specs__name">${g.group}${icon('plus', 20)}</summary>${rows}</details>`;
  }).join('');
}
const specs = (m, wide) => `<section class="pp-specs pp-wrap" id="specs">
  <div class="pp-sec__head"><h2 class="pp-h-l">Характеристики</h2></div>
  <div class="pp-sec__body">
    <div class="pp-sec__aside">${m.full ? plan(m.colors[0].hex) : ''}</div>
    <div class="pp-sec__main pp-specs__groups" data-specs>${specGroups(m, m.full, wide)}</div>
  </div>
</section>`;

/* ───────── Отзывы ───────── */
const reviewsSec = m => `<section class="pp-reviews pp-wrap" id="reviews">
  <div class="pp-sec__head"><h2 class="pp-h-l">Отзывы</h2></div>
  <div class="pp-sec__body">
    <div class="pp-sec__aside pp-reviews__score">
      <p class="pp-h-l pp-reviews__big">${m.rating.value}</p>
      <div class="pp-reviews__stars" aria-label="5 из 5">${star(18).repeat(5)}</div>
      <p class="pp-t-caption pp-hero__muted">${m.rating.count} · ${m.rating.reviews}<br>${m.rating.source}</p>
    </div>
    <div class="pp-sec__main pp-reviews__list">${m.reviews.map(r => `<div class="pp-review">
      <div class="pp-review__top"><div class="pp-review__stars" aria-label="${r.stars} из 5">${star(14).repeat(r.stars)}</div>
        <span class="pp-review__src" title="Отзыв с Ozon"><img src="assets/img/brands/ozon.svg" alt="Ozon" width="56" height="12"></span></div>
      <p class="pp-review__text">${r.text}</p>
      <p class="pp-t-caption pp-hero__muted">${r.name} · ${r.date}</p></div>`).join('')}</div>
  </div>
</section>`;

/* ───────── Вопросы ───────── */
export const faqSec = m => `<section class="pp-faq pp-wrap" id="faq">
  <div class="pp-sec__head"><h2 class="pp-h-l pp-twotone">Вопросы и ответы.<br><span class="pp-twotone__rest">Если чего‑то нет${NB}—<br><a class="pp-twotone__link" href="#chat" data-chat>напишите нам</a>.</span></h2></div>
  <div class="pp-sec__body"><div class="pp-sec__main pp-faq__list">${m.faq.map(([q, a], i) => `<div class="pp-qa${i ? '' : ' is-open'}">
    <button type="button" class="pp-qa__q" aria-expanded="${!i}"><span class="pp-h-s">${q}</span><span class="pp-qa__icon">${icon('plus', 20)}</span></button>
    <div class="pp-qa__a"><div><p>${a}</p></div></div></div>`).join('')}</div></div>
</section>`;

/* ───────── Островок покупки ───────── */
const sticky = m => `<div class="pp-sticky" data-sticky inert>
  <img class="pp-sticky__img" src="${m.sticky}" alt="" data-sticky-img>
  <div class="pp-sticky__info"><span class="pp-t-ui">${m.name}</span>
    <span class="pp-t-caption pp-sticky__color"><i data-sticky-dot style="background:${m.colors[0].hex}"></i><span data-color-name>${m.colors[0].name}</span></span>
    ${rolling(m.variants[0].price, 'pp-t-caption pp-sticky__price')}</div>
  ${buyBtn(m.variants[0], 'm', false)}
</div>`;

export function renderPdp(p, { isFav }) {
  const m = model(p);
  const wide = matchMedia('(min-width: 761px)').matches;
  const s = { fav: isFav };
  return `<div class="pp" data-pdp>${TEXTURES}
    ${hero(m, s)}
    ${m.full ? story() + unfoldSection() + stage3d(m) + arrives(m.colors[0].hex) + fabric(m) : ''}
    ${specs(m, wide)}
    ${m.full ? reviewsSec(m) : reviewsSec({ ...m, reviews: [] })}
    ${faqSec(m)}
    ${sticky(m)}
  </div>`;
}

/* ───────── Движение: твин по кривой Безье и пружина ───────── */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t, dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => { let t = x; for (let i = 0; i < 8; i++) { const e = sx(t) - x; const d = dx(t); if (Math.abs(e) < 1e-5 || !d) break; t -= e / d; } return sy(clamp01(t)); };
}
function tween(from, to, duration, ease, onUpdate) {
  let raf, stop = false, start;
  const done = new Promise(res => {
    const f = now => { if (stop) return res(false); start ??= now; const k = clamp01((now - start) / (duration * 1000)); onUpdate(from + (to - from) * ease(k)); if (k < 1) raf = requestAnimationFrame(f); else res(true); };
    raf = requestAnimationFrame(f);
  });
  return { done, stop() { stop = true; cancelAnimationFrame(raf); } };
}
function spring(from, to, { stiffness, damping, mass = 1 }, onUpdate) {
  let raf, stop = false, x = from, v = 0, last;
  const done = new Promise(res => {
    const f = now => {
      if (stop) return res(false);
      const dt = Math.min((now - (last ?? now)) / 1000, 0.032); last = now;
      for (let i = 0; i < 4; i++) { const a = (-stiffness * (x - to) - damping * v) / mass; v += a * dt / 4; x += v * dt / 4; }
      onUpdate(x);
      if (Math.abs(v) < 0.001 && Math.abs(x - to) < 0.001) { onUpdate(to); return res(true); }
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  });
  return { done, stop() { stop = true; cancelAnimationFrame(raf); } };
}

// Смена содержимого в одном месте: старое уходит полностью (0,14 с), потом появляется новое (0,3 с)
function roll(el, html) {
  if (!el || el.dataset.now === html) return;
  el.dataset.now = html;
  const gen = (el._gen = (el._gen || 0) + 1);
  const put = () => { if (gen !== el._gen) return; const n = document.createElement('span'); n.innerHTML = html; if (!reduced()) n.className = 'pp-roll-in'; el.replaceChildren(n); };
  const old = el.firstElementChild;
  if (!old || reduced()) return put();
  old.className = 'pp-roll-out';
  setTimeout(put, 140);
}

// Голубая обводка фокуса — только при работе с клавиатуры
const root = document.documentElement;
addEventListener('pointerdown', () => { root.dataset.input = 'pointer'; }, true);
addEventListener('keydown', e => { if (e.key === 'Tab' || e.key.startsWith('Arrow') || e.key === 'Enter' || e.key === ' ') root.dataset.input = 'key'; }, true);

/* ───────── Поведение ───────── */
export function bindQa(box, on) {
  const qas = [...box.querySelectorAll('.pp-qa')];
  qas.forEach(qa => on(qa.querySelector('.pp-qa__q'), 'click', () => {
    const wasOpen = qa.classList.contains('is-open');
    const other = qas.some(x => x !== qa && x.classList.contains('is-open'));
    qas.forEach(x => { x.classList.remove('is-open', 'is-after'); x.querySelector('.pp-qa__q').setAttribute('aria-expanded', false); });
    if (!wasOpen) { qa.classList.add('is-open'); qa.classList.toggle('is-after', other); qa.querySelector('.pp-qa__q').setAttribute('aria-expanded', true); }
  }));
}
export function bindScenes(box, observe) {
  box.querySelectorAll('[data-scene]').forEach(sc => {
    if (reduced()) { sc.classList.add('is-in', 'is-still'); return; }
    // Сцена играет, когда верх доходит до середины экрана; сбрасывается, только когда ушла целиком ниже экрана (сброс не виден)
    observe(sc, ([e]) => { if (e.isIntersecting) sc.classList.add('is-in'); }, { rootMargin: '0px 0px -50% 0px' });
    observe(sc, ([e]) => { if (!e.isIntersecting && e.boundingClientRect.top > 0) sc.classList.remove('is-in'); });
  });
}

export function bindPdp(p, api) {
  const m = model(p);
  const box = document.querySelector('[data-pdp]');
  if (!box) return;
  const off = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); };
  const observe = (el, cb, opts) => { if (!el) return; const io = new IntersectionObserver(cb, opts); io.observe(el); off.push(() => io.disconnect()); return io; };
  const st = { color: m.colors[0].id, variant: m.variants[0].id, preview: null };
  const color = (id = st.color) => m.colors.find(c => c.id === id);
  const variant = () => m.variants.find(v => v.id === st.variant);
  const listeners = { color: [], variant: [] };

  // Капсула выбора: белая подложка перетекает к выбранному пункту
  const segs = [...box.querySelectorAll('[data-seg]')];
  const placeThumb = (sg, animate) => {
    const sel = sg.querySelector('.pp-seg__opt.is-on'), th = sg.querySelector('.pp-seg__thumb');
    if (!sel) return;
    if (!animate) th.classList.remove('is-ready');
    th.style.width = sel.offsetWidth + 'px'; th.style.height = sel.offsetHeight + 'px';
    th.style.transform = `translate(${sel.offsetLeft}px, ${sel.offsetTop}px)`;
    if (!animate) requestAnimationFrame(() => th.classList.add('is-ready'));
  };
  const setSeg = (sg, val, animate = true) => {
    sg.querySelectorAll('.pp-seg__opt').forEach(b => { const o = b.dataset.val === val; b.classList.toggle('is-on', o); b.setAttribute('aria-checked', o); });
    placeThumb(sg, animate);
  };
  segs.forEach(sg => {
    placeThumb(sg, false);
    const ro = new ResizeObserver(() => placeThumb(sg, false)); ro.observe(sg); off.push(() => ro.disconnect());
  });
  document.fonts?.ready.then(() => segs.forEach(sg => placeThumb(sg, false)));

  // Образцы ткани: выбор общий для всей страницы, наведение подсказывает цвет
  const setColor = id => {
    st.color = id;
    box.querySelectorAll('.pp-swatches').forEach(g => g.querySelectorAll('.pp-swatch').forEach(b => b.setAttribute('aria-checked', b.dataset.color === id)));
    listeners.color.forEach(f => f());
  };
  const showName = () => {
    const c = color(st.preview || st.color);
    roll(box.querySelector('[data-roll-color]'), c.name);
  };
  box.querySelectorAll('.pp-swatches').forEach(g => {
    const scope = g.closest('.pp-hero') ? 'hero' : g.closest('.pp-fabric') ? 'fabric' : 'stage';
    g.querySelectorAll('.pp-swatch').forEach(b => {
      on(b, 'click', () => setColor(b.dataset.color));
      if (scope === 'stage') return;
      const prev = id => { if (scope === 'hero') { st.preview = id; showName(); } else fabricPreview(id); };
      on(b, 'pointerenter', () => prev(b.dataset.color));
      on(b, 'focus', () => prev(b.dataset.color));
      on(b, 'blur', () => prev(null));
    });
    if (scope !== 'stage') on(g, 'pointerleave', () => (scope === 'hero' ? (st.preview = null, showName()) : fabricPreview(null)));
  });
  listeners.color.push(showName, () => {
    const c = color();
    box.querySelectorAll('[data-color-name]').forEach(e => { e.textContent = c.name; });
    box.querySelector('[data-sticky-dot]').style.background = c.hex;
    box.querySelectorAll('[data-fabric-fill]').forEach(e => e.setAttribute('fill', c.hex));
  });

  if (m.full) {
    const stickyPhoto = () => { box.querySelector('[data-sticky-img]').src = TEDDY.thumb(st.color, st.variant); };
    listeners.color.push(stickyPhoto); listeners.variant.push(stickyPhoto);
  }

  // Комплектация: цены прокручиваются, график Сплита и баллы пересчитываются
  const setVariant = id => {
    if (st.variant === id) return;
    st.variant = id;
    segs.filter(x => x.dataset.seg === 'variant').forEach(x => setSeg(x, st.variant));
    listeners.variant.forEach(f => f());
  };
  segs.filter(sg => sg.dataset.seg === 'variant').forEach(sg => sg.querySelectorAll('.pp-seg__opt').forEach(b => on(b, 'click', () => setVariant(b.dataset.val))));
  listeners.variant.push(() => {
    const v = variant();
    box.querySelectorAll('[data-roll-price]').forEach(e => setRolling(e, v.price));
    box.querySelectorAll('[data-old]').forEach(e => { e.textContent = num(v.oldPrice); e.setAttribute('aria-label', `Было ${num(v.oldPrice)} ₽`); e.hidden = !(v.oldPrice > v.price); });
    box.querySelector('[data-split-text]').textContent = `${m.split.parts} платежа по ${fmt(Math.ceil(v.price / m.split.parts))}`;
    box.querySelector('.pp-split__card').innerHTML = splitCard(v.price, m.split);
    box.querySelector('[data-plus]').textContent = Math.floor(v.price * m.plusRate);
  });

  // Лента фото: сама плывёт влево. Мышью её тянут и бросают, на телефоне листает родная прокрутка браузера
  if (!m.still) (() => {
    const rb = box.querySelector('.pp-ribbon'), track = rb.querySelector('.pp-ribbon__track');
    const DRIFT = 28, FRICTION = 0.92;
    const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
    const base = [...track.children].slice(0, track.children.length / 2);
    let copies = 2, x = 0, vel = 0, drag = null, set = 0, raf = 0, last = 0, visible = true, held = false;
    const wrap = v => (set ? ((v % set) - set) % set : v);
    const draw = () => { track.style.transform = x ? `translate3d(${x}px,0,0)` : ''; };
    // Длину круга меряем по самим фото: scrollWidth в Safari считает картинки в исходном размере и врёт в разы.
    // Повторов столько, чтобы лента не кончилась ни на широком мониторе, ни при сильном свайпе
    const measure = () => {
      const was = set;
      set = track.children[base.length].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
      if (was && set) { const k = set / was; x *= k; if (drag) drag.from *= k; }
      const need = set ? Math.ceil(rb.clientWidth / set) + (touch ? 4 : 1) : copies;
      while (copies < need) { base.forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.append(c); }); copies++; }
    };
    const tick = now => {
      const dt = Math.min(now - (last || now), 64) / 1000; last = now;
      if (!drag && !held) {
        vel *= Math.pow(FRICTION, dt * 60); if (Math.abs(vel) < 1) vel = 0;
        x = wrap(x + ((reduced() ? 0 : -DRIFT) + vel) * dt); draw();
      }
      raf = visible && !held ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!raf && !held) { last = 0; raf = requestAnimationFrame(tick); } };
    measure();
    observe(rb, ([e]) => { visible = e.isIntersecting; if (visible) start(); });
    off.push(() => cancelAnimationFrame(raf));
    // Высота ленты меняется и без поворота: догрузился шрифт, спряталась адресная строка
    let resized = measure;
    const size = new ResizeObserver(() => resized()); size.observe(rb); off.push(() => size.disconnect());

    if (touch) {
      rb.classList.add('is-native');
      // Держимся в третьем повторе: с каждой стороны по два круга запаса, до края не долистать
      const home = () => { if (!set) return; const at = rb.scrollLeft, to = 2 * set + (((at % set) + set) % set); if (Math.abs(to - at) > 1) rb.scrollLeft = to; };
      let finger = false, from = 0, idle = 0;
      const settle = () => {
        clearTimeout(idle);
        idle = setTimeout(() => {
          if (finger) return;
          home();
          // Листали вбок: лента остаётся на выбранном фото. Просто коснулись или крутили страницу: плывёт дальше
          if (held && Math.abs(((rb.scrollLeft - from) % set)) < 8) { held = false; start(); }
        }, 160);
      };
      home();
      on(rb, 'touchstart', () => {
        finger = true; clearTimeout(idle);
        if (!held || x) { held = true; const shift = -x; x = 0; vel = 0; draw(); rb.scrollLeft += shift; }
        home(); // листают очередями: каждый раз начинаем подальше от края
        from = rb.scrollLeft;
      }, { passive: true });
      ['touchend', 'touchcancel'].forEach(ev => on(rb, ev, () => { finger = false; settle(); }, { passive: true }));
      on(rb, 'scroll', () => { if (held) settle(); }, { passive: true });
      resized = () => { const k = set; measure(); if (k && set && k !== set) { rb.scrollLeft *= set / k; from *= set / k; } if (!finger) home(); };
      off.push(() => clearTimeout(idle));
      start();
      return;
    }

    start();
    on(rb, 'pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; drag = { start: e.clientX, from: x, last: e.clientX, t: performance.now(), moved: false }; vel = 0; });
    on(rb, 'pointermove', e => {
      const d = drag; if (!d) return;
      const dx = e.clientX - d.start;
      if (!d.moved && Math.abs(dx) > 4) { d.moved = true; rb.classList.add('is-grabbing'); rb.setPointerCapture?.(e.pointerId); }
      if (!d.moved) return;
      const now = performance.now();
      vel = vel * 0.6 + ((e.clientX - d.last) / Math.max(now - d.t, 1)) * 1000 * 0.4;
      d.last = e.clientX; d.t = now; x = wrap(d.from + dx); draw();
    });
    // Придержали и отпустили: лента не улетает по старой скорости
    const up = () => { if (!drag) return; if (performance.now() - drag.t > 80) vel = 0; drag = null; rb.classList.remove('is-grabbing'); };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => on(rb, ev, up));
    // Тачпад: два пальца вбок листают ленту, а не уводят браузер на прошлую страницу
    on(rb, 'wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); vel = 0; x = wrap(x - e.deltaX); draw(); }, { passive: false });
  })();

  // Сплит: строка раскрывает график; закрывается повторным нажатием, кликом мимо и Esc
  const split = box.querySelector('[data-split]');
  const splitBtn = split.querySelector('.pp-split__btn'), splitCardEl = split.querySelector('.pp-split__card');
  const setSplit = open => { split.classList.toggle('is-open', open); splitBtn.setAttribute('aria-expanded', open); splitCardEl.inert = !open; };
  on(splitBtn, 'click', () => setSplit(!split.classList.contains('is-open')));
  on(document, 'pointerdown', e => { if (!split.contains(e.target)) setSplit(false); });
  on(document, 'keydown', e => { if (e.key === 'Escape') setSplit(false); });

  // Избранное
  const favBtn = box.querySelector('[data-pfav]');
  on(favBtn, 'click', () => {
    const now = api.toggleFav(p.id);
    favBtn.classList.toggle('is-on', now); favBtn.setAttribute('aria-pressed', now);
    favBtn.setAttribute('aria-label', now ? 'Убрать из избранного' : 'В избранное');
    if (now && !reduced()) { favBtn.classList.remove('is-pop'); void favBtn.offsetWidth; favBtn.classList.add('is-pop'); }
  });

  // Кнопка покупки: блик за курсором, подпись прокручивается в «✓ В корзине», затем выезжает корзина
  box.querySelectorAll('[data-buy]').forEach(b => {
    on(b, 'pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', `${e.clientX - r.left}px`); b.style.setProperty('--y', `${e.clientY - r.top}px`); });
    on(b, 'click', () => {
      api.addToCart(p.id, st.color, st.variant || undefined);
      const label = b.querySelector('.pp-buy__label');
      roll(label, `<span class="pp-buy__row">${check}В корзине</span>`);
      clearTimeout(b._t); b._t = setTimeout(() => roll(label, '<span class="pp-buy__row">В корзину</span>'), 2200);
      clearTimeout(b._o); b._o = setTimeout(() => api.openDrawer(b), 280);
    });
    off.push(() => { clearTimeout(b._t); clearTimeout(b._o); });
  });

  // Островок покупки: всплывает, когда кнопка первого экрана ушла вверх, прячется у подвала
  const stickyEl = box.querySelector('[data-sticky]'), heroBuy = box.querySelector('[data-hero-buy]');
  let heroGone = false, footIn = false, heroIn = true;
  const applySticky = () => {
    const show = heroGone && !footIn;
    stickyEl.classList.toggle('is-on', show); stickyEl.inert = !show;
    document.body.classList.toggle('has-sticky', show);
    document.body.classList.toggle('pdp-hero-in', heroIn);
  };
  let sraf = 0;
  const checkHero = () => { sraf = 0; const r = heroBuy.getBoundingClientRect(); heroGone = r.bottom < 0; heroIn = r.top < innerHeight && r.bottom > 0; applySticky(); };
  const onScrollHero = () => { if (!sraf) sraf = requestAnimationFrame(checkHero); };
  on(window, 'scroll', onScrollHero, { passive: true }); on(window, 'resize', onScrollHero);
  observe(document.querySelector('.foot'), ([e]) => { footIn = e.isIntersecting; applySticky(); }, { rootMargin: '0px 0px -80px 0px' });
  checkHero();
  off.push(() => { cancelAnimationFrame(sraf); document.body.classList.remove('has-sticky', 'pdp-hero-in'); });

  // Мягкое проявление крупных кадров
  box.querySelectorAll('[data-fade]').forEach(el => {
    if (reduced()) return;
    el.classList.add('pp-fade');
    observe(el, ([e], io) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
  });

  // Характеристики: на телефоне группы сворачиваются
  const mq = matchMedia('(min-width: 761px)');
  const drawSpecs = () => { box.querySelector('[data-specs]').innerHTML = specGroups(m, m.full && st.variant === 'frame', mq.matches); };
  on(mq, 'change', drawSpecs);
  if (m.full) listeners.variant.push(drawSpecs);

  // Вопросы: открыт первый; если открыли другой — новый ждёт, пока прежний закроется
  bindQa(box, on);

  if (m.full) bindFull();
  // Цвет и комплектация из ссылки (QR с компьютера). Берём только те, что есть у товара
  const fromUrl = new URLSearchParams(location.hash.split('?')[1]);
  if (m.variants.some(v => v.id === fromUrl.get('v'))) setVariant(fromUrl.get('v'));
  if (m.colors.some(c => c.id === fromUrl.get('c')) && fromUrl.get('c') !== st.color) setColor(fromUrl.get('c'));
  api.cleanup(() => off.forEach(f => f()));

  function fabricPreview(id) {
    const c = color(id || st.color);
    roll(box.querySelector('[data-roll-fabric]'), c.name);
    box.querySelector('.pp-fabric__tint').style.backgroundColor = c.hex;
    box.querySelector('.pp-fabric__img img').alt = `Велюр терапи крупным планом, цвет «${c.name}»`;
  }

  function bindFull() {
    listeners.color.push(() => fabricPreview(null));

    // Рассказ
    const storyEl = box.querySelector('[data-story]');
    const dots = [...storyEl.querySelectorAll('[data-dot]')], slides = [...storyEl.querySelectorAll('[data-slide]')], fills = dots.map(d => d.querySelector('.pp-story__fill'));
    let step = 0;
    const progress = () => { const r = storyEl.getBoundingClientRect(); return clamp01(-r.top / Math.max(storyEl.offsetHeight - innerHeight, 1)); };
    const onStory = () => {
      const pr = progress();
      fills[0].setAttribute('stroke-dasharray', `${clamp01(pr / 0.5)} 1`);
      fills[1].setAttribute('stroke-dasharray', `${clamp01((pr - 0.5) / 0.5)} 1`);
      const s = pr < 0.5 ? 0 : 1;
      if (s === step) return;
      step = s;
      dots.forEach((d, i) => { d.classList.toggle('is-on', i === s); i === s ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'); });
      slides.forEach((sl, i) => { sl.classList.toggle('is-on', i === s); sl.classList.toggle('is-before', i < s); sl.classList.toggle('is-after', i > s); sl.setAttribute('aria-hidden', i !== s); });
    };
    on(window, 'scroll', onStory, { passive: true }); onStory();
    const AT = [0, 0.56];
    dots.forEach((d, i) => on(d, 'click', () => {
      const top = storyEl.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (storyEl.offsetHeight - innerHeight) * AT[i] + 1, behavior: reduced() ? 'auto' : 'smooth' });
    }));

    // Раскладка
    const uf = box.querySelector('[data-unfold]'), svg = uf.querySelector('svg'), legend = uf.querySelector('[data-unfold-legend]');
    const ufSeg = uf.querySelector('[data-seg="mode"]'), ufStage = uf.querySelector('.pp-unfold__stage');
    const u = { t: 0, bump: 0, unit: 3, mode: 'sofa', anims: [] };
    const draw = () => { svg.innerHTML = unfoldDraw({ ...u, color: color().hex, frame: st.variant === 'frame' }); };
    const drawLegend = () => { legend.innerHTML = unfoldLegend(color().hex, st.variant === 'frame'); };
    const ro = new ResizeObserver(([e]) => { u.unit = e.contentRect.width / 270 || 3; draw(); }); ro.observe(ufStage); off.push(() => ro.disconnect());
    const setMode = mode => {
      if (u.mode === mode) return;
      u.mode = mode; setSeg(ufSeg, mode);
      svg.setAttribute('aria-label', mode === 'bed' ? 'Кровать: 200 на 200 сантиметров, высота 20' : 'Диван: глубина 100, высота 65, сиденье на высоте 40 сантиметров');
      u.anims.forEach(a => a.stop()); u.anims = [];
      const to = mode === 'bed' ? 1 : 0;
      if (reduced()) { u.t = to; draw(); return; }
      const from = u.t, lift = from + (to - from) * 0.14;
      const a1 = tween(from, lift, 0.42, bezier(0.3, 0, 0.35, 1), v => { u.t = v; draw(); }); u.anims.push(a1);
      a1.done.then(okk => {
        if (!okk) return;
        const a2 = tween(lift, to, 0.5, bezier(0.6, 0, 0.95, 0.5), v => { u.t = v; draw(); }); u.anims.push(a2);
        return a2.done;
      }).then(okk => {
        if (!okk) return;
        u.anims.push(spring(1, 0, { stiffness: 360, damping: 9 }, v => { u.bump = v; draw(); }));
      });
    };
    off.push(() => u.anims.forEach(a => a.stop()));
    ufSeg.querySelectorAll('.pp-seg__opt').forEach(b => on(b, 'click', () => setMode(b.dataset.val)));
    let ufTimer;
    // Скролл вниз к блоку — кровать, блок ушёл ниже экрана — снова диван; ушёл вверх — не трогаем
    observe(ufStage, ([e]) => {
      clearTimeout(ufTimer);
      const m = e.isIntersecting ? 'bed' : e.boundingClientRect.top > 0 ? 'sofa' : null;
      if (m) ufTimer = setTimeout(() => setMode(m), m === 'bed' ? 600 : 300); // delay debounces jitter at the trigger line
    }, { rootMargin: '0px 0px -25% 0px' });
    off.push(() => clearTimeout(ufTimer));
    draw(); drawLegend();
    listeners.color.push(draw, drawLegend); listeners.variant.push(draw, drawLegend);

    // Как приезжает: сцены оживают при появлении
    bindScenes(box, observe);

    // 3D: модель грузим за полтора экрана до блока, раскрываем на глазах
    const stageEl = box.querySelector('[data-stage]'), view = stageEl.querySelector('[data-stage-view]');
    const arDesk = stageEl.querySelector('[data-ar-desk]');
    const desktop = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (desktop) arDesk.hidden = false;
    let mv = null, arEntry = null, loaded = false, shown = color().hex, frameOn = st.variant === 'frame';
    const mvAnims = [];
    const fabricMat = () => mv?.model?.materials.find(x => x.name === 'fabric');
    const frameMat = () => mv?.model?.materials.find(x => x.name === 'frame');
    const setFrame = (visible, instant) => {
      const mat = frameMat(); if (!mat) return;
      mat.setAlphaMode('BLEND');
      const [r, g, b, a] = mat.pbrMetallicRoughness.baseColorFactor;
      const to = visible ? 1 : 0;
      if (instant) { mat.pbrMetallicRoughness.setBaseColorFactor([r, g, b, to]); return; }
      mvAnims.push(tween(a, to, 0.4, bezier(0.32, 0.72, 0, 1), x => mat.pbrMetallicRoughness.setBaseColorFactor([r, g, b, x])));
    };
    const inflate = from => { if (!mv) return; mvAnims.push(spring(from, 1, { stiffness: 170, damping: 11 }, t => { const xz = 0.86 + 0.14 * t; mv.scale = `${xz} ${t} ${xz}`; })); };
    // Ошибка model-viewer 4.4.0: при смене scale он обновляет сцену примерки, даже когда она не запущена, и падает.
    // Обновляем сцену примерки, только когда она открыта. Проверить и убрать после обновления model-viewer.
    const guardArUpdate = el => {
      for (let pr = el; pr; pr = Object.getPrototypeOf(pr)) {
        const sym = Object.getOwnPropertySymbols(pr).find(s => s.description === 'renderer');
        if (!sym) continue;
        const ar = el[sym]?.arRenderer;
        if (ar && !ar.__guarded) { const orig = ar.onUpdateScene; ar.onUpdateScene = () => { if (ar.isPresenting) orig.call(ar); }; ar.__guarded = true; }
        return;
      }
    };
    const mount = () => {
      view.innerHTML = viewerHtml(m, matchMedia('(max-width: 860px)').matches);
      mv = view.querySelector('model-viewer');
      customElements.whenDefined('model-viewer').then(() => guardArUpdate(mv));
      on(mv, 'load', () => {
        fabricMat()?.pbrMetallicRoughness.setBaseColorFactor(color().hex); shown = color().hex;
        setFrame(st.variant === 'frame', true); frameOn = st.variant === 'frame';
        loaded = true; mv.classList.add('is-loaded');
        if (!desktop) arDesk.hidden = !!mv.canActivateAR || !!arEntry;
        arEntry?.();
        if (reduced()) return;
        mv.scale = '0.86 0.25 0.86';
        observe(mv, ([e], io) => { if (e.isIntersecting) { io.disconnect(); inflate(0.25); } }, { threshold: 0.4 });
      });
      on(mv, 'ar-status', e => { if (e.detail.status === 'failed') api.showQR(); });
      on(mv, 'error', () => { view.classList.add('is-failed'); api.toast('3D не загрузилось'); });
    };
    observe(stageEl, ([e], io) => { if (e.isIntersecting) { io.disconnect(); mount(); } }, { rootMargin: '150% 0px 150% 0px' });
    off.push(() => mvAnims.forEach(a => a.stop()));
    listeners.color.push(() => {
      if (!loaded || color().hex === shown) return;
      const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
      const from = hex(shown), to = hex(color().hex); shown = color().hex;
      const toHex = rgb => '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
      mvAnims.push(tween(0, 1, 0.45, bezier(0.32, 0.72, 0, 1), t => fabricMat()?.pbrMetallicRoughness.setBaseColorFactor(toHex(from.map((f, i) => f + (to[i] - f) * t)))));
      if (!reduced()) inflate(0.93);
    });
    listeners.variant.push(() => {
      const fr = st.variant === 'frame';
      if (!loaded || fr === frameOn) return;
      frameOn = fr; setFrame(fr, reduced()); if (!reduced()) inflate(0.95);
    });

    // С компьютера примерки нет — QR-код: наведите камеру телефона, откроется эта карточка с 3D
    const qrBtn = stageEl.querySelector('[data-qr-btn]'), qr = stageEl.querySelector('.pp-qr');
    const setQr = open => {
      qr.classList.toggle('is-open', open); qr.inert = !open; qrBtn.setAttribute('aria-expanded', open);
      if (open) drawQr();
    };
    const drawQr = () => {
      const t = api.qrTarget({ c: st.color, v: st.variant });
      const code = qr.querySelector('.pp-qr__code'), text = qr.querySelector('[data-qr-text]');
      code.replaceChildren();
      if (t.local && !t.publicUrl) {
        text.textContent = 'Сайт открыт с локального адреса, телефон его не откроет. QR заработает на опубликованном адресе по https.';
      } else if (window.qrcode) {
        const q = window.qrcode(0, 'M'); q.addData(t.url); q.make();
        const im = document.createElement('img'); im.src = q.createDataURL(4, 0); im.alt = 'QR-код для телефона'; im.width = 168; im.height = 168;
        code.append(im);
        text.textContent = 'Наведите камеру телефона — диван появится у вас в комнате';
      }
    };
    // Сменили цвет или раму при открытом окне: код перерисовываем
    const syncQr = () => { if (qr.classList.contains('is-open')) drawQr(); };
    listeners.color.push(syncQr); listeners.variant.push(syncQr);
    on(qrBtn, 'click', () => setQr(!qr.classList.contains('is-open')));
    on(stageEl.querySelector('[data-qr-close]'), 'click', () => setQr(false));
    on(document, 'keydown', e => { if (e.key === 'Escape') setQr(false); });

    // Пришли по QR с компьютера: диван на весь экран и одна большая кнопка.
    // Камеру без нажатия браузер не откроет, поэтому остальная страница спрятана, чтобы кнопку не искать.
    if (new URLSearchParams(location.hash.split('?')[1]).get('ar') === '1') {
      if (desktop) requestAnimationFrame(() => stageEl.scrollIntoView());
      else {
        const top = document.createElement('div'), title = document.createElement('p'), close = document.createElement('button');
        const hint = document.createElement('p');
        top.className = 'pp-ar-top'; title.className = 'pp-h-m'; title.textContent = `Диван у${NB}вас в${NB}комнате`;
        close.type = 'button'; close.className = 'pp-pill pp-pill--ghost pp-t-ui'; close.textContent = 'К карточке';
        hint.className = 'pp-ar-hint'; hint.textContent = 'Загружаем диван…';
        top.append(title, close); stageEl.prepend(top); stageEl.append(hint);
        const leave = () => { document.body.classList.remove('is-ar-entry'); top.remove(); hint.remove(); };
        document.body.classList.add('is-ar-entry');
        on(close, 'click', () => { leave(); window.scrollTo({ top: 0, behavior: 'instant' }); });
        arEntry = () => { hint.textContent = mv.canActivateAR ? 'Нажмите кнопку и наведите камеру на пол'
          : 'В этом браузере примерка не работает. Откройте ссылку в Safari на iPhone или в Chrome на Android.'; };
        off.push(leave);
      }
    }
  }
}
