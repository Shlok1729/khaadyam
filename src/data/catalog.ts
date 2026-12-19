export interface ProductVariant {
  id: string;
  weight: string;
  /** Whole rupees. */
  price: number;
  originalPrice?: number;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  kannadaTitle: string;
  familyId: string;
  tagline: string;
  ammaNote: string;
  ammaNoteEn: string;
  goesWith: string[];
  /** One pack size per product. The variant id is the product id. */
  variants: ProductVariant[];
  accentColor: string;
  description: string;
  soldOut: boolean;
  image?: string;
  ingredients?: string;
  nutrition?: string;
  shelfLife?: string;
}

export interface FoodFamily {
  id: string;
  slug: string;
  name: string;
  kannadaName: string;
  accentColor: string;
  description: string;
  kannadaDescription: string;
}

export interface MealPlate {
  id: string;
  title: string;
  kannadaTitle: string;
  description: string;
  kannadaDescription: string;
  /** Always the sum of the packs inside, so it matches the cart. */
  price: number;
  colors: string[];
  includedProductIds: string[];
}

export interface SubscriptionBox {
  id: string;
  title: string;
  kannadaTitle: string;
  description: string;
  kannadaDescription: string;
  includedProductIds: string[];
  accentColor: string;
}

export interface CustomerMemory {
  id: string;
  quote: string;
  author: string;
  city: string;
}

export const FOOD_FAMILIES: FoodFamily[] = [
  {
    id: "chutney",
    slug: "chutney",
    name: "Chutney",
    kannadaName: "ಚಟ್ನಿ",
    accentColor: "#506D41",
    description: "Tangy, hot and savoury chutneys for rotti, rice, idli and dosa.",
    kannadaDescription: "ರೊಟ್ಟಿ, ಅನ್ನ, ಇಡ್ಲಿ ಮತ್ತು ದೋಸೆಗೆ ಹುಳಿ, ಖಾರದ ಚಟ್ನಿಗಳು.",
  },
  {
    id: "chatnipudi",
    slug: "chatnipudi",
    name: "Chatnipudi",
    kannadaName: "ಚಟ್ನಿ ಪುಡಿ",
    accentColor: "#5F252D",
    description: "Dry chutney powders for idli, dosa, and hot rice with ghee.",
    kannadaDescription: "ಇಡ್ಲಿ, ದೋಸೆ ಮತ್ತು ಬಿಸಿ ಅನ್ನಕ್ಕೆ ಸವಿಯುವ ಪುಡಿಗಳು.",
  },
  {
    id: "powder",
    slug: "powder",
    name: "Powder",
    kannadaName: "ಮಸಾಲೆ ಪುಡಿ",
    accentColor: "#B45431",
    description: "Everyday cooking powders for saaru, sambar and palya.",
    kannadaDescription: "ಸಾರು, ಸಾಂಬಾರ್ ಮತ್ತು ಪಲ್ಯಕ್ಕೆ ದಿನನಿತ್ಯದ ಪುಡಿಗಳು.",
  },
  {
    id: "rice-mixtures",
    slug: "rice-mixtures",
    name: "Rice Mixtures",
    kannadaName: "ಅನ್ನದ ಮಿಶ್ರಣಗಳು",
    accentColor: "#764D30",
    description: "Mixes for puliogare, bisi bele bath and vangi bath.",
    kannadaDescription: "ಪುಳಿಯೋಗರೆ, ಬಿಸಿಬೇಳೆ ಭಾತ್ ಮತ್ತು ವಾಂಗಿ ಭಾತ್ ಮಿಶ್ರಣಗಳು.",
  },
  {
    id: "nutrition",
    slug: "nutrition",
    name: "Nutrition Mixes",
    kannadaName: "ಪೋಷಣೆ",
    accentColor: "#663F52",
    description: "Badam powder and malts to stir into a warm cup.",
    kannadaDescription: "ಬೆಚ್ಚಗಿನ ಲೋಟಕ್ಕೆ ಬಾದಾಮಿ ಪುಡಿ ಮತ್ತು ಮಾಲ್ಟ್‌ಗಳು.",
  },
  {
    id: "papad",
    slug: "papad",
    name: "Papad",
    kannadaName: "ಹಪ್ಪಳ",
    accentColor: "#8A6A2F",
    description: "Papads and sandige to fry or roast beside any meal.",
    kannadaDescription: "ಊಟದ ಜೊತೆಗೆ ಕರಿಯಲು ಅಥವಾ ಸುಡಲು ಹಪ್ಪಳ, ಸಂಡಿಗೆ.",
  },
  {
    id: "pickle",
    slug: "pickle",
    name: "Pickle",
    kannadaName: "ಉಪ್ಪಿನಕಾಯಿ",
    accentColor: "#2F3F6F",
    description: "Lime and mango pickles for curd rice and everyday meals.",
    kannadaDescription: "ಮೊಸರನ್ನ ಮತ್ತು ದಿನದ ಊಟಕ್ಕೆ ನಿಂಬೆ, ಮಾವಿನ ಉಪ್ಪಿನಕಾಯಿ.",
  },
  {
    id: "snacks",
    slug: "snacks",
    name: "Snacks",
    kannadaName: "ಕುರುಕಲು",
    accentColor: "#302A25",
    description: "Crisp savouries for tea time, guests and travel.",
    kannadaDescription: "ಚಹಾ ಸಮಯ, ಅತಿಥಿಗಳು ಮತ್ತು ಪ್ರಯಾಣಕ್ಕೆ ಗರಿಗರಿ ತಿಂಡಿಗಳು.",
  },
];

