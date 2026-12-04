export type Role = "admin" | "cashier" | "customer";

export type Category = string;

export const categories: Category[] = [
  "Engine Parts",
  "Brake System",
  "Suspension",
  "Electrical",
  "Filters",
  "Lighting",
  "Body Parts",
  "Accessories",
];

export const vehicleModels = [
  "Corolla",
  "Yaris",
  "Hilux",
  "Fortuner",
  "Land Cruiser",
  "Prius",
  "Vitz",
] as const;

export type VehicleModel = (typeof vehicleModels)[number];

export type Compatibility = {
  model: VehicleModel;
  years: number[];
  variants?: string[];
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  partNumber: string;
  category: Category;
  price: number;
  stock: number;
  description: string;
  compatibility: Compatibility[];
  condition: "New" | "Used";
  image: string;
  tag?: string;
};

export type SaleItem = { productId: string; quantity: number; price: number };

export type Transaction = {
  id: string;
  date: string;
  customer: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  taxRate: number;
  total: number;
  paymentMethod: "Cash" | "Card" | "Bank transfer";
  amountReceived: number;
  change: number;
  channel: "POS" | "Online";
};

export type RegisteredCustomer = {
  name: string;
  email: string;
  password: string;
  phone: string;
};

export type StoreState = {
  products: Product[];
  transactions: Transaction[];
  wishlist: string[];
  customerName: string;
  customerPhone: string;
  categories: Category[];
  maxDiscountPercent: number;
  registeredCustomers: RegisteredCustomer[];
};

