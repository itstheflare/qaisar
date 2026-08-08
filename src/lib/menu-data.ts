import type { Category, DB, MenuItem, Section, Settings, Variant } from "./types";

let seq = 0;
const uid = (p: string) => `${p}${++seq}`;

const v = (ar: string, en: string, price: number): Variant => ({
  id: uid("v"),
  ar,
  en,
  price,
});

const one = (
  ar: string,
  en: string,
  price: number,
  image?: string,
  descAr?: string,
  descEn?: string,
): MenuItem => ({
  id: uid("i"),
  ar,
  en,
  image,
  descAr,
  descEn,
  variants: [v("عادي", "Regular", price)],
});

const many = (
  ar: string,
  en: string,
  variants: Variant[],
  image?: string,
  descAr?: string,
  descEn?: string,
): MenuItem => ({ id: uid("i"), ar, en, image, descAr, descEn, variants });

/** ¼ / ½ / ¾ / kilo pricing */
const byWeight = (q: number | null, h: number, tq: number, k: number): Variant[] => {
  const out: Variant[] = [];
  if (q !== null) out.push(v("¼ كيلو", "Quarter Kilo", q));
  out.push(v("½ كيلو", "Half Kilo", h));
  out.push(v("¾ كيلو", "Three Quarter Kilo", tq));
  out.push(v("كيلو", "Full Kilo", k));
  return out;
};

const sl = (s: number, l: number): Variant[] => [
  v("صغير", "Small", s),
  v("كبير", "Large", l),
];

const sd = (s: number, d: number): Variant[] => [
  v("سنجل", "Single", s),
  v("دبل", "Double", d),
];

const cat = (ar: string, en: string, image: string, items: MenuItem[]): Category => ({
  id: uid("c"),
  ar,
  en,
  image,
  items,
});

const GRILL_DESC_AR = "مشوي على الفحم البلدي، يقدّم مع الخبز والسلطات والطحينة.";
const GRILL_DESC_EN = "Charcoal grilled to order, served with bread, salads and tahini.";