// id, English name, Kannada name, price (₹), pack (g), tagline, note (en), note (kn), goes with
type Row = [string, string, string, number, number, string, string, string, string[]];

const PRICE_LIST: Record<string, Row[]> = {
  chutney: [
    ["lime-chutney", "Lime Chutney", "ನಿಂಬೆ ಚಟ್ನಿ", 150, 200, "Bright, sour and good with everything", "When lunch feels dull, put a little lime chutney on the side.", "ಊಟ ಸಪ್ಪೆ ಅನಿಸಿದರೆ ಪಕ್ಕದಲ್ಲಿ ಸ್ವಲ್ಪ ನಿಂಬೆ ಚಟ್ನಿ ಹಾಕಿಕೊಳ್ಳಿ.", ["Curd rice", "Chapati", "Akki rotti"]],
    ["red-chutney", "Red Chutney", "ಕೆಂಪು ಚಟ್ನಿ", 160, 200, "The red one for your dosa", "Spread it inside a hot dosa, then fold. That is all.", "ಬಿಸಿ ದೋಸೆಯ ಒಳಗೆ ಹಚ್ಚಿ ಮಡಚಿ. ಅಷ್ಟೇ ಸಾಕು.", ["Dosa", "Idli", "Paddu"]],
    ["ginger-chutney", "Ginger Chutney", "ಶುಂಠಿ ಚಟ್ನಿ", 150, 200, "Warm ginger for the breakfast plate", "Serve it with something hot off the tawa.", "ತವೆಯಿಂದ ಇಳಿಸಿದ ಬಿಸಿ ತಿಂಡಿಯ ಜೊತೆ ಬಡಿಸಿ.", ["Pesarattu", "Idli", "Upma"]],
    ["karindi-chutney", "Karindi Chutney", "ಕಾರಿಂಡಿ ಚಟ್ನಿ", 80, 200, "A North Karnataka rotti companion", "Break a jowar rotti and keep the karindi close.", "ಜೋಳದ ರೊಟ್ಟಿ ಮುರಿಯಿರಿ, ಕಾರಿಂಡಿ ಹತ್ತಿರ ಇಟ್ಟುಕೊಳ್ಳಿ.", ["Jowar rotti", "Hot rice", "Curd"]],
    ["masala-khara", "Masala Khara", "ಮಸಾಲಾ ಖಾರ", 90, 100, "For those who ask for more heat", "Start with a small spoon. You can always take more.", "ಸಣ್ಣ ಚಮಚದಿಂದ ಶುರುಮಾಡಿ. ಬೇಕಾದರೆ ಮತ್ತೆ ಹಾಕಿಕೊಳ್ಳಿ.", ["Jowar rotti", "Mandakki", "Hot rice"]],
    ["tamarind-chutney", "Tamarind Chutney", "ಹುಣಸೆ ಚಟ್ನಿ", 140, 200, "Deep, tangy tamarind", "Good with rotti, and good beside evening snacks too.", "ರೊಟ್ಟಿಗೂ ಸರಿ, ಸಂಜೆಯ ತಿಂಡಿಗೂ ಸರಿ.", ["Rotti", "Hot rice", "Evening snacks"]],
    ["methi-chutney", "Methi Chutney", "ಮೆಂತ್ಯ ಚಟ್ನಿ", 130, 200, "Methi with its gentle bitterness", "Mix a spoon into hot rice and taste it slowly.", "ಬಿಸಿ ಅನ್ನಕ್ಕೆ ಒಂದು ಚಮಚ ಬೆರೆಸಿ ನಿಧಾನವಾಗಿ ಸವಿಯಿರಿ.", ["Hot rice", "Chapati", "Curd rice"]],
    ["garlic-chutney", "Garlic Chutney", "ಬೆಳ್ಳುಳ್ಳಿ ಚಟ್ನಿ", 50, 100, "Bold garlic in a small pack", "A little goes a long way with rotti.", "ರೊಟ್ಟಿಯ ಜೊತೆ ಸ್ವಲ್ಪವೇ ಸಾಕು.", ["Jowar rotti", "Chapati", "Dosa"]],
  ],
  chatnipudi: [
    ["groundnut-chatnipudi", "Groundnut Chatnipudi", "ಶೇಂಗಾ ಚಟ್ನಿ ಪುಡಿ", 50, 100, "The everyday shenga pudi", "Mix with curd or a little oil and dip your dosa.", "ಮೊಸರು ಅಥವಾ ಸ್ವಲ್ಪ ಎಣ್ಣೆ ಬೆರೆಸಿ ದೋಸೆಗೆ ನೆಂಚಿಕೊಳ್ಳಿ.", ["Dosa", "Jowar rotti", "Curd"]],
    ["bengal-gram-chatnipudi", "Bengal Gram Chatnipudi", "ಕಡಲೆಬೇಳೆ ಚಟ್ನಿ ಪುಡಿ", 60, 100, "Bengal gram pudi for idli mornings", "Hot idli, a spoon of ghee, and this pudi.", "ಬಿಸಿ ಇಡ್ಲಿ, ಒಂದು ಚಮಚ ತುಪ್ಪ, ಜೊತೆಗೆ ಈ ಪುಡಿ.", ["Idli", "Dosa", "Hot rice and ghee"]],
    ["niger-seed-chatnipudi", "Niger Seed Chatnipudi", "ಗುರೆಳ್ಳು ಚಟ್ನಿ ಪುಡಿ", 60, 100, "Gurellu pudi, dark and nutty", "Hot rice, ghee and gurellu. Nothing else is needed.", "ಬಿಸಿ ಅನ್ನ, ತುಪ್ಪ, ಗುರೆಳ್ಳು. ಬೇರೇನೂ ಬೇಡ.", ["Hot rice and ghee", "Jowar rotti", "Curd rice"]],
    ["flax-seed-chatnipudi", "Flax Seeds Chatnipudi", "ಅಗಸೆ ಚಟ್ನಿ ಪುಡಿ", 60, 100, "Agase pudi for rice and rotti", "Take the first morsel of rice with this and ghee.", "ಊಟದ ಮೊದಲ ತುತ್ತನ್ನು ಇದರ ಜೊತೆ ತುಪ್ಪ ಬೆರೆಸಿ ತಿನ್ನಿ.", ["Hot rice and ghee", "Ragi rotti", "Chapati"]],
  ],
  powder: [
    ["red-chilli-powder", "Red Chilli Powder", "ಕೆಂಪು ಮೆಣಸಿನ ಪುಡಿ", 50, 100, "For everyday cooking", "Keep it near the stove. You will reach for it daily.", "ಒಲೆಯ ಹತ್ತಿರವೇ ಇಡಿ. ಪ್ರತಿದಿನ ಬೇಕಾಗುತ್ತದೆ.", ["Palya", "Curries", "Pickles"]],
    ["rasam-powder", "Rasam Powder", "ಸಾರಿನ ಪುಡಿ", 90, 100, "For a pot of hot saaru", "On a rainy day, make the saaru first.", "ಮಳೆ ಬಂದ ದಿನ ಮೊದಲು ಸಾರು ಮಾಡಿ.", ["Tili saaru", "Hot rice", "Papad"]],
    ["sambar-powder", "Sambar Powder", "ಸಾಂಬಾರ್ ಪುಡಿ", 100, 100, "For the daily sambar", "Add it when the vegetables are nearly done.", "ತರಕಾರಿ ಇನ್ನೇನು ಬೆಂದಿದೆ ಎನ್ನುವಾಗ ಹಾಕಿ.", ["Vegetable sambar", "Idli", "Hot rice"]],
  ],
  "rice-mixtures": [
    ["puliogare-mixture", "Puliogare Mixture", "ಪುಳಿಯೋಗರೆ ಮಿಶ್ರಣ", 180, 200, "Temple-style tang for plain rice", "Mix it into cooled rice and let it rest a while.", "ಆರಿದ ಅನ್ನಕ್ಕೆ ಕಲಸಿ, ಸ್ವಲ್ಪ ಹೊತ್ತು ಬಿಡಿ.", ["Steamed rice", "Papad", "Curd rice"]],
    ["bisi-bele-bath-mixture", "Bisi Bele Bath Mixture", "ಬಿಸಿಬೇಳೆ ಭಾತ್ ಮಿಶ್ರಣ", 90, 100, "For a generous pot of bisi bele bath", "Serve it hot, with ghee and something crisp.", "ತುಪ್ಪ ಮತ್ತು ಗರಿಗರಿ ಹಪ್ಪಳದ ಜೊತೆ ಬಿಸಿಯಾಗಿ ಬಡಿಸಿ.", ["Rice and dal", "Ghee", "Papad"]],
    ["vangi-bath-mixture", "Vangi Bath Mixture", "ವಾಂಗಿ ಭಾತ್ ಮಿಶ್ರಣ", 90, 100, "For brinjal rice in the lunch box", "Fry the brinjal well before you add the mix.", "ಮಿಶ್ರಣ ಹಾಕುವ ಮೊದಲು ಬದನೆಕಾಯಿ ಚೆನ್ನಾಗಿ ಹುರಿಯಿರಿ.", ["Brinjal", "Steamed rice", "Raita"]],
  ],
  nutrition: [
    ["badam-powder", "Badam Powder", "ಬಾದಾಮಿ ಪುಡಿ", 90, 100, "For a warm cup of badam milk", "Stir it into warm milk before bed.", "ಮಲಗುವ ಮುನ್ನ ಬೆಚ್ಚಗಿನ ಹಾಲಿಗೆ ಬೆರೆಸಿ.", ["Warm milk", "Cold milk"]],
    ["ragi-malt", "Ragi Malt", "ರಾಗಿ ಮಾಲ್ಟ್", 60, 100, "The morning ragi cup", "Cook it slowly and keep stirring so it stays smooth.", "ಗಂಟಾಗದಂತೆ ನಿಧಾನವಾಗಿ ಕಲಕುತ್ತಾ ಕಾಯಿಸಿ.", ["Warm milk", "Buttermilk"]],
    ["multigrain-malt", "Multigrain Malt", "ಬಹುಧಾನ್ಯ ಮಾಲ್ಟ್", 60, 100, "Many grains, one cup", "Make a cup before a long day.", "ದಿನ ಉದ್ದವಿದ್ದರೆ ಮೊದಲು ಒಂದು ಲೋಟ ಮಾಡಿಕೊಳ್ಳಿ.", ["Warm milk", "Buttermilk"]],
  ],
  papad: [
    ["rice-papad", "Rice Papad", "ಅಕ್ಕಿ ಹಪ್ಪಳ", 50, 100, "Light and crisp beside rice", "Fry it last, so it reaches the plate crisp.", "ಕೊನೆಯಲ್ಲಿ ಕರಿಯಿರಿ, ತಟ್ಟೆಗೆ ಗರಿಗರಿಯಾಗಿ ಬರುತ್ತದೆ.", ["Saaru rice", "Bisi bele bath"]],
    ["urad-dal-papad", "Urad Dal Papad", "ಉದ್ದಿನ ಹಪ್ಪಳ", 65, 100, "The classic meal-time papad", "Roast it on the flame or fry it. Both are right.", "ಕೆಂಡದಲ್ಲಿ ಸುಡಿ ಅಥವಾ ಕರಿಯಿರಿ. ಎರಡೂ ಸರಿ.", ["Sambar rice", "Curd rice"]],
    ["green-gram-papad", "Green Gram Papad", "ಹೆಸರುಬೇಳೆ ಹಪ್ಪಳ", 65, 100, "Green gram papad for every day", "Keep a few ready for when guests come.", "ಅತಿಥಿಗಳು ಬಂದಾಗ ಇರಲಿ ಎಂದು ಕೆಲವು ಎತ್ತಿಡಿ.", ["Saaru rice", "Evening tea"]],
    ["multigrain-papad", "Multigrain Papad", "ಬಹುಧಾನ್ಯ ಹಪ್ಪಳ", 65, 100, "Many grains, one crisp", "Try it roasted, with a little ghee.", "ಸುಟ್ಟು, ಸ್ವಲ್ಪ ತುಪ್ಪ ಹಚ್ಚಿ ತಿಂದು ನೋಡಿ.", ["Dal rice", "Soups"]],
    ["sandige", "Sandige / Wafers", "ಸಂಡಿಗೆ", 60, 100, "They puff up as they hit the oil", "Make sure the oil is hot, then fry a few at a time.", "ಎಣ್ಣೆ ಚೆನ್ನಾಗಿ ಕಾದ ಮೇಲೆ ಸ್ವಲ್ಪ ಸ್ವಲ್ಪವೇ ಕರಿಯಿರಿ.", ["Saaru rice", "Festival meals"]],
  ],
  pickle: [
    ["lime-pickle", "Lime Pickle", "ನಿಂಬೆ ಉಪ್ಪಿನಕಾಯಿ", 120, 200, "Curd rice's oldest friend", "Use a dry spoon and the jar will stay good.", "ಒಣ ಚಮಚ ಬಳಸಿ, ಉಪ್ಪಿನಕಾಯಿ ಕೆಡುವುದಿಲ್ಲ.", ["Curd rice", "Chapati", "Upma"]],
    ["mango-pickle", "Mango Pickle", "ಮಾವಿನ ಉಪ್ಪಿನಕಾಯಿ", 120, 200, "The one that empties first", "Close the lid properly. Someone will open it again soon.", "ಮುಚ್ಚಳ ಸರಿಯಾಗಿ ಮುಚ್ಚಿ. ಯಾರಾದರೂ ಮತ್ತೆ ತೆರೆಯುತ್ತಾರೆ.", ["Curd rice", "Rotti", "Hot rice and ghee"]],
  ],
  snacks: [
    ["chakkuli", "Chakkuli", "ಚಕ್ಕುಲಿ", 55, 100, "Crisp spirals for tea time", "Hide some, or there will be none by evening.", "ಸ್ವಲ್ಪ ಎತ್ತಿಡಿ, ಇಲ್ಲದಿದ್ದರೆ ಸಂಜೆಗೆ ಉಳಿಯುವುದಿಲ್ಲ.", ["Filter coffee", "Tea"]],
    ["nipattu", "Nipattu", "ನಿಪ್ಪಟ್ಟು", 55, 100, "A crunchy Karnataka favourite", "One with coffee is never just one.", "ಕಾಫಿಯ ಜೊತೆ ಒಂದು ಎಂದರೆ ಒಂದೇ ಆಗುವುದಿಲ್ಲ.", ["Filter coffee", "Tea"]],
    ["kodbale", "Kodbale", "ಕೋಡುಬಳೆ", 55, 100, "Savoury rings with a good bite", "Children wear them on their fingers first. Let them.", "ಮಕ್ಕಳು ಮೊದಲು ಬೆರಳಿಗೆ ಹಾಕಿಕೊಳ್ಳುತ್ತಾರೆ. ಬಿಡಿ.", ["Tea", "Travel box"]],
    ["palak-strips", "Palak Strips", "ಪಾಲಕ್ ಸ್ಟ್ರಿಪ್ಸ್", 55, 100, "Crisp palak strips to share", "Put a bowl in the middle of the table.", "ಮೇಜಿನ ನಡುವೆ ಒಂದು ಬಟ್ಟಲು ಇಡಿ.", ["Tea", "Lunch box"]],
    ["karad-kaddi", "Karad Kaddi", "ಖಾರದ ಕಡ್ಡಿ", 55, 100, "Thin, crisp and spicy sticks", "Mix some into mandakki for the evening.", "ಸಂಜೆಯ ಮಂಡಕ್ಕಿಗೆ ಸ್ವಲ್ಪ ಬೆರೆಸಿ.", ["Mandakki", "Tea"]],
  ],
};

