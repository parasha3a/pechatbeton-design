// Stamp ("form") catalogue supplied by the owner (30 forms, atelier project catalog-data.json).
// Images are visualisations of the forms. Two forms are intentionally left out until real photos
// replace them: "Компас" (form-19) and "Лиссабонский гранит" (form-24).
//
// Price upcharges: stone 0, wood +200, brick +300, slate +400 are the published figures from the live
// calculator; "wall" and "decor" are NOT published anywhere (upchargeConfirmed: false) and must be
// confirmed by the operator before the calculator carries real money.
export type TextureCategory = "stone" | "slate" | "brick" | "wood" | "wall" | "decor";

export const textureCategories: { key: TextureCategory; label: string }[] = [
  { key: "stone", label: "Камень" },
  { key: "slate", label: "Сланец" },
  { key: "brick", label: "Брусчатка" },
  { key: "wood", label: "Дерево" },
  { key: "wall", label: "Кладка" },
  { key: "decor", label: "Декор" },
];

export type Texture = {
  slug: string;
  name: string;
  category: TextureCategory;
  description: string;
  image: string;
  upcharge: number;
  upchargeConfirmed: boolean;
};

export const IMAGE_WIDTH = 1254;
export const IMAGE_HEIGHT = 1254;

export const textures: Texture[] = [
  { slug: "rvanyy-kamen", name: "Рваный камень", category: "stone", description: "Нерегулярный рисунок природного камня.", image: "/images/catalog/form-01.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "malyy-slanets", name: "Малый сланец", category: "slate", description: "Компактная раскладка с рельефом сланца.", image: "/images/catalog/form-02.webp", upcharge: 400, upchargeConfirmed: true },
  { slug: "london-kabl", name: "Лондон кабл", category: "brick", description: "Прямоугольная брусчатка с мягкими гранями.", image: "/images/catalog/form-03.webp", upcharge: 300, upchargeConfirmed: true },
  { slug: "palubnaya-doska", name: "Палубная доска", category: "wood", description: "Вытянутые доски с выраженным древесным рисунком.", image: "/images/catalog/form-04.webp", upcharge: 200, upchargeConfirmed: true },
  { slug: "sadovyy-kamen", name: "Садовый камень", category: "stone", description: "Крупные камни в обрамлении мелкой гальки.", image: "/images/catalog/form-05.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "uralskiy-slanets", name: "Уральский сланец", category: "slate", description: "Геометрия прямоугольных плит с рельефной поверхностью.", image: "/images/catalog/form-06.webp", upcharge: 400, upchargeConfirmed: true },
  { slug: "egeo-kamen", name: "Эгео камень", category: "stone", description: "Разноформатная раскладка с округлёнными гранями.", image: "/images/catalog/form-07.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "evropeyskiy-veer", name: "Европейский веер", category: "brick", description: "Веерная раскладка брусчатки.", image: "/images/catalog/form-08.webp", upcharge: 300, upchargeConfirmed: true },
  { slug: "kirpich-elochkoy", name: "Кирпич ёлочкой", category: "brick", description: "Диагональный ритм кирпичной кладки.", image: "/images/catalog/form-09.webp", upcharge: 300, upchargeConfirmed: true },
  { slug: "asher-sleyt", name: "Ашер слейт", category: "slate", description: "Крупная модульная раскладка под сланец.", image: "/images/catalog/form-10.webp", upcharge: 400, upchargeConfirmed: true },
  { slug: "doska-dvoynaya", name: "Доска двойная", category: "wood", description: "Парные доски с естественным рисунком древесины.", image: "/images/catalog/form-11.webp", upcharge: 200, upchargeConfirmed: true },
  { slug: "kaliforn-pereplet", name: "Калифорн переплёт", category: "brick", description: "Переплетение прямоугольных элементов.", image: "/images/catalog/form-12.webp", upcharge: 300, upchargeConfirmed: true },
  { slug: "korzinnoe-pletenie", name: "Корзинное плетение", category: "brick", description: "Геометричная раскладка с ритмом плетения.", image: "/images/catalog/form-13.webp", upcharge: 300, upchargeConfirmed: true },
  { slug: "mostovaya", name: "Мостовая", category: "brick", description: "Классическая прямоугольная кладка.", image: "/images/catalog/form-14.webp", upcharge: 300, upchargeConfirmed: true },
  { slug: "rechnoy-bulyzhnik", name: "Речной булыжник", category: "stone", description: "Округлые камни и глубокие швы.", image: "/images/catalog/form-15.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "staryy-granit", name: "Старый гранит", category: "stone", description: "Сплошная каменная фактура с мягким рельефом.", image: "/images/catalog/form-16.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "shkura-slanets", name: "Шкура сланец", category: "slate", description: "Свободный рисунок слоистой каменной поверхности.", image: "/images/catalog/form-17.webp", upcharge: 400, upchargeConfirmed: true },
  { slug: "sampo-karelii", name: "Сампо Карелии", category: "stone", description: "Нерегулярная фактура природного камня.", image: "/images/catalog/form-18.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "lev", name: "Лев", category: "decor", description: "Декоративный медальон с изображением льва.", image: "/images/catalog/form-20.webp", upcharge: 500, upchargeConfirmed: false },
  { slug: "kaliforniya", name: "Калифорния", category: "wall", description: "Выразительная кладка из узких каменных элементов.", image: "/images/catalog/form-21.webp", upcharge: 300, upchargeConfirmed: false },
  { slug: "staryy-kirpich", name: "Старый кирпич", category: "wall", description: "Фактура состаренной кирпичной кладки.", image: "/images/catalog/form-22.webp", upcharge: 300, upchargeConfirmed: false },
  { slug: "meksikanskiy-kamen", name: "Мексиканский камень", category: "stone", description: "Нерегулярный крупный камень.", image: "/images/catalog/form-23.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "9-konechnaya-zvezda", name: "9-конечная звезда", category: "decor", description: "Круглый орнамент с девятилучевой звездой.", image: "/images/catalog/form-25.webp", upcharge: 500, upchargeConfirmed: false },
  { slug: "staryy-granit-mini", name: "Старый гранит мини", category: "stone", description: "Компактный штамп с гранитным рельефом.", image: "/images/catalog/form-26.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "krymskiy-kamen", name: "Крымский камень", category: "stone", description: "Разноформатная каменная кладка.", image: "/images/catalog/form-27.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "butovyy-kamen", name: "Бутовый камень", category: "stone", description: "Крупный камень с неровными очертаниями.", image: "/images/catalog/form-28.webp", upcharge: 0, upchargeConfirmed: true },
  { slug: "doska-odinarnaya", name: "Доска одинарная", category: "wood", description: "Одиночная широкая доска с древесным рельефом.", image: "/images/catalog/form-29.webp", upcharge: 200, upchargeConfirmed: true },
  { slug: "dagestanskiy-plitnyak", name: "Дагестанский плитняк", category: "stone", description: "Форма под природный плитняк.", image: "/images/catalog/form-30.webp", upcharge: 0, upchargeConfirmed: true },
];

export const categoryLabel = (key: TextureCategory) => textureCategories.find((c) => c.key === key)?.label ?? "";