export const initialProducts: Product[] = [
  {
    id: "p1",
    name: "Genuine Oil Filter",
    sku: "TOY-FIL-001",
    partNumber: "90915-YZZE1",
    category: "Filters",
    price: 2850,
    stock: 24,
    description: "Genuine Toyota oil filter for clean, reliable engine protection.",
    compatibility: [
      { model: "Corolla", years: [2020, 2021, 2022, 2023, 2024], variants: ["1.6L", "1.8L"] },
      { model: "Yaris", years: [2020, 2021, 2022, 2023], variants: ["1.3L", "1.5L"] },
    ],
    condition: "New",
    image: "/parts/oil-filter.svg",
    tag: "Best seller",
  },
  {
    id: "p2",
    name: "Front Brake Pad Set",
    sku: "TOY-BRK-014",
    partNumber: "04465-0D140",
    category: "Brake System",
    price: 12500,
    stock: 5,
    description: "Front axle brake pad set with dependable everyday stopping performance.",
    compatibility: [
      { model: "Corolla", years: [2019, 2020, 2021, 2022, 2023, 2024], variants: ["1.6L", "1.8L"] },
      { model: "Yaris", years: [2021, 2022, 2023], variants: ["1.3L"] },
    ],
    condition: "New",
    image: "/parts/brake-pads.svg",
    tag: "Low stock",
  },
  {
    id: "p3",
    name: "Air Filter Element",
    sku: "TOY-FIL-009",
    partNumber: "17801-0T060",
    category: "Filters",
    price: 3850,
    stock: 18,
    description: "Precision-fit air filter designed to help keep engine intake air clean.",
    compatibility: [
      { model: "Corolla", years: [2020, 2021, 2022, 2023], variants: ["1.6L", "1.8L"] },
      { model: "Yaris", years: [2020, 2021, 2022, 2023], variants: ["1.3L", "1.5L"] },
    ],
    condition: "New",
    image: "/parts/air-filter.svg",
  },
  {
    id: "p4",
    name: "Alternator Assembly",
    sku: "TOY-ELC-023",
    partNumber: "27060-0T240",
    category: "Electrical",
    price: 42500,
    stock: 3,
    description: "Replacement alternator assembly for the listed Toyota vehicle variants.",
    compatibility: [
      { model: "Corolla", years: [2019, 2020, 2021], variants: ["1.6L"] },
      { model: "Yaris", years: [2020, 2021], variants: ["1.3L"] },
    ],
    condition: "New",
    image: "/parts/alternator.svg",
    tag: "Low stock",
  },
  {
    id: "p5",
    name: "Front Shock Absorber",
    sku: "TOY-SUS-006",
    partNumber: "48510-09P90",
    category: "Suspension",
    price: 18500,
    stock: 12,
    description: "Front suspension shock absorber for a more composed ride.",
    compatibility: [
      { model: "Corolla", years: [2020, 2021, 2022, 2023], variants: ["1.6L", "1.8L"] },
    ],
    condition: "New",
    image: "/parts/shock-absorber.svg",
  },
  {
    id: "p6",
    name: "LED Headlamp Assembly",
    sku: "TOY-LGT-018",
    partNumber: "81110-02N20",
    category: "Lighting",
    price: 68000,
    stock: 0,
    description: "Left-side LED headlamp assembly; confirm side before ordering.",
    compatibility: [
      { model: "Corolla", years: [2020, 2021, 2022], variants: ["1.8L"] },
    ],
    condition: "New",
    image: "/parts/headlamp.svg",
    tag: "Out of stock",
  },
  {
    id: "p7",
    name: "Engine Mount Bracket",
    sku: "TOY-ENG-031",
    partNumber: "12315-0T150",
    category: "Engine Parts",
    price: 14750,
    stock: 9,
    description: "Engine mount bracket for the specified Toyota model years and variants.",
    compatibility: [
      { model: "Corolla", years: [2019, 2020, 2021, 2022], variants: ["1.6L"] },
      { model: "Yaris", years: [2020, 2021], variants: ["1.3L"] },
    ],
    condition: "New",
    image: "/parts/engine-mount.svg",
  },
  {
    id: "p8",
    name: "Side Mirror, Right",
    sku: "TOY-BDY-042",
    partNumber: "87910-02K20",
    category: "Body Parts",
    price: 22500,
    stock: 7,
    description: "Right-side power-adjustable mirror for the listed vehicle fitment.",
    compatibility: [
      { model: "Corolla", years: [2020, 2021, 2022, 2023], variants: ["1.6L", "1.8L"] },
    ],
    condition: "New",
    image: "/parts/side-mirror.svg",
  },
  {
    id: "p9",
    name: "Cabin Air Filter",
    sku: "TOY-FIL-022",
    partNumber: "87139-0D010",
    category: "Filters",
    price: 3250,
    stock: 15,
    description: "Cabin air filter replacement for the specified vehicle fitment.",
    compatibility: [
      { model: "Yaris", years: [2020, 2021, 2022, 2023, 2024], variants: ["1.3L", "1.5L"] },
      { model: "Corolla", years: [2021, 2022, 2023, 2024], variants: ["1.8L"] },
    ],
    condition: "New",
    image: "/parts/air-filter.svg",
  },
  {
    id: "p10",
    name: "Rear Brake Shoe Set",
    sku: "TOY-BRK-029",
    partNumber: "04495-0D110",
    category: "Brake System",
    price: 9800,
    stock: 11,
    description: "Rear axle brake shoe replacement set for the listed Toyota models.",
    compatibility: [
      { model: "Vitz", years: [2018, 2019, 2020], variants: ["1.0L", "1.3L"] },
    ],
    condition: "New",
    image: "/parts/brake-pads.svg",
  },
  {
    id: "p11",
    name: "Hilux Oil Filter Element",
    sku: "TOY-FIL-035",
    partNumber: "04152-0V010",
    category: "Filters",
    price: 4250,
    stock: 14,
    description: "Oil filter element for the specified Hilux model years and engine variant.",
    compatibility: [
      { model: "Hilux", years: [2020, 2021, 2022, 2023, 2024], variants: ["2.8L Diesel"] },
    ],
    condition: "New",
    image: "/parts/oil-filter.svg",
  },
  {
    id: "p12",
    name: "Fortuner Front Brake Pads",
    sku: "TOY-BRK-037",
    partNumber: "04465-0K240",
    category: "Brake System",
    price: 19800,
    stock: 6,
    description: "Front axle brake pads for the listed Fortuner model years and engine.",
    compatibility: [
      { model: "Fortuner", years: [2021, 2022, 2023, 2024], variants: ["2.8L Diesel"] },
    ],
    condition: "New",
    image: "/parts/brake-pads.svg",
  },
  {
    id: "p13",
    name: "Land Cruiser Air Filter",
    sku: "TOY-FIL-041",
    partNumber: "17801-38050",
    category: "Filters",
    price: 7800,
    stock: 8,
    description: "Engine air filter for the listed Land Cruiser model and engine variant.",
    compatibility: [
      { model: "Land Cruiser", years: [2022, 2023, 2024], variants: ["3.5L Twin Turbo"] },
    ],
    condition: "New",
    image: "/parts/air-filter.svg",
  },
  {
    id: "p14",
    name: "Prius Front Brake Pad Set",
    sku: "TOY-BRK-044",
    partNumber: "04465-47170",
    category: "Brake System",
    price: 17200,
    stock: 4,
    description: "Front brake pad set for the specified Prius hybrid model years.",
    compatibility: [
      { model: "Prius", years: [2018, 2019, 2020, 2021], variants: ["1.8L Hybrid"] },
    ],
    condition: "New",
    image: "/parts/brake-pads.svg",
    tag: "Low stock",
  },
  {
    id: "p15",
    name: "Vitz Spark Plug",
    sku: "TOY-ELC-051",
    partNumber: "90919-01253",
    category: "Electrical",
    price: 2150,
    stock: 26,
    description: "Replacement spark plug for the listed Vitz engine variants.",
    compatibility: [
      { model: "Vitz", years: [2018, 2019, 2020], variants: ["1.0L", "1.3L"] },
    ],
    condition: "New",
    image: "/parts/spark-plug.svg",
  },
];

