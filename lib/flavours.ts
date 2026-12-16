export interface FlavourReview {
  author: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Flavour {
  id: number;
  slug: string;
  indexLabel: string;
  name: string;
  bg: string;
  price: number;
  bestSeller: boolean;
  soldOut: boolean;
  rot: number;
  desc: string;
  volume: string;
  cacaoOrigin: string;
  pairing: string;
  recommendedFor: string;
  rating: number;
  reviewCount: number;
  reviews: FlavourReview[];
  nutrition: { kcal: number; fat: string; carbs: string; sugar: string; protein: string };
  ingredients: string;
  allergens: string;
}

export const FLAVOURS: Flavour[] = [
  {
    id: 0,
    slug: "passion-fruit",
    indexLabel: "01 / 05",
    name: "Passion Fruit",
    bg: "#ffdf18",
    price: 3.5,
    bestSeller: true,
    soldOut: false,
    rot: -11,
    desc: "Tart passion fruit caramel and seeded ganache wrapped in a crisp 70% dark chocolate energy bar.",
    volume: "75 g",
    cacaoOrigin: "70% Single-Origin Ecuadorian Arriba Nacional",
    pairing: "Sparkling mineral water, espresso, or toasted coconut",
    recommendedFor: "Afternoon pick-me-up",
    rating: 4.9,
    reviewCount: 142,
    reviews: [
      { author: "Maya K.", rating: 5, date: "2 days ago", comment: "That tart passion fruit centre with dark chocolate snap is unreal." },
      { author: "Liam T.", rating: 5, date: "1 week ago", comment: "My go-to 3pm desk bar — zero chalky protein aftertaste." },
    ],
    nutrition: { kcal: 168, fat: "9.2g", carbs: "18.4g", sugar: "14.1g", protein: "2.1g" },
    ingredients:
      "Passion fruit purée (38%), water, unrefined cane sugar, 70% dark chocolate (cocoa mass, cane sugar, cocoa butter, sunflower lecithin), passion fruit seeds, lemon juice, locust bean gum.",
    allergens:
      "Contains no dairy or gluten. May contain traces of tree nuts and soy from the chocolate kitchen.",
  },
  {
    id: 1,
    slug: "wild-berry",
    indexLabel: "02 / 05",
    name: "Wild Berry",
    bg: "#ff82a7",
    price: 3.75,
    bestSeller: false,
    soldOut: false,
    rot: -6,
    desc: "Crushed hedgerow blackberries and sharp raspberries folded into a velvety dark-chocolate energy bar.",
    volume: "75 g",
    cacaoOrigin: "70% Peruvian Criollo Dark Chocolate",
    pairing: "Earl Grey tea, vanilla bean, or dark roast coffee",
    recommendedFor: "Pre-workout boost",
    rating: 4.8,
    reviewCount: 98,
    reviews: [
      { author: "Hannah R.", rating: 5, date: "3 days ago", comment: "Tastes like real crushed berries, not artificial syrup." },
      { author: "Dev P.", rating: 5, date: "2 weeks ago", comment: "Great before a morning run — light yet super satisfying." },
    ],
    nutrition: { kcal: 162, fat: "8.8g", carbs: "17.9g", sugar: "13.5g", protein: "2.0g" },
    ingredients:
      "Wild blackberries (24%), raspberries (18%), water, cane sugar, 70% dark chocolate (cocoa mass, cane sugar, cocoa butter), blackcurrant reduction, guar gum.",
    allergens:
      "Dairy-free and vegan. Made in a kitchen that handles almonds and hazelnuts.",
  },
  {
    id: 2,
    slug: "lime-mint",
    indexLabel: "03 / 05",
    name: "Lime Mint",
    bg: "#a8f483",
    price: 3.5,
    bestSeller: false,
    soldOut: false,
    rot: 3,
    desc: "Cold-pressed key lime & fresh garden mint filling snapped inside crisp 70% dark chocolate.",
    volume: "75 g",
    cacaoOrigin: "70% Dominican Republic Hispaniola Cocoa",
    pairing: "Fresh pineapple, iced matcha, or ginger beer",
    recommendedFor: "Post-lunch refresher",
    rating: 4.7,
    reviewCount: 64,
    reviews: [
      { author: "Chloe S.", rating: 5, date: "5 days ago", comment: "So zesty and fresh — the mint is subtle and natural." },
      { author: "Noah B.", rating: 4, date: "2 weeks ago", comment: "Super crisp snap and bright lime kick." },
    ],
    nutrition: { kcal: 154, fat: "8.5g", carbs: "16.8g", sugar: "12.4g", protein: "1.8g" },
    ingredients:
      "Fresh lime juice & zest (28%), water, cane sugar, garden mint infusion (4%), 70% dark chocolate (cocoa mass, cane sugar, cocoa butter), agave syrup, citrus pectin.",
    allergens: "Dairy-free and vegan. May contain traces of tree nuts.",
  },
  {
    id: 3,
    slug: "mango-crunch",
    indexLabel: "04 / 05",
    name: "Mango Crunch",
    bg: "#ff9953",
    price: 4.0,
    bestSeller: false,
    soldOut: false,
    rot: 7,
    desc: "Sun-ripened Alphonso mango praline layered with toasted coconut nibs in a snappy energy bar.",
    volume: "75 g",
    cacaoOrigin: "70% Ghanaian & Madagascar Blend",
    pairing: "Chai spiced latte, roasted cashews, or sea salt",
    recommendedFor: "Trail & travel fuel",
    rating: 4.9,
    reviewCount: 115,
    reviews: [
      { author: "Aarav M.", rating: 5, date: "1 day ago", comment: "The toasted coconut crunch with Alphonso mango is addictive." },
      { author: "Emma W.", rating: 5, date: "1 week ago", comment: "Took a 12-box on a hiking weekend — gone in two days!" },
    ],
    nutrition: { kcal: 184, fat: "10.6g", carbs: "19.8g", sugar: "15.2g", protein: "2.3g" },
    ingredients:
      "Alphonso mango purée (42%), water, cane sugar, 70% dark chocolate, toasted coconut flakes (6%), lime juice, sea salt.",
    allergens: "Contains coconut. May contain traces of tree nuts.",
  },
  {
    id: 4,
    slug: "black-cherry",
    indexLabel: "05 / 05",
    name: "Black Cherry",
    bg: "#d58cff",
    price: 3.75,
    bestSeller: false,
    soldOut: true,
    rot: 12,
    desc: "Morello and black cherries poached in vanilla pod syrup beneath a bitter-sweet cocoa shell.",
    volume: "75 g",
    cacaoOrigin: "72% Colombian Santander Dark Cocoa",
    pairing: "Double espresso, almond milk, or Kirsch",
    recommendedFor: "Evening treat",
    rating: 4.9,
    reviewCount: 87,
    reviews: [
      { author: "Oliver G.", rating: 5, date: "6 days ago", comment: "Rich cherry-vanilla filling — waiting eagerly for the next batch!" },
      { author: "Sofia L.", rating: 5, date: "3 weeks ago", comment: "Best dark-chocolate fruit bar I've ever tasted." },
    ],
    nutrition: { kcal: 171, fat: "9.1g", carbs: "19.0g", sugar: "14.6g", protein: "2.1g" },
    ingredients:
      "Black & Morello cherries (40%), water, cane sugar, 70% dark chocolate, Madagascar vanilla extract, lemon juice.",
    allergens:
      "Dairy-free and vegan. May contain cherry pit fragments and traces of tree nuts.",
  },
];

export const BOX_SIZES = [6, 12, 18] as const;
export const GIFT_PRESETS = ["For you!", "Happy birthday", "Thank you!"] as const;
export const STORAGE_KEY = "fruup_box_v1";
export const formatMoney = (n: number) => `£${n.toFixed(2)}`;
export const getFlavourBySlug = (slug: string) => FLAVOURS.find(f => f.slug === slug);
