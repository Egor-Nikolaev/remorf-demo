// Каталог для демо. Названия, цены, рейтинги и габариты взяты с remorf.ru (10.12.2026).
// Тексты отзывов и ответы ИИ-оператора: заглушки. В бою отзывы приходят после модерации, ответы из базы знаний.

export const COLORS = {
  sand:   { name: 'Песочный', hex: '#C9B08E' },
  asphalt:{ name: 'Асфальт',  hex: '#6B6A68' },
  terra:  { name: 'Терракот', hex: '#B4553A' },
  yellow: { name: 'Жёлтый',   hex: '#D6A12E' },
  black:  { name: 'Блэк',     hex: '#2A2A2A' },
  cream:  { name: 'Крем',     hex: '#E6D9C3' },
  green:  { name: 'Грин',     hex: '#2E5B4A' },
  ruby:   { name: 'Руби',     hex: '#8C2B3A' },
  olive:  { name: 'Олив',     hex: '#76723F' },
  grey:   { name: 'Грей',     hex: '#9A9893' },
  teal:   { name: 'Бирюзовый',hex: '#1F8C9C' },
};

export const CATEGORIES = [
  { id: 'all', name: 'Всё' },
  { id: 'sofa', name: 'Диваны' },
  { id: 'chairbed', name: 'Кресла-кровати' },
  { id: 'chair', name: 'Кресла' },
  { id: 'bag', name: 'Кресла-мешки' },
];

export const PRODUCTS = [
  {
    // Цена и цвета — по карточке дизайнера ONY (remorf.ru, 14.12.2026): с металлической рамой и без рамы.
    id: 'teddy-200', name: 'Диван Тедди', category: 'sofa', collection: 'Teddy',
    tagline: 'Днём диван, ночью кровать 200×200',
    price: 34801, oldPrice: 44801, rating: 5.0, reviews: 2, unfold: true, model: true,
    colors: ['sand', 'terra', 'yellow', 'green', 'cream', 'grey', 'asphalt', 'black'],
    bed: '200×200',
    sizes: [
      { id: 'frame', label: 'С рамой', note: 'с рамой', price: 34801, oldPrice: 44801 },
      { id: 'noframe', label: 'Без рамы', note: 'без рамы', price: 31788, oldPrice: 34788 },
    ],
    img: 'sofa-teddy-room', gallery: ['sofa-teddy-room', 'sofa-teddy-woman', 'sofa-teddy-sit', 'sofa-teddy-cat'],
  },
  {
    id: 'teddy-chair', name: 'Кресло-кровать Тедди', category: 'chairbed', collection: 'Teddy',
    tagline: 'Кресло днём, спальное место ночью', bed: '100×190',
    price: 22000, oldPrice: 29000, rating: 4.9, reviews: 36, unfold: true,
    colors: ['green', 'cream', 'terra', 'ruby', 'yellow', 'black', 'asphalt', 'grey'],
    img: 'chair-teddy-green', gallery: ['chair-teddy-green', 'chair-teddy-man'],
  },
  {
    id: 'teddison-190', name: 'Диван Теддисон 190', category: 'sofa', collection: 'Teddy',
    tagline: 'Раскладной диван для небольших квартир', bed: '144×190',
    price: 23000, oldPrice: 35000, rating: 5.0, reviews: 6, unfold: true,
    colors: ['ruby', 'olive', 'green'],
    img: 'sofa-teddison', gallery: ['sofa-teddison'],
  },
  {
    id: 'morrison', name: 'Кресло-кровать Morrison', category: 'chairbed', collection: 'Morrison',
    tagline: 'Кресло-кровать без механизмов',
    price: 12000, oldPrice: 21000, rating: 4.9, reviews: 48, unfold: true,
    colors: ['grey', 'black', 'ruby', 'yellow', 'asphalt', 'green', 'cream'],
    img: 'chair-morrison', gallery: ['chair-morrison'],
  },
  {
    id: 'luno-xxl', name: 'Кресло Luno XXL', category: 'chair', collection: 'Luno',
    tagline: 'Глубокая посадка и съёмный чехол',
    price: 10000, oldPrice: 20000, rating: 5.0, reviews: 2, unfold: false,
    colors: ['teal'],  // за 10 000 только бирюзовый
    img: 'chair-luno', gallery: ['chair-luno', 'luno-velour', 'luno-cover'],
  },
  {
    id: 'bag-xxl', name: 'Кресло-мешок XXL', category: 'bag', collection: 'Пуфы',
    tagline: 'Большой пуф, принимает форму тела',
    price: 8900, oldPrice: 14900, rating: 5.0, reviews: 1, unfold: false,
    colors: ['teal'],  // за 8 900 только бирюзовый
    img: 'bag-xxl', gallery: ['bag-xxl', 'luno-foam'],
  },
];

