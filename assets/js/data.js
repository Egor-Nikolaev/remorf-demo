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
    id: 'teddy-200', name: 'Диван Тедди', category: 'sofa', collection: 'Teddy',
    tagline: 'Днём диван, ночью кровать 200×200',
    price: 41000, oldPrice: 64000, rating: 5.0, reviews: 3, unfold: true, model: true,
    colors: ['sand', 'terra', 'yellow'],  // за 41 000 на remorf.ru только эти три цвета
    bed: '200×200',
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
