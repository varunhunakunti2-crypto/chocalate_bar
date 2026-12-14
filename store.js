// Central flavour catalogue and box state with 32-step undo history

const FLAVOURS = [
  {
    id: 0,
    indexLabel: "01 / 05",
    name: "Passion Fruit",
    bg: "#ffdf18",
    price: 3.50,
    bestSeller: true,
    soldOut: false,
    desc: "Tart passion fruit ice, a juicy seeded centre and a wafer-thin shell of 70% dark chocolate.",
    volume: "85 ml",
    ingredients: "Passion fruit purée (38%), water, unrefined cane sugar, 70% dark chocolate (cocoa mass, cane sugar, cocoa butter, sunflower lecithin), passion fruit seeds, lemon juice, locust bean gum.",
    allergens: "Contains no dairy or gluten. May contain traces of tree nuts and soy from the chocolate kitchen."
  },
  {
    id: 1,
    indexLabel: "02 / 05",
    name: "Wild Berry",
    bg: "#ff82a7",
    price: 3.75,
    bestSeller: false,
    soldOut: false,
    desc: "Crushed hedgerow blackberries and sharp raspberries folded into a velvety dark-chocolate coat.",
    volume: "85 ml",
    ingredients: "Wild blackberries (24%), raspberries (18%), water, cane sugar, 70% dark chocolate (cocoa mass, cane sugar, cocoa butter), blackcurrant reduction, guar gum.",
    allergens: "Dairy-free and vegan. Made in a kitchen that handles almonds and hazelnuts."
  },
  {
    id: 2,
    indexLabel: "03 / 05",
    name: "Lime Mint",
    bg: "#a8f483",
    price: 3.50,
    bestSeller: false,
    soldOut: false,
    desc: "Cold-pressed key lime ice steeped with fresh garden mint and snapped in crisp dark chocolate.",
    volume: "85 ml",
    ingredients: "Fresh lime juice & zest (28%), water, cane sugar, garden mint infusion (4%), 70% dark chocolate (cocoa mass, cane sugar, cocoa butter), agave syrup, citrus pectin.",
    allergens: "Dairy-free and vegan. May contain traces of tree nuts."
  },
  {
    id: 3,
    indexLabel: "04 / 05",
    name: "Mango Crunch",
    bg: "#ff9953",
    price: 4.00,
    bestSeller: false,
    soldOut: false,
    desc: "Sun-ripened Alphonso mango ice layered with toasted coconut nibs in a snappy chocolate shell.",
    volume: "85 ml",
    ingredients: "Alphonso mango purée (42%), water, cane sugar, 70% dark chocolate, toasted coconut flakes (6%), lime juice, sea salt.",
    allergens: "Contains coconut. May contain traces of tree nuts."
  },
  {
    id: 4,
    indexLabel: "05 / 05",
    name: "Black Cherry",
    bg: "#d58cff",
    price: 3.75,
    bestSeller: false,
    soldOut: true,
    desc: "Morello and black cherries poached in vanilla pod syrup beneath a bitter-sweet cocoa shell.",
    volume: "85 ml",
    ingredients: "Black & Morello cherries (40%), water, cane sugar, 70% dark chocolate, Madagascar vanilla extract, lemon juice.",
    allergens: "Dairy-free and vegan. May contain cherry pit fragments and traces of tree nuts."
  }
];

const BOX_SIZES = [6, 12, 18];
const GIFT_PRESETS = ["For you!", "Happy birthday", "Thank you!"];
const STORAGE_KEY = "fruup_box_v1";

const store = (() => {
  let activeIndex = 0;
  let qty = 1;
  let boxSize = 6;
  let items = []; // array of flavour IDs, length <= boxSize
  let giftNote = "";
  const history = [];
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (BOX_SIZES.includes(parsed.boxSize)) boxSize = parsed.boxSize;
      if (Array.isArray(parsed.items)) {
        items = parsed.items
          .filter(id => Number.isInteger(id) && FLAVOURS[id] && !FLAVOURS[id].soldOut)
          .slice(0, boxSize);
      }
      if (typeof parsed.giftNote === "string") giftNote = parsed.giftNote.slice(0, 80);
    } catch (_) {}
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ boxSize, items, giftNote }));
    } catch (_) {}
  }

  function snapshot() {
    history.push({ boxSize, items: [...items], giftNote });
    if (history.length > 32) history.shift();
  }

  function emit() {
    save();
    listeners.forEach(fn => fn());
  }

  load();

  return {
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    getActiveIndex() { return activeIndex; },
    getActiveFlavour() { return FLAVOURS[activeIndex]; },
    setActiveIndex(idx) {
      activeIndex = ((idx % FLAVOURS.length) + FLAVOURS.length) % FLAVOURS.length;
      qty = 1;
      emit();
    },
    getQty() { return qty; },
    setQty(n) {
      qty = Math.max(1, Math.min(18, n));
      emit();
    },
    getBoxSize() { return boxSize; },
    setBoxSize(size) {
      if (!BOX_SIZES.includes(size) || size === boxSize) return;
      snapshot();
      boxSize = size;
      if (items.length > boxSize) items = items.slice(0, boxSize);
      emit();
    },
    getItems() { return [...items]; },
    getCounts() {
      const counts = FLAVOURS.map(() => 0);
      items.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
      return counts;
    },
    getTotalPrice() {
      return items.reduce((sum, id) => sum + FLAVOURS[id].price, 0);
    },
    getGiftNote() { return giftNote; },
    setGiftNote(note) {
      giftNote = String(note).slice(0, 80);
      emit();
    },
    canUndo() { return history.length > 0; },
    undo() {
      const prev = history.pop();
      if (!prev) return false;
      boxSize = prev.boxSize;
      items = prev.items;
      giftNote = prev.giftNote;
      emit();
      return true;
    },
    addFlavour(id, count = 1) {
      if (!FLAVOURS[id] || FLAVOURS[id].soldOut) return 0;
      snapshot();
      // Auto-expand box size if needed up to 18
      const needed = items.length + count;
      if (needed > boxSize) {
        const nextSize = BOX_SIZES.find(s => s >= needed) || 18;
        boxSize = nextSize;
      }
      const space = boxSize - items.length;
      const added = Math.min(count, space);
      for (let i = 0; i < added; i++) items.push(id);
      emit();
      return added;
    },
    removeOneFlavour(id) {
      const idx = items.lastIndexOf(id);
      if (idx === -1) return;
      snapshot();
      items.splice(idx, 1);
      emit();
    },
    removeSlot(slotIdx) {
      if (slotIdx < 0 || slotIdx >= items.length) return;
      snapshot();
      items.splice(slotIdx, 1);
      emit();
    },
    fillRemaining() {
      const available = FLAVOURS.filter(f => !f.soldOut).map(f => f.id);
      const remaining = boxSize - items.length;
      if (remaining <= 0) return;
      snapshot();
      for (let i = 0; i < remaining; i++) {
        items.push(available[i % available.length]);
      }
      emit();
    },
    remixBox() {
      const available = FLAVOURS.filter(f => !f.soldOut).map(f => f.id);
      snapshot();
      items = [];
      for (let i = 0; i < boxSize; i++) {
        items.push(available[Math.floor(Math.random() * available.length)]);
      }
      emit();
    },
    clearBox() {
      if (items.length === 0) return;
      snapshot();
      items = [];
      emit();
    }
  };
})();