export const REVIEWS = [
  { collection: 'Teddy', name: 'Анна', city: 'Казань', stars: 5, product: 'teddy-200', img: 'sofa-teddy-cat', text: 'Кот одобрил первым. Ткань пережила его без затяжек.' },
  { collection: 'Teddy', name: 'Игорь', city: 'Екатеринбург', stars: 5, product: 'teddy-chair', img: 'chair-teddy-man', text: 'Пришёл в коробке, через сутки расправился. Ночью раскладываем для гостей.' },
  { collection: 'Teddy', name: 'Мария', city: 'Москва', stars: 5, product: 'teddy-200', img: 'sofa-teddy-woman', text: 'Боялась, что цвет будет другим. Совпал с картинкой, чехлы стираются.' },
];

export const FAQ = [
  ['Как приезжает мебель?', 'Сжатой в коробке. Снимаете плёнку, и она расправляется. Диваны и кресла готовы примерно через сутки, креслу-мешку на полный объём нужно до недели.'],
  ['Сколько стоит доставка?', 'Нисколько. Доставляем бесплатно по России в пункт выдачи или курьером.'],
  ['Можно стирать чехол?', 'Да, чехол съёмный, его можно стирать.'],
  ['Безопасно для детей?', 'Жёсткого каркаса и острых углов нет, всё мягкое. Ткань антивандальная, не боится детей и животных.'],
  ['Как раскладывается?', 'Без механизмов, в пару движений: диван раскладывается на пол, и получается ровное спальное место.'],
  ['Как оплатить?', 'Картой через Яндекс Пэй, частями в Сплит или картой при получении в пункте выдачи.'],
];

export const rub = n => n.toLocaleString('ru-RU') + ' ₽';
export const byId = id => PRODUCTS.find(p => p.id === id);

