/*
 * ============================================================
 *  PRODUCT CATALOGUE — add, remove or edit products here
 * ============================================================
 *  category : kerala | classic | jari | colour | readywear | sets
 *  image    : product photo, e.g. "assets/products/kasavu-mundu.jpg".
 *             Replace these files with photos of your own stock when you can.
 *             Without an image, a drawn swatch is shown instead.
 *             (Each colour option can also have its own "image".)
 *  worn     : a picture of a person wearing it, shown on the shelf in place of "image"
 *  base     : cloth colour used in the illustration
 *  borders  : border stripes from top to bottom. c = colour, "gold", "silver",
 *             or "$" for the colour the buyer picks from `options`.
 *  options  : colours the buyer can choose (shown as clickable dots)
 *  swap     : "border" (options change the border) or "base" (options change the cloth)
 *  variant  : saree | set | gift | velcro | kids   (extra details in the illustration)
 */
window.PRODUCTS = [
  /* ---------- Kerala kasavu ---------- */
  {
    id: "kasavu-mundu",
    image: "assets/products/kasavu-mundu.jpg",
    name: "Kerala kasavu mundu",
    category: "kerala",
    tag: "Kerala",
    desc: "Off-white Kerala mundu with a woven kasavu border. Worn for Onam, Vishu, weddings and temple visits.",
    specs: [["Yarn", "80s / 100s cotton"], ["Sizes", "Single 2 m · double 4 m"], ["Border", "½″ – 2″ kasavu"]],
    base: "#F3EBD7",
    borders: [{ c: "$", h: 2 }, { c: "$", h: 14 }],
    swap: "border",
    options: [
      { name: "Gold kasavu", c: "gold" },
      { name: "Silver kasavu", c: "silver" }
    ]
  },
  {
    id: "kasavu-saree",
    image: "assets/products/kasavu-saree.jpg",
    name: "Kerala kasavu saree",
    category: "kerala",
    tag: "Onam & Vishu",
    desc: "Off-white cotton saree with a gold kasavu border and a woven pallu, for festivals and weddings.",
    specs: [["Yarn", "80s / 100s cotton"], ["Length", "5.5 m + blouse piece"], ["Border", "Kasavu, plain or with colour lines"]],
    base: "#F3EBD7",
    borders: [{ c: "$", h: 3 }, { c: "gold", h: 16 }, { c: "$", h: 3 }],
    swap: "border",
    variant: "saree",
    options: [
      { name: "Gold", c: "gold" },
      { name: "Gold & maroon", c: "#7B1E2B" },
      { name: "Gold & green", c: "#1F5B45" }
    ]
  },
  {
    id: "kasavu-dhoti",
    image: "assets/products/kasavu-dhoti.jpg",
    name: "Kasavu dhoti",
    category: "kerala",
    tag: "Festive",
    desc: "Cream cotton dhoti with a broad gold kasavu border, plain or with a thin colour line.",
    specs: [["Yarn", "80s / 100s cotton"], ["Sizes", "2 m · 4 m"], ["Border", "1″ – 3″ kasavu + colour line"]],
    base: "#F3EBD7",
    borders: [{ c: "gold", h: 3 }, { c: "$", h: 3 }, { c: "gold", h: 14 }],
    swap: "border",
    options: [
      { name: "Gold only", c: "gold" },
      { name: "Maroon line", c: "#7B1E2B" },
      { name: "Green line", c: "#1F5B45" },
      { name: "Black line", c: "#1C1C21" }
    ]
  },
  {
    id: "motif-mundu",
    image: "assets/products/motif-mundu.jpg",
    name: "Motif border double mundu",
    category: "kerala",
    tag: "New design",
    desc: "White cotton double mundu with silver kasavu and a colour border carrying a small repeating pattern. The pattern is woven into the border, not printed.",
    specs: [["Yarn", "80s / 100s cotton"], ["Sizes", "4 m double · 2 m single"], ["Border", "2″ – 2½″, diamond, zigzag or temple motif"]],
    base: "#FFFFFF",
    borders: [{ c: "$", h: 2 }, { c: "$", h: 12 }, { c: "$", h: 2 }],
    swap: "border",
    options: [
      { name: "Navy", c: "#1F2F6B" },
      { name: "Maroon", c: "#7B1E2B" },
      { name: "Bottle green", c: "#1F5B45" },
      { name: "Teal", c: "#1E6B66" },
      { name: "Brown", c: "#6B4426" },
      { name: "Dusty orange", c: "#C2703D" }
    ]
  },

  /* ---------- Jari & classic dhoties ---------- */
  {
    id: "gold-jari",
    image: "assets/products/gold-jari.jpg",
    worn: "assets/home/gold-jari-worn.jpg",
    name: "Gold jari border dhoti",
    category: "jari",
    tag: "Wedding",
    desc: "White cotton dhoti with a woven gold jari border, for weddings, poojas and festivals.",
    specs: [["Yarn", "80s / 100s cotton"], ["Border", "½″ – 3″ gold jari"], ["Sizes", "2 m · 4 m · 9×5 sets"]],
    base: "#FFFFFF",
    borders: [{ c: "gold", h: 3 }, { c: "gold", h: 20 }, { c: "gold", h: 3 }]
  },
  {
    id: "karrikkan-dhoti",
    image: "assets/products/karrikkan-dhoti.jpg",
    worn: "assets/home/karrikkan-worn.jpg",
    name: "Karrikkan dhoti",
    category: "classic",
    tag: "Traditional",
    desc: "Our Karrikkan dhoti range in pure cotton. Ask us for the current designs, sizes and price list.",
    specs: [["Yarn", "Pure cotton"], ["Sizes", "2 m · 4 m"], ["Border", "Colour or jari"]],
    base: "#FCFBF7",
    borders: [{ c: "gold", h: 3 }, { c: "#7B1E2B", h: 9 }, { c: "gold", h: 3 }]
  },
  {
    id: "classic-white",
    image: "assets/products/classic-white.jpg",
    worn: "assets/home/classic-white-worn.jpg",
    name: "Classic white dhoti",
    category: "classic",
    tag: "Everyday",
    desc: "Bright white daily-wear dhoti with a fine self border. Soft, easy to wash and suited to regular repeat orders.",
    specs: [["Yarn", "60s / 80s cotton"], ["Sizes", "2 m single · 4 m double"], ["Border", "Self or ¼″ line"]],
    base: "#FCFBF7",
    borders: [{ c: "#D3CCBC", h: 3 }, { c: "#D3CCBC", h: 3 }]
  },
  {
    id: "cream-half-white",
    image: "assets/products/cream-half-white.jpg",
    worn: "assets/home/cream-half-white-worn.jpg",
    name: "Cream half-white dhoti",
    category: "classic",
    tag: "Natural",
    desc: "Natural half-white cotton with a soft hand-feel and a tonal border, for traditional and temple wear.",
    specs: [["Yarn", "60s / 80s cotton"], ["Sizes", "2 m · 4 m"], ["Finish", "Unbleached / half-bleached"]],
    base: "#F1E7D0",
    borders: [{ c: "#B99B5E", h: 3 }, { c: "#B99B5E", h: 8 }]
  },
  {
    id: "colour-jari",
    image: "assets/products/colour-jari.jpg",
    name: "Colour and jari border dhoti",
    category: "jari",
    tag: "Occasion",
    desc: "Colour border, plain or with a woven pattern, edged with gold jari lines. Choose from our shade range or send us your own shade.",
    specs: [["Yarn", "80s / 100s cotton"], ["Border", "1″ – 4″ colour + jari"], ["Sizes", "2 m · 4 m"]],
    base: "#FFFFFF",
    borders: [{ c: "gold", h: 3 }, { c: "$", h: 16 }, { c: "gold", h: 3 }],
    swap: "border",
    options: [
      { name: "Maroon", c: "#7B1E2B" },
      { name: "Green", c: "#1F5B45" },
      { name: "Navy", c: "#1F2F6B" },
      { name: "Purple", c: "#4B2463" },
      { name: "Mustard", c: "#C9962A" }
    ]
  },
  {
    id: "premium-double",
    image: "assets/products/premium-double.jpg",
    name: "Premium 2/100s double dhoti",
    category: "jari",
    tag: "Premium",
    desc: "Two-ply 100s cotton with a fine drape and a slim gold jari line, for premium showrooms.",
    specs: [["Yarn", "2/100s cotton"], ["Sizes", "4 m double (3.6 m on request)"], ["Border", "¼″ – ½″ gold jari"]],
    base: "#FFFFFF",
    borders: [{ c: "gold", h: 5 }, { c: "gold", h: 2 }]
  },

  /* ---------- Colour ---------- */
  {
    id: "colour-border",
    image: "assets/products/colour-border.jpg",
    name: "Colour border dhoti",
    category: "colour",
    tag: "Traditional",
    desc: "White dhoti with a solid colour border in maroon, green, navy, black, red and other shades.",
    specs: [["Yarn", "60s / 80s cotton"], ["Border", "½″ – 2″ colour"], ["Sizes", "2 m · 4 m"]],
    base: "#FFFFFF",
    borders: [{ c: "$", h: 3 }, { c: "$", h: 12 }],
    swap: "border",
    options: [
      { name: "Maroon", c: "#7B1E2B" },
      { name: "Green", c: "#1F5B45" },
      { name: "Navy", c: "#1F2F6B" },
      { name: "Black", c: "#1C1C21" },
      { name: "Red", c: "#B3261E" }
    ]
  },
  {
    id: "devotional-colour",
    image: "assets/products/devotional-colour.jpg",
    name: "Devotional colour dhoti",
    category: "colour",
    tag: "Seasonal",
    desc: "Fully dyed dhoties in black, saffron, blue and green for pilgrimage seasons and religious wear.",
    specs: [["Yarn", "40s / 60s cotton"], ["Colours", "Fast, even dyeing"], ["Sizes", "2 m · 4 m"]],
    base: "#1C1C21",
    borders: [{ c: "gold", h: 4 }],
    swap: "base",
    options: [
      { name: "Black", c: "#1C1C21" },
      { name: "Saffron", c: "#D9711C" },
      { name: "Blue", c: "#1F3F8F" },
      { name: "Green", c: "#1F5B45" }
    ]
  },

  /* ---------- Ready-to-wear ---------- */
  {
    id: "velcro-ready-wear",
    image: "assets/products/velcro-ready-wear.jpg",
    name: "Ready-to-wear velcro dhoti",
    category: "readywear",
    tag: "Easy wear",
    desc: "Pre-stitched dhoti with an adjustable velcro waist and a side pocket. Easy for first-time wearers.",
    specs: [["Waist", "S – XXL, adjustable"], ["Pocket", "Side pocket"], ["Border", "Jari or colour"]],
    base: "#FFFFFF",
    borders: [{ c: "gold", h: 3 }, { c: "gold", h: 10 }],
    variant: "velcro"
  },
  {
    id: "kids-dhoti",
    image: "assets/products/kids-dhoti.jpg",
    name: "Kids dhoti",
    category: "readywear",
    tag: "Kids",
    desc: "Ready-to-wear dhoties for children with a velcro waist, for festivals and family functions.",
    specs: [["Ages", "1 – 14 years"], ["Waist", "Velcro, adjustable"], ["Border", "Jari or colour"]],
    base: "#FFFFFF",
    borders: [{ c: "$", h: 10 }],
    swap: "border",
    variant: "kids",
    options: [
      { name: "Gold", c: "gold" },
      { name: "Maroon", c: "#7B1E2B" },
      { name: "Green", c: "#1F5B45" }
    ]
  },

  /* ---------- Sets & gifting ---------- */
  {
    id: "panchakacham",
    image: "assets/products/panchakacham.jpg",
    name: "Panchakacham set",
    category: "sets",
    tag: "Ritual",
    desc: "Long traditional dhoti with a matching angavastram, for temple rituals, weddings and ceremonies.",
    specs: [["Sizes", "9×5 · 10×6 sets"], ["Yarn", "80s / 100s cotton"], ["Border", "Jari or colour + jari"]],
    base: "#FFFFFF",
    borders: [{ c: "gold", h: 3 }, { c: "$", h: 12 }, { c: "gold", h: 3 }],
    swap: "border",
    variant: "set",
    options: [
      { name: "Green", c: "#1F5B45" },
      { name: "Maroon", c: "#7B1E2B" },
      { name: "Gold", c: "gold" }
    ]
  },
  {
    id: "gift-set",
    image: "assets/products/gift-set.jpg",
    name: "Dhoti and angavastram gift set",
    category: "sets",
    tag: "Gifting",
    desc: "Matching dhoti and angavastram packed in a gift box, for weddings, festivals and corporate gifting.",
    specs: [["Contents", "Dhoti + angavastram"], ["Packing", "Gift box, your branding"], ["Border", "Gold or silver jari"]],
    base: "#FBF7EE",
    borders: [{ c: "gold", h: 3 }, { c: "gold", h: 14 }, { c: "gold", h: 3 }],
    variant: "gift"
  }
];