export const seedSections = (): Section[] => [
  {
    id: uid("s"),
    ar: "المشويات والصواني",
    en: "Fire & Charcoal",
    descAr: "قلب المطعم — لحوم طازجة على الفحم البلدي.",
    descEn: "The heart of the house — fresh cuts over live charcoal.",
    image: "grills",
    categories: [
      cat("المشويات بالوزن", "Grills by Weight", "kofta", [
        many("كفتة كندوز", "Beef Kofta", byWeight(115, 225, 340, 450), "kofta", GRILL_DESC_AR, GRILL_DESC_EN),
        many("كفتة ضاني", "Lamb Kofta", byWeight(140, 275, 415, 550), "kofta", GRILL_DESC_AR, GRILL_DESC_EN),
        many("فراخ شيش ورك", "Chicken Shish (Thigh)", byWeight(100, 200, 300, 400), "chicken", GRILL_DESC_AR, GRILL_DESC_EN),
        many("فراخ شيش صدر", "Chicken Shish (Breast)", byWeight(110, 200, 300, 400), "chicken", GRILL_DESC_AR, GRILL_DESC_EN),
        many("فراخ شبك ورك", "Grilled Chicken Thigh", byWeight(100, 200, 300, 400), "chicken", GRILL_DESC_AR, GRILL_DESC_EN),
        many("فراخ شبك صدر", "Grilled Chicken Breast", byWeight(110, 200, 300, 400), "chicken", GRILL_DESC_AR, GRILL_DESC_EN),
        many("شيش طاووق", "Shish Tawook", byWeight(115, 225, 340, 450), "chicken", GRILL_DESC_AR, GRILL_DESC_EN),
        many("طرب ضاني", "Lamb Tarab", byWeight(140, 275, 415, 550), "kofta", GRILL_DESC_AR, GRILL_DESC_EN),
        many("سجق بلدي", "Baladi Sausage", byWeight(140, 275, 415, 550), "pan", GRILL_DESC_AR, GRILL_DESC_EN),
        many("ريش ضاني", "Lamb Chops", byWeight(275, 550, 825, 1100), "grills", GRILL_DESC_AR, GRILL_DESC_EN),
        many("كباب ضاني", "Lamb Kebab", byWeight(275, 550, 825, 1100), "grills", GRILL_DESC_AR, GRILL_DESC_EN),
        many("مشكل كباب", "Mixed Kebab", byWeight(null, 425, 640, 850), "grills", GRILL_DESC_AR, GRILL_DESC_EN),
        many("لحمة ستيك", "Beef Steak", byWeight(175, 350, 525, 700), "grills", GRILL_DESC_AR, GRILL_DESC_EN),
        many("ممبار", "Mombar", byWeight(75, 150, 225, 300), "pan", GRILL_DESC_AR, GRILL_DESC_EN),
        many(
          "حمام",
          "Grilled Pigeon",
          [v("الفرد", "Single", 200), v("الجوز", "Pair", 400)],
          "grills",
          "حمام بلدي محشو بالفريك أو الأرز.",
          "Baladi pigeon stuffed with freekeh or rice.",
        ),
      ]),
      cat("صواني القيصر", "Al-Qaisar Trays", "tray", [
        one(
          "صينية التوفير",
          "Value Tray",
          1200,
          "tray",
          "كفتة ½ + فرخة ½ + طرب ½ + سجق ½ — تكفي 3 إلى 4 أشخاص.",
          "Half kofta + half chicken + half tarab + half sausage — serves 3 to 4.",
        ),
        one(
          "صينية الوحش",
          "The Beast Tray",
          2000,
          "tray",
          "فرخة ½ + كفتة ½ + طرب ½ + سجق ½ + ممبار + بسمتي — تكفي 5 إلى 6 أشخاص.",
          "Half chicken + half kofta + half tarab + half sausage + mombar + basmati — serves 5 to 6.",
        ),
        one(
          "صينية القيصر",
          "The Qaisar Tray",
          2900,
          "tray",
          "فرخة كيلو + كفتة ½ + طرب ½ + سجق ½ + ممبار + بسمتي + جوز حمام + لحمة ستيك ¼ — تكفي 7 إلى 8 أشخاص.",
          "Full kilo chicken + half kofta + half tarab + half sausage + mombar + basmati + pair of pigeon + quarter steak — serves 7 to 8.",
        ),
      ]),
      cat("ميكسات القيصر", "Qaisar Mixes", "meal", [
        one("¼ فرخة ورك + ⅛ كفتة + بسمتي", "Quarter Thigh + Kofta + Basmati", 160, "meal"),
        one("¼ فرخة صدر + ⅛ كفتة + بسمتي", "Quarter Breast + Kofta + Basmati", 170, "meal"),
        one("½ فرخة + ¼ كفتة + بسمتي", "Half Chicken + Kofta + Basmati", 320, "meal"),
        one("¼ فرخة ورك + ⅛ طرب + بسمتي", "Quarter Thigh + Tarab + Basmati", 170, "meal"),
        one("¼ فرخة صدر + ⅛ طرب + بسمتي", "Quarter Breast + Tarab + Basmati", 180, "meal"),
        one("½ فرخة + ¼ طرب + بسمتي", "Half Chicken + Tarab + Basmati", 340, "meal"),
        one("½ فرخة + ½ طرب + بسمتي", "Half Chicken + Half Tarab + Basmati", 475, "meal"),
        one("¼ فرخة + ⅛ كفتة + 2 شريحة لحم + بسمتي", "Quarter Chicken + Kofta + 2 Steak Slices", 335, "meal"),
        one("½ فرخة + ⅛ كفتة + 2 شريحة لحم + بسمتي", "Half Chicken + Kofta + 2 Steak Slices", 435, "meal"),
      ]),
    ],
  },
  {
    id: uid("s"),
    ar: "الوجبات والطواجن",
    en: "Meals & Tagines",
    descAr: "أطباق كاملة تُخبز وتُقدّم ساخنة.",
    descEn: "Complete plates, baked and served hot.",
    image: "meals",
    categories: [
      cat("الوجبات", "Plated Meals", "meal", [
        one("¼ فرخة ورك", "Quarter Chicken (Thigh)", 120, "meal", "تقدّم مع الأرز والخضار والسلطات.", "Served with rice, vegetables and salads."),
        one("¼ فرخة صدر", "Quarter Chicken (Breast)", 130, "meal", "تقدّم مع الأرز والخضار والسلطات.", "Served with rice, vegetables and salads."),
        one("½ فرخة", "Half Chicken", 230, "meal", "تقدّم مع الأرز والخضار والسلطات.", "Served with rice, vegetables and salads."),
        one("¼ كفتة", "Quarter Kofta", 135, "kofta"),
        one("½ كفتة", "Half Kofta", 250, "kofta"),
        one("¼ طرب", "Quarter Tarab", 160, "kofta"),
        one("½ طرب", "Half Tarab", 300, "kofta"),
        one("¼ شيش طاووق", "Quarter Shish Tawook", 135, "chicken"),
        one("½ شيش طاووق", "Half Shish Tawook", 250, "chicken"),
        one("¼ سجق", "Quarter Sausage", 160, "pan"),
        one("½ سجق", "Half Sausage", 300, "pan"),
        one(
          "وجبة القيصر",
          "The Qaisar Meal",
          500,
          "tray",
          "½ كفتة + ¼ فرخة + ¼ سجق + 2 رز + 2 خضار + سلطات.",
          "Half kofta + quarter chicken + quarter sausage + 2 rice + 2 vegetables + salads.",
        ),
      ]),
      cat("الطواجن", "Tagines", "meals", [
        one("طاجن خضار باللحم", "Vegetable & Meat Tagine", 250, "meals"),
        one("طاجن بطاطس باللحم", "Potato & Meat Tagine", 250, "meals"),
        one("طاجن بامية باللحم", "Okra & Meat Tagine", 250, "meals"),
        one("طاجن بصل باللحم", "Onion & Meat Tagine", 250, "meals"),
        one("طاجن عكاوي", "Akkawi Tagine", 400, "meals"),
        one("طاجن كوارع", "Trotters Tagine", 400, "meals"),
      ]),
      cat("طاسة وجريل", "Pan & Grill", "pan", [
        one("ورقة كبده باللية", "Liver with Fat Sheet", 125, "pan"),
        one("ورقة سجق شرقي", "Oriental Sausage Sheet", 150, "pan"),
        one("ورقة لحمة ستيك", "Steak Sheet", 200, "pan"),
        one("ورقة كبده", "Liver Sheet", 125, "pan"),
      ]),
    ],
  },
  {
    id: uid("s"),
    ar: "السندوتشات والبرجر",
    en: "Sandwiches & Burgers",
    descAr: "خبز طازج، حشو سخي، وصوصات البيت.",
    descEn: "Fresh bread, generous filling, house sauces.",
    image: "sandwiches",
    categories: [
      cat("سندوتشات", "Sandwiches", "sandwich", [
        one("كفتة", "Kofta", 80, "sandwich"),
        one("حواوشي", "Hawawshi", 80, "sandwich"),
        one("حواوشي جبنة", "Cheese Hawawshi", 100, "sandwich"),
        one("طرب ضاني", "Lamb Tarab", 100, "sandwich"),
        one("شيش طاووق", "Shish Tawook", 80, "sandwich"),
        one("سجق شرقي جريل", "Grilled Oriental Sausage", 80, "sandwich"),
        one("سوسيس ميكسيكان جريل", "Grilled Mexican Sausage", 80, "sandwich"),
        one("كبده اسكندراني", "Alexandrian Liver", 80, "sandwich"),
        one("شاورما لحمة جريل", "Grilled Beef Shawarma", 100, "sandwich"),
        one("زنجر كرسبي", "Crispy Zinger", 100, "sandwich"),
        one("بطاطس بوم فريت بالجبنة", "Cheese Fries Sandwich", 70, "sauce"),
      ]),
      cat("برجر", "Burgers", "burger", [
        many("بيف برجر", "Beef Burger", sd(120, 180), "burger", "شيدر + مايونيز + باربيكيو + طماطم + خس.", "Cheddar, mayo, BBQ, tomato and lettuce."),
        many("تشيكن برجر", "Chicken Burger", sd(120, 180), "burger", "شيدر + مايونيز + باربيكيو + طماطم + خس.", "Cheddar, mayo, BBQ, tomato and lettuce."),
        many(
          "برجر القيصر",
          "The Qaisar Burger",
          sd(140, 200),
          "burger",
          "لحم + هوت دوج + بيف لانشون + شيدر + مايونيز + باربيكيو + طماطم + خس.",
          "Beef patty, hot dog, beef luncheon, cheddar, mayo, BBQ, tomato and lettuce.",
        ),
      ]),
      cat("إضافات وصوصات", "Extras & Sauces", "sauce", [
        one("صوص مايونيز", "Mayonnaise", 15, "sauce"),
        one("صوص كاتشب", "Ketchup", 15, "sauce"),
        one("تومية", "Garlic Sauce", 15, "sauce"),
        one("باكت بطاطس", "Fries Pack", 25, "sauce"),
        one("صوص شيدر", "Cheddar Sauce", 20, "sauce"),
        one("صوص باربيكيو", "BBQ Sauce", 20, "sauce"),
        one("صوص رانش", "Ranch Sauce", 20, "sauce"),
      ]),
    ],
  },
  {
    id: uid("s"),
    ar: "المطبخ",
    en: "The Kitchen",
    descAr: "شوربة، أرز، مكرونة وسلطات محضّرة يومياً.",
    descEn: "Soups, rice, pasta and salads prepared daily.",
    image: "kitchen",
    categories: [
      cat("الشوربة والأرز والخضار", "Soups, Rice & Sides", "kitchen", [
        one("شوربة لسان عصفور", "Orzo Soup", 20, "kitchen"),
        one("خضار", "Mixed Vegetables", 20, "kitchen"),
        one("ملوخية", "Molokhia", 20, "kitchen"),
        one("بامية", "Okra", 20, "kitchen"),
        one("أرز أبيض", "White Rice", 25, "kitchen"),
        one("أرز أبيض بالشعرية", "Rice with Vermicelli", 25, "kitchen"),
        one("أرز بسمتي", "Basmati Rice", 35, "kitchen"),
        one("أرز بالخلطة", "Special Mixed Rice", 50, "kitchen"),
      ]),
      cat("المكرونات", "Pasta", "pasta", [
        one("نجرسكوا", "Pasta Negresco", 100, "pasta"),
        one("بشاميل", "Bechamel", 100, "pasta"),
        one("اسباجتي باللحم المفروم", "Spaghetti Bolognese", 80, "pasta"),
        one("اسباجتي بالفراخ", "Chicken Spaghetti", 80, "pasta"),
        one("اسباجتي بالكبدة", "Liver Spaghetti", 80, "pasta"),
        one("وايت صوص بالفراخ", "Chicken White Sauce", 80, "pasta"),
        one("وايت صوص بالمشروم", "Mushroom White Sauce", 70, "pasta"),
      ]),
      cat("السلطات", "Salads", "salad", [
        one("سلطة طحينة", "Tahini Salad", 10, "salad"),
        one("سلطة طماطم", "Tomato Salad", 10, "salad"),
        one("سلطة بابا غنوج", "Baba Ghanoush", 15, "salad"),
        one("مخلل", "Pickles", 10, "salad"),
      ]),
    ],
  },
  {
    id: uid("s"),
    ar: "الفرن — بيتزا وفطير",
    en: "From the Oven",
    descAr: "عجين يومي في فرن الحجر.",
    descEn: "Daily dough, stone oven.",
    image: "oven",
    categories: [
      cat("بيتزا ايطالي", "Italian Pizza", "oven", [
        many("تشيكن", "Chicken", sl(120, 170), "oven"),
        many("تشيكن رانش", "Chicken Ranch", sl(140, 200), "oven"),
        many("تشيكن باربيكيو", "Chicken BBQ", sl(140, 200), "oven"),
        many("استربس", "Crispy Strips", sl(140, 200), "oven"),
        many("سجق اسكندراني", "Alexandrian Sausage", sl(120, 170), "oven"),
        many("سوسيس", "Sausage", sl(110, 160), "oven"),
        many("لحمة مفرومة", "Minced Beef", sl(130, 190), "oven"),
        many("بسطرمة", "Basturma", sl(130, 190), "oven"),
        many("ميكس لحوم", "Meat Lovers", sl(160, 220), "oven"),
        many("تونة", "Tuna", sl(160, 210), "oven"),
        many("جمبري", "Shrimp", sl(240, 310), "oven"),
        many("سي فود", "Seafood", sl(260, 340), "oven"),
        many("مارجريتا", "Margherita", sl(110, 160), "oven"),
        many("خضروات", "Vegetables", sl(110, 140), "oven"),
        many("خضروات ومشروم", "Vegetables & Mushroom", sl(110, 160), "oven"),
        many("ميكس جبن", "Cheese Mix", sl(120, 170), "oven"),
      ]),
      cat("بيتزا شرقي", "Oriental Pizza", "oven", [
        many("تشيكن", "Chicken", sl(120, 170), "oven"),
        many("استربس", "Crispy Strips", sl(140, 200), "oven"),
        many("سجق اسكندراني", "Alexandrian Sausage", sl(120, 170), "oven"),
        many("سوسيس", "Sausage", sl(110, 160), "oven"),
        many("لحمة مفرومة", "Minced Beef", sl(130, 190), "oven"),
        many("بسطرمة", "Basturma", sl(130, 190), "oven"),
        many("ميكس لحوم", "Meat Lovers", sl(160, 220), "oven"),
        many("تونة", "Tuna", sl(160, 210), "oven"),
        many("جمبري", "Shrimp", sl(240, 310), "oven"),
        many("سي فود", "Seafood", sl(260, 340), "oven"),
        many("جبنة رومي", "Roumi Cheese", sl(100, 140), "oven"),
        many("ميكس جبن", "Cheese Mix", sl(120, 170), "oven"),
        many("خضروات ومشروم", "Vegetables & Mushroom", sl(110, 160), "oven"),
        many("ميكس فراخ + لحمة + جبن كيري", "Chicken, Beef & Kiri Mix", sl(170, 220), "oven"),
      ]),
      cat("إضافات البيتزا", "Pizza Add-ons", "sauce", [
        one("صوص رانش", "Ranch Sauce", 25, "sauce"),
        one("صوص باربيكيو", "BBQ Sauce", 25, "sauce"),
        one("موتزريلا", "Mozzarella", 25, "sauce"),
        one("جبنة رومي", "Roumi Cheese", 25, "sauce"),
        one("جبنة كيري", "Kiri Cheese", 30, "sauce"),
      ]),
      cat("الفطير والحلو", "Fateer & Sweets", "sweet", [
        many("فطيرة سكر", "Sugar Fateer", sl(60, 85), "sweet"),
        many("فطيرة بسبوسة وكنافة", "Basbousa & Kunafa Fateer", sl(110, 130), "sweet"),
        many("فطيرة شيكولاتة موز", "Chocolate Banana Fateer", sl(120, 150), "sweet"),
        many("ميكس شيكولاتة", "Chocolate Mix", sl(110, 140), "sweet"),
        many("فطيرة لوتس", "Lotus Fateer", sl(110, 140), "sweet"),
        many("قشطة وعسل", "Cream & Honey", sl(100, 120), "sweet"),
        many("قنبلة فواكه", "Fruit Bomb", sl(140, 180), "sweet"),
      ]),
      cat("صواريخ", "Rockets", "sweet", [
        one("صواريخ ميكس", "Mixed Rockets", 170, "oven"),
        one("صواريخ فراخ", "Chicken Rockets", 170, "oven"),
      ]),
    ],
  },
  {
    id: uid("s"),
    ar: "المشروبات والعصائر",
    en: "Drinks & Juices",
    descAr: "عصائر طازجة تُعصر عند الطلب.",
    descEn: "Fresh juices, pressed to order.",
    image: "drinks",
    categories: [
      cat("عصائر طازجة", "Fresh Juices", "drinks", [
        one("عصير مانجا", "Mango Juice", 50, "drinks"),
        one("عصير فراولة", "Strawberry Juice", 50, "drinks"),
        one("عصير جوافة", "Guava Juice", 40, "drinks"),
        one("عصير برتقال", "Orange Juice", 40, "drinks"),
        one("عصير ليمون", "Lemonade", 30, "drinks"),
        one("موز باللبن", "Banana with Milk", 60, "drinks"),
        one("إضافة لبن", "Add Milk", 15, "drinks"),
      ]),
      cat("مشروبات معبأة", "Bottled Drinks", "soda", [
        one("سفن", "7UP", 20, "soda"),
        one("بيبسي", "Pepsi", 20, "soda"),
        one("ميرندا برتقال", "Mirinda Orange", 20, "soda"),
        one("مياه صغيرة", "Small Water", 10, "soda"),
        one("مياه كبيرة", "Large Water", 15, "soda"),
      ]),
    ],
  },
];