// Карточка «Диван Тедди» по эталону дизайнера ONY (Богдан, 14.12.2026).
// Источники: [R] remorf.ru, карточки 100506 и 100507, 14.12.2026; [И] инфографика клиента в тех же карточках;
// [В] встреча 10.12.2026; [П] кадры для настроения, не Тедди, к запуску заменить съёмкой клиента.
const T = 'assets/img/teddy/';
export const TEDDY = {
  subtitle: '200×100\u00A0см, раскладывается в\u00A0кровать\u00A0200×200',
  plusRate: 0.01, // баллы Плюса при оплате Яндекс Пэй: 1 % [R], уточнить у клиента
  split: { parts: 4, everyDays: 14 }, // [R], виджет Сплита
  rating: { value: '5,0', count: '5 оценок', reviews: '2 отзыва', source: 'Оценки покупателей' }, // [R]
  // Восемь цветов [R]. Песочный и терракотовый сняты с фото, остальные приблизительно.
  colors: {
    sand: { name: 'Песочный', hex: '#B9A897' },
    terra: { name: 'Терракотовый', hex: '#B8582F' },
    yellow: { name: 'Жёлтый', hex: '#D6A12E' },
    green: { name: 'Зелёный', hex: '#2E5B4A' },
    cream: { name: 'Кремовый', hex: '#E6D9C3' },
    grey: { name: 'Серый', hex: '#9A9893' },
    asphalt: { name: 'Асфальт', hex: '#5F5E5C' },
    black: { name: 'Чёрный', hex: '#2A2A2A' },
  },
  // Миниатюра для корзины и плашки покупки: снимок нашей 3D-модели в выбранном цвете и комплектации
  thumb: (color, variant) => `${T}thumb/${color}-${variant}.webp`,
  photos: [
    { src: T + 'packshot-sand.jpg', w: 864, h: 1152, alt: 'Диван Тедди песочного цвета на белом фоне' },
    { src: T + 'life-rust.jpg', video: T + 'life-rust.mp4', w: 720, h: 1280, alt: 'Мужчина отдыхает на рыжем вельветовом диване в светлой гостиной' }, // [П]
    { src: T + 'packshot-terra.jpg', w: 864, h: 1152, alt: 'Диван Тедди терракотового цвета на белом фоне' },
    { src: T + 'life-read.jpg', w: 720, h: 900, alt: 'Девушка читает под пледом на диване в тёплом вечернем свете' }, // [П]
    { src: T + 'life-corduroy.jpg', w: 1200, h: 1318, alt: 'Вельветовый диван с подушками в тёплом вечернем свете' },
  ],
  storyMedia: { src: T + 'life-flip.jpg', video: T + 'life-flip.mp4', w: 720, h: 1280, alt: 'Сиденье дивана откидывают одним движением' }, // [П]
  story: {
    lead: 'Днём диван, ночью кровать.',
    leadRest: 'Раскладывается в просторную кровать 200×200 см за пару движений — без механизмов.',
    soft: 'Мягкий, без острых углов.',
    softRest: 'Приятный на ощупь и безопасный для детей и домашних животных.',
  },
  dims: { folded: { depth: 100, height: 65, seat: 40, layer: 20, pillow: 25 }, unfolded: { length: 200, height: 20 }, width: 200 }, // [И]
  arrives: [ // [В]
    { title: 'Приезжает сжатым', text: 'Компактная упаковка, донести можно без грузчиков и лифта.' },
    { title: 'Снимите плёнку', text: 'Собирать ничего не нужно: ни инструментов, ни сборщика.' },
    { title: 'За сутки расправится', text: 'Диван наберёт форму сам — и можно садиться.' },
  ],
  specs: [ // [R], плотность ППУ — [И]
    { group: 'Размеры', rows: [
      ['Размер в сложенном виде', '200 × 100 × 65 см'], ['Спальное место', '200 × 200 см'], ['Высота сиденья', '40 см'],
      ['Глубина сиденья', '75 см'], ['Вес', '40 кг'], ['Максимальная нагрузка', '300 кг'],
    ] },
    { group: 'Материалы', rows: [
      ['Обивка', 'Велюр терапи, антивандальная, съёмный чехол'], ['Наполнитель', 'Пенополиуретан, плотность 22 кг/м³'], ['Подушки', '2, съёмные'],
    ] },
    { group: 'Устройство', rows: [['Трансформация', 'Раскладывается на пол, без механизмов'], ['Основание', 'Антискользящее']] },
  ],
  fabric: { title: 'Велюр терапи.', rest: 'Антивандальная обивка, которая снимается и стирается.', img: T + 'fabric-gray.jpg' },
  reviews: [ // [R]
    { name: 'Имя скрыто', date: '22 ноября 2026', stars: 5, text: 'Хороший диван, расправился 👍' },
    { name: 'Имя скрыто', date: '17 ноября 2026', stars: 5, text: 'Диван супер! Очень давно хотела его и вот он у меня. Красота😍 Рекомендую однозначно!' },
  ],
  faq: [
    ['Как разложить диван?', 'Без механизмов: откиньте верхнюю часть сиденья вперёд — получится кровать 200 × 200 см.'],
    ['Нужно ли собирать диван?', 'Нет. Он приезжает сжатым в плёнке: снимите её, и за сутки диван расправится сам.'],
    ['Можно ли стирать чехол?', 'Да, обивка снимается и стирается.'],
    ['Подойдёт ли для детской?', 'Да. Диван мягкий, без острых углов и безопасен для детей и домашних животных.'],
    ['Сколько стоит доставка?', 'Нисколько: доставка бесплатная — курьером или в пункт выдачи.'],
    ['Можно оплатить частями?', 'Да, через Сплит.'],
  ],
};
// Цвет товара: у Тедди свои названия и оттенки из карточки дизайнера, у остальных общие
export const colorOf = (p, id) => (p?.id === 'teddy-200' && TEDDY.colors[id]) || COLORS[id];