/**
 * The starting catalog. It fills an empty database once; after that the products
 * table is what the site sells, and products are edited in /admin.
 */
export const DEFAULT_PRODUCTS: Product[] = FOOD_FAMILIES.flatMap((family) =>
  PRICE_LIST[family.id].map(
    ([id, title, kannadaTitle, price, grams, tagline, ammaNoteEn, ammaNote, goesWith]) => ({
      id,
      slug: id,
      title,
      kannadaTitle,
      familyId: family.id,
      tagline,
      ammaNote,
      ammaNoteEn,
      goesWith,
      description: "",
      soldOut: false,
      variants: [{ id, weight: `${grams} g`, price }],
      accentColor: family.accentColor,
    })
  )
);

/** One of each product. */
export const linesForProducts = (productIds: string[]) =>
  productIds.map((id) => ({ variantId: id, quantity: 1 }));

const MEALS: Omit<MealPlate, "price" | "colors">[] = [
  {
    id: "idli-morning",
    title: "Idli/dosa morning",
    kannadaTitle: "ಇಡ್ಲಿ/ದೋಸೆ ಬೆಳಿಗ್ಗೆ",
    description: "Two chutneys and a pudi for the breakfast plate.",
    kannadaDescription: "ಬೆಳಗಿನ ತಿಂಡಿಗೆ ಎರಡು ಚಟ್ನಿ, ಒಂದು ಪುಡಿ.",
    includedProductIds: ["groundnut-chatnipudi", "red-chutney", "ginger-chutney"],
  },
  {
    id: "hot-rice-ghee",
    title: "Hot rice and ghee",
    kannadaTitle: "ಬಿಸಿ ಅನ್ನ, ತುಪ್ಪ",
    description: "What Amma serves when you walk in tired.",
    kannadaDescription: "ದಣಿದು ಮನೆಗೆ ಬಂದಾಗ ತಟ್ಟೆಗೆ ಬೀಳುವ ಮೊದಲ ತುತ್ತು.",
    includedProductIds: ["niger-seed-chatnipudi", "rasam-powder", "lime-pickle", "rice-papad"],
  },
  {
    id: "tea-time",
    title: "Tea time",
    kannadaTitle: "ಚಹಾ ಸಮಯ",
    description: "Crisp, small, and gone too fast.",
    kannadaDescription: "ಸಂಜೆಯ ಮಾತುಕತೆಗೆ ಚಕ್ಕುಲಿ, ನಿಪ್ಪಟ್ಟು, ಕೋಡುಬಳೆ.",
    includedProductIds: ["chakkuli", "nipattu", "kodbale"],
  },
  {
    id: "festival-table",
    title: "The festival table",
    kannadaTitle: "ಹಬ್ಬದ ಊಟ",
    description: "Puliogare, bisi bele bath, pickle and sandige.",
    kannadaDescription: "ಪುಳಿಯೋಗರೆ, ಬಿಸಿಬೇಳೆ ಭಾತ್, ಉಪ್ಪಿನಕಾಯಿ ಮತ್ತು ಸಂಡಿಗೆ.",
    includedProductIds: ["puliogare-mixture", "bisi-bele-bath-mixture", "mango-pickle", "sandige"],
  },
  {
    id: "for-the-journey",
    title: "For the journey",
    kannadaTitle: "ಪ್ರಯಾಣಕ್ಕೆ",
    description: "For the one leaving home.",
    kannadaDescription: "ಊರು ಬಿಟ್ಟು ಹೋಗುವ ಮಕ್ಕಳಿಗೆ ಅಮ್ಮ ಬ್ಯಾಗಲ್ಲಿ ಇಡುವ ನೆನಪುಗಳು.",
    includedProductIds: ["flax-seed-chatnipudi", "garlic-chutney", "mango-pickle", "karad-kaddi"],
  },
  {
    id: "nourish",
    title: "Nourish",
    kannadaTitle: "ಪೋಷಣೆ",
    description: "Malts and badam powder, simply made.",
    kannadaDescription: "ಮಾಲ್ಟ್ ಮತ್ತು ಬಾದಾಮಿ ಪುಡಿ, ಸರಳವಾಗಿ.",
    includedProductIds: ["badam-powder", "ragi-malt", "multigrain-malt"],
  },
];

