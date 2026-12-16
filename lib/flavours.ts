export interface Flavour {
  id: number;
  indexLabel: string;
  name: string;
  bg: string;
  price: number;
  bestSeller: boolean;
  soldOut: boolean;
  rot: number;
  desc: string;
  volume: string;
  ingredients: string;
  allergens: string;
}

export const FLAVOURS: Flavour[] = [
  {
    id: 0,
    indexLabel: "01 / 05",
    name: "Passion Fruit",
    bg: "#ffdf18",
    price: 3.5,
    bestSeller: true,
    soldOut: false,
    rot: -11,
    desc: "Tart passion fruit ice, a juicy seeded centre and a wafer-thin shell of 70% dark chocolate.",
    volume: "85 ml",
    ingredients:
      "Passion fruit purée (38%), water, unrefined cane sugar, 70% dark chocolate (cocoa mass, cane sugar, cocoa butter, sunflower lecithin), passion fruit seeds, lemon juice, locust bean gum.",
    allergens:
      "Contains no dairy or gluten. May contain traces of tree nuts and soy from the chocolate kitchen.",
  },
  {
    id: 1,
    indexLabel: "02 / 05",
    name: "Wild Berry",
    bg: "#ff82a7",
    price: 3.75,
    bestSeller: false,
    soldOut: false,
    rot: -6,
    desc: "Crushed hedgerow blackberries and sharp raspberries folded into a velvety dark-chocolate coat.",
    volume: "85 ml",
    ingredients:
      "Wild blackberries (24%), raspberries (18%), water, cane sugar, 70% dark chocolate (cocoa mass, cane sugar, cocoa butter), blackcurrant reduction, guar gum.",
    allergens:
      "Dairy-free and vegan. Made in a kitchen that handles almonds and hazelnuts.",
  },
  {
    id: 2,
    indexLabel: "03 / 05",
    name: "Lime Mint",
    bg: "#a8f483",
    price: 3.5,
    bestSeller: false,
    soldOut: false,
    rot: 3,
    desc: "Cold-pressed key lime ice steeped with fresh garden mint and snapped in crisp dark chocolate.",
    volume: "85 ml",
    ingredients:
      "Fresh lime juice & zest (28%), water, cane sugar, garden mint infusion (4%), 70% dark chocolate (cocoa mass, cane sugar, cocoa butter), agave syrup, citrus pectin.",
    allergens: "Dairy-free and vegan. May contain traces of tree nuts.",
  },
  {
    id: 3,
    indexLabel: "04 / 05",
    name: "Mango Crunch",
    bg: "#ff9953",
    price: 4.0,
    bestSeller: false,
    soldOut: false,
    rot: 7,
    desc: "Sun-ripened Alphonso mango ice layered with toasted coconut nibs in a snappy chocolate shell.",
    volume: "85 ml",
    ingredients:
      "Alphonso mango purée (42%), water, cane sugar, 70% dark chocolate, toasted coconut flakes (6%), lime juice, sea salt.",
    allergens: "Contains coconut. May contain traces of tree nuts.",
  },
  {
    id: 4,
    indexLabel: "05 / 05",
    name: "Black Cherry",
    bg: "#d58cff",
    price: 3.75,
    bestSeller: false,
    soldOut: true,
    rot: 12,
    desc: "Morello and black cherries poached in vanilla pod syrup beneath a bitter-sweet cocoa shell.",
    volume: "85 ml",
    ingredients:
      "Black & Morello cherries (40%), water, cane sugar, 70% dark chocolate, Madagascar vanilla extract, lemon juice.",
    allergens:
      "Dairy-free and vegan. May contain cherry pit fragments and traces of tree nuts.",
  },
];

export const BOX_SIZES = [6, 12, 18] as const;
export const GIFT_PRESETS = ["For you!", "Happy birthday", "Thank you!"] as const;
export const formatMoney = (n: number) => `£${n.toFixed(2)}`;
