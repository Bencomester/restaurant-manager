import type { MenuCategoryDto } from '../types/menu';

/**
 * Minta dummy adatok a backend /api/menu végponthoz.
 * Pontosan leképezi a backend data.sql adatait és a MenuResponseDto struktúráját,
 * kiegészítve reprezentatív ételfotókkal.
 */
export const MOCK_MENU_DATA: MenuCategoryDto[] = [
  {
    categoryId: 1,
    categoryName: 'Előételek',
    items: [
      {
        id: 1,
        name: 'Bruschetta',
        price: 1800,
        description: 'Pirítós friss paradicsommal, fokhagymával, extra szűz olívaolajjal és bazsalikommal',
        img: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=600&q=80',
        active: true,
        allergens: [{ id: 1, name: 'Glutén' }],
      },
      {
        id: 2,
        name: 'Sajttál',
        price: 2500,
        description: 'Válogatott hazai és prémium kézműves sajtok diófélékkel, fügelekvárral',
        img: 'https://images.unsplash.com/photo-1631379578550-7038263db699?auto=format&fit=crop&w=600&q=80',
        active: true,
        allergens: [
          { id: 2, name: 'Laktóz' },
          { id: 3, name: 'Diófélék' },
        ],
      },
    ],
  },
  {
    categoryId: 2,
    categoryName: 'Főételek',
    items: [
      {
        id: 3,
        name: 'Kézműves Hamburger',
        price: 3500,
        description: 'Érlelt marhahúspogácsa, érlelt cheddar sajt, házi szósz, karamellizált hagyma, ropogós burgonya',
        img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        active: true,
        allergens: [
          { id: 1, name: 'Glutén' },
          { id: 2, name: 'Laktóz' },
          { id: 4, name: 'Tojás' },
        ],
      },
      {
        id: 4,
        name: 'Bécsi Szelet',
        price: 3200,
        description: 'Aranybarnára sült borjúhúsból, petrezselymes vajas parázsburgonyával, citrommal',
        img: 'https://images.unsplash.com/photo-1599921841143-819025383852?auto=format&fit=crop&w=600&q=80',
        active: true,
        allergens: [
          { id: 1, name: 'Glutén' },
          { id: 4, name: 'Tojás' },
        ],
      },
    ],
  },
  {
    categoryId: 3,
    categoryName: 'Desszertek',
    items: [
      {
        id: 5,
        name: 'Somlói Galuska',
        price: 1500,
        description: 'Hagyományos recept alapján: háromféle piskóta, dió, mazsola, valódi csokoládéöntet és tejszínhab',
        img: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
        active: true,
        allergens: [
          { id: 1, name: 'Glutén' },
          { id: 2, name: 'Laktóz' },
          { id: 3, name: 'Diófélék' },
          { id: 4, name: 'Tojás' },
        ],
      },
      {
        id: 6,
        name: 'Tiramisu',
        price: 1600,
        description: 'Eredeti olasz recept: mascarpone krém, espressoba mártott babapiskóta, holland kakaópor',
        img: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
        active: true,
        allergens: [
          { id: 1, name: 'Glutén' },
          { id: 2, name: 'Laktóz' },
          { id: 4, name: 'Tojás' },
        ],
      },
    ],
  },
  {
    categoryId: 4,
    categoryName: 'Italok',
    items: [
      {
        id: 7,
        name: 'Limonádé',
        price: 900,
        description: 'Friss citromból, lime-ból és mentalevélből készült hűsítő (0.5L)',
        img: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
        active: true,
        allergens: [],
      },
      {
        id: 8,
        name: 'Kézműves Sör',
        price: 1200,
        description: 'Helyi kisüzemi főzde prémium hidegkomlós IPA söre (0.33L)',
        img: 'https://images.unsplash.com/photo-1608270199047-9755fa6380ea?auto=format&fit=crop&w=600&q=80',
        active: true,
        allergens: [],
      },
    ],
  },
];

/**
 * Kategóriákhoz tartozó reprezentatív borítóképek a kör alakú kártyákhoz.
 */
export const CATEGORY_IMAGES: Record<string, string> = {
  '1': 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=400&q=80', // Előételek
  '2': 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=400&q=80', // Főételek
  '3': 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80', // Desszertek
  '4': 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=400&q=80', // Italok
  default: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
};