const BOXES: SubscriptionBox[] = [
  {
    id: "everyday-box",
    title: "The Everyday Box",
    kannadaTitle: "ದಿನದ ಊಟ",
    description: "Pantry essentials for daily tiffin and hot rice.",
    kannadaDescription: "ದಿನದ ತಿಂಡಿ ಮತ್ತು ಊಟಕ್ಕೆ ಬೇಕಾದ ಅಗತ್ಯ ಪದಾರ್ಥಗಳು.",
    includedProductIds: ["groundnut-chatnipudi", "niger-seed-chatnipudi", "sambar-powder", "rasam-powder", "lime-pickle", "rice-papad"],
    accentColor: "#5F252D",
  },
  {
    id: "tiffin-box",
    title: "The Tiffin Box",
    kannadaTitle: "ತಿಂಡಿ ಪೆಟ್ಟಿಗೆ",
    description: "For idli, dosa and rotti mornings all month.",
    kannadaDescription: "ತಿಂಗಳಿಡೀ ಇಡ್ಲಿ, ದೋಸೆ ಮತ್ತು ರೊಟ್ಟಿಯ ಬೆಳಗುಗಳಿಗೆ.",
    includedProductIds: ["groundnut-chatnipudi", "bengal-gram-chatnipudi", "red-chutney", "ginger-chutney", "garlic-chutney"],
    accentColor: "#506D41",
  },
  {
    id: "davangere-feast",
    title: "The Davangere Feast",
    kannadaTitle: "ದಾವಣಗೆರೆ ಸಂಭ್ರಮ",
    description: "Rice mixes, pickle, crisps and snacks for a full table.",
    kannadaDescription: "ತುಂಬಿದ ತಟ್ಟೆಗೆ ಅನ್ನದ ಮಿಶ್ರಣ, ಉಪ್ಪಿನಕಾಯಿ, ಸಂಡಿಗೆ ಮತ್ತು ತಿಂಡಿಗಳು.",
    includedProductIds: ["puliogare-mixture", "bisi-bele-bath-mixture", "vangi-bath-mixture", "mango-pickle", "sandige", "chakkuli", "nipattu"],
    accentColor: "#2F3F6F",
  },
];