export const seedSettings = (): Settings => ({
  brandAr: "القيصر",
  brandEn: "AL-QAISAR",
  taglineAr: "مشويات على الفحم · مطبخ شرقي · منذ التأسيس",
  taglineEn: "Charcoal Grill · Oriental Kitchen",
  whatsapp: "201000000000",
  facebook: "https://facebook.com/alqaisar",
  instagram: "",
  addressAr: "شارع الجمهورية، وسط البلد",
  addressEn: "El Gomhoreya St., Downtown",
  hoursAr: "يومياً من 12 ظهراً حتى 3 صباحاً",
  hoursEn: "Daily from 12:00 PM to 3:00 AM",
  phones: [
    {
      id: "p1",
      label: "الخط الأول",
      labelEn: "Main line",
      number: "+201000000000",
      note: "للحجز والاستفسار",
      noteEn: "Reservations & enquiries",
      whatsapp: true,
    },
    {
      id: "p2",
      label: "الدليفري",
      labelEn: "Delivery",
      number: "19999",
      note: "خدمة التوصيل السريع",
      noteEn: "Fast delivery desk",
      whatsapp: false,
    },
  ],
  currencyAr: "ج.م",
  currencyEn: "EGP",
  heroImage: "hero",
  mapUrl: "",
  prepMin: 25,
  prepMax: 35,
  deliveryMin: 30,
  deliveryMax: 45,
  pickupMin: 10,
  pickupMax: 15,
  copy: {
    heroBlurb: {
      ar: "نار هادئة، لحوم مختارة، وطبق يُقدَّم كما ينبغي. تجربة شرقية بلمسة فاخرة.",
      en: "Slow fire, chosen cuts, and a plate served the way it should be. An oriental table with a quiet luxury.",
    },
    heroCta: { ar: "استعرض المنيو", en: "Browse the menu" },
    sectionsTitleAr: { ar: "أقسام المائدة", en: "The Table" },
    sectionsBlurb: {
      ar: "ستة أقسام، كل قسم بحكايته على الفحم.",
      en: "Six sections, each with its own story on the coals.",
    },
    contactTitle: { ar: "تواصل معنا", en: "Get in touch" },
    contactBlurb: {
      ar: "نستقبل طلباتكم يومياً، ونسعد بخدمتكم في الفرع أو على العنوان.",
      en: "We take orders every day — at the branch or delivered to your door.",
    },
    phonesTitle: { ar: "خطوط الطلب", en: "Order lines" },
    phonesBlurb: {
      ar: "اضغط على الرقم للاتصال المباشر.",
      en: "Tap a number to call instantly.",
    },
    orderBlurb: {
      ar: "راجع طلبك، أضف ملاحظاتك، ثم أكّد.",
      en: "Review your order, add your notes, then confirm.",
    },
    estimateBlurb: {
      ar: "طلبك في المطبخ الآن. هذه هي مراحل التحضير حتى يصل إليك.",
      en: "Your order is in the kitchen. Here is every stage until it reaches you.",
    },
    footerNote: {
      ar: "كل الحقوق محفوظة — القيصر للمشويات.",
      en: "All rights reserved — Al-Qaisar Grill.",
    },
  },
});

export const seedDB = (): DB => ({
  version: 1,
  sections: seedSections(),
  settings: seedSettings(),
  orders: [],
});