export const initialTransactions: Transaction[] = [
  {
    id: "ORD-2481",
    date: "2025-02-19T13:45:00.000Z",
    customer: "Ahmed Khan",
    items: [{ productId: "p1", quantity: 2, price: 2850 }, { productId: "p3", quantity: 1, price: 3850 }],
    subtotal: 9550,
    discount: 0,
    taxRate: 0,
    total: 9550,
    paymentMethod: "Cash",
    amountReceived: 10000,
    change: 450,
    channel: "POS",
  },
  {
    id: "ORD-2479",
    date: "2025-02-19T12:18:00.000Z",
    customer: "Sarah Khan",
    items: [{ productId: "p2", quantity: 1, price: 12500 }],
    subtotal: 12500,
    discount: 0,
    taxRate: 0,
    total: 12500,
    paymentMethod: "Card",
    amountReceived: 12500,
    change: 0,
    channel: "Online",
  },
  {
    id: "ORD-2478",
    date: "2025-02-19T10:52:00.000Z",
    customer: "Walk-in customer",
    items: [{ productId: "p5", quantity: 1, price: 18500 }],
    subtotal: 18500,
    discount: 500,
    taxRate: 0,
    total: 18000,
    paymentMethod: "Cash",
    amountReceived: 20000,
    change: 2000,
    channel: "POS",
  },
  {
    id: "ORD-2477",
    date: "2025-02-18T16:33:00.000Z",
    customer: "Usman Ali",
    items: [{ productId: "p8", quantity: 1, price: 22500 }],
    subtotal: 22500,
    discount: 0,
    taxRate: 0,
    total: 22500,
    paymentMethod: "Bank transfer",
    amountReceived: 22500,
    change: 0,
    channel: "Online",
  },
];

export const demoAccounts = [
  { role: "admin" as const, label: "Administrator", email: "admin@toyotaparts.pk", password: "admin123", initials: "AK" },
  { role: "cashier" as const, label: "Cashier", email: "cashier@toyotaparts.pk", password: "cashier123", initials: "RM" },
  { role: "customer" as const, label: "Customer", email: "customer@example.com", password: "customer123", initials: "SK" },
];

export const formatPKR = (amount: number) =>
  `Rs ${Math.round(amount).toLocaleString("en-PK")}`;