/** Everything the shop needs, worked out from the current products. */
export function buildCatalog(products: Product[]) {
  const byId = new Map(products.map((product) => [product.id, product]));
  const available = (ids: string[]) => ids.filter((id) => byId.has(id));
  return {
    products,
    getProduct: (id: string) => byId.get(id),
    /** Lines for products that no longer exist are dropped. */
    resolve: (lines: { variantId: string; quantity: number }[]) =>
      lines.flatMap(({ variantId, quantity }) => {
        const product = byId.get(variantId);
        return product ? [{ product, variant: product.variants[0], quantity }] : [];
      }),
    meals: MEALS.map((meal): MealPlate => {
      const items = available(meal.includedProductIds).map((id) => byId.get(id)!);
      return {
        ...meal,
        includedProductIds: items.map((p) => p.id),
        price: items.reduce((sum, p) => sum + p.variants[0].price, 0),
        colors: items.map((p) => p.accentColor),
      };
    }).filter((meal) => meal.includedProductIds.length > 0),
    boxes: BOXES.map((box) => ({ ...box, includedProductIds: available(box.includedProductIds) })).filter(
      (box) => box.includedProductIds.length > 0
    ),
    families: FOOD_FAMILIES.map((family) => ({
      family,
      productIds: products.filter((p) => p.familyId === family.id).map((p) => p.id),
    })).filter(({ productIds }) => productIds.length > 0),
  };
}

export type Catalog = ReturnType<typeof buildCatalog>;
