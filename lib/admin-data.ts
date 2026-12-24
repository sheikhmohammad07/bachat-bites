export type PartnerStatus = "live" | "pending" | "suspended";

export type AdminPartner = {
  id: string;
  name: string;
  owner: string;
  area: string;
  cuisine: string;
  initials: string;
  tint: "saffron" | "leaf" | "chili" | "cream";
  status: PartnerStatus;
  rating: number | null;
  orders: number;
  gmv: number;
  commission: number;
  joined: string;
  submitted?: string;
  phone: string;
  email: string;
  expectedBoxes?: number;
  docs?: { label: string; uploaded: boolean }[];
  note?: string;
};

export const adminPartners: AdminPartner[] = [
  {
    id: "ap-1",
    name: "Biryani Bazaar",
    owner: "Tariq Mehmood",
    area: "Bahadurabad",
    cuisine: "Desi",
    initials: "BB",
    tint: "saffron",
    status: "live",
    rating: 4.8,
    orders: 342,
    gmv: 170658,
    commission: 25599,
    joined: "Aug 2026",
    phone: "0300 1112233",
    email: "salaam@biryanibazaar.pk",
  },
  {
    id: "ap-2",
    name: "Bun Kebab Co.",
    owner: "Usman Tariq",
    area: "Clifton",
    cuisine: "Fast Food",
    initials: "BK",
    tint: "leaf",
    status: "live",
    rating: 4.6,
    orders: 286,
    gmv: 85514,
    commission: 12827,
    joined: "Jul 2026",
    phone: "0301 4456677",
    email: "orders@bunkebab.pk",
  },
  {
    id: "ap-3",
    name: "Slice Squad",
    owner: "Hassan Ali",
    area: "Gulshan-e-Iqbal",
    cuisine: "Fast Food",
    initials: "SS",
    tint: "chili",
    status: "live",
    rating: 4.7,
    orders: 198,
    gmv: 118602,
    commission: 17790,
    joined: "Sep 2026",
    phone: "0321 5558899",
    email: "hello@slicesquad.pk",
  },
  {
    id: "ap-4",
    name: "Bake House 21",
    owner: "Mariam Javed",
    area: "DHA Phase 6",
    cuisine: "Bakery",
    initials: "BH",
    tint: "chili",
    status: "live",
    rating: 4.9,
    orders: 162,
    gmv: 72738,
    commission: 10911,
    joined: "Aug 2026",
    phone: "0333 7771234",
    email: "bakes@bakehouse21.pk",
  },
  {
    id: "ap-5",
    name: "Salad Wala",
    owner: "Areeba Khan",
    area: "Zamzama",
    cuisine: "Healthy",
    initials: "SW",
    tint: "leaf",
    status: "live",
    rating: 4.8,
    orders: 124,
    gmv: 49476,
    commission: 7421,
    joined: "Oct 2026",
    phone: "0345 2223344",
    email: "team@saladwala.pk",
  },
  {
    id: "ap-6",
    name: "Grill Point",
    owner: "Imran Shah",
    area: "North Nazimabad",
    cuisine: "BBQ",
    initials: "GP",
    tint: "saffron",
    status: "live",
    rating: 4.5,
    orders: 147,
    gmv: 124803,
    commission: 18720,
    joined: "Sep 2026",
    phone: "0300 8889900",
    email: "grillpoint@example.pk",
    note: "1 open food-safety report — under review.",
  },
  {
    id: "ap-7",
    name: "Saddar Dhaba",
    owner: "Naveed Butt",
    area: "Saddar",
    cuisine: "Desi",
    initials: "SD",
    tint: "cream",
    status: "live",
    rating: 4.6,
    orders: 211,
    gmv: 73669,
    commission: 11050,
    joined: "Jun 2026",
    phone: "0312 3334455",
    email: "saddardhaba@example.pk",
    note: "Food handler certificate expires in 5 days.",
  },
  {
    id: "ap-8",
    name: "Lahori Chaska",
    owner: "Kamran Sheikh",
    area: "PECHS",
    cuisine: "Desi",
    initials: "LC",
    tint: "chili",
    status: "suspended",
    rating: 4.1,
    orders: 64,
    gmv: 22336,
    commission: 3350,
    joined: "Nov 2026",
    phone: "0322 9990011",
    email: "lahorichaska@example.pk",
    note: "Suspended after 2 hygiene complaints. Payouts on hold.",
  },
  {
    id: "ap-9",
    name: "Karahi Kings",
    owner: "Faisal Mehmood",
    area: "Gulshan-e-Iqbal",
    cuisine: "Desi",
    initials: "KK",
    tint: "saffron",
    status: "pending",
    rating: null,
    orders: 0,
    gmv: 0,
    commission: 0,
    joined: "—",
    submitted: "2 hrs ago",
    phone: "0300 5551122",
    email: "faisal@karahikings.pk",
    expectedBoxes: 12,
    docs: [
      { label: "CNIC of owner", uploaded: true },
      { label: "NTN / business registration", uploaded: true },
      { label: "Halal certification", uploaded: true },
      { label: "Kitchen & storage photos", uploaded: true },
      { label: "Food handler certificate", uploaded: true },
    ],
    note: "Single branch in Gulshan Block 13. Wants to start with dinner boxes.",
  },
  {
    id: "ap-10",
    name: "Sweet Tooth Bakery",
    owner: "Mariam Javed",
    area: "DHA Phase 6",
    cuisine: "Bakery",
    initials: "ST",
    tint: "chili",
    status: "pending",
    rating: null,
    orders: 0,
    gmv: 0,
    commission: 0,
    joined: "—",
    submitted: "5 hrs ago",
    phone: "0333 6662211",
    email: "hello@sweettooth.pk",
    expectedBoxes: 8,
    docs: [
      { label: "CNIC of owner", uploaded: true },
      { label: "NTN / business registration", uploaded: true },
      { label: "Halal certification", uploaded: false },
      { label: "Kitchen & storage photos", uploaded: true },
      { label: "Food handler certificate", uploaded: false },
    ],
    note: "Awaiting halal certificate and food handler training proof.",
  },
  {
    id: "ap-11",
    name: "Bun Bunker",
    owner: "Danish Ali",
    area: "Clifton",
    cuisine: "Fast Food",
    initials: "BB",
    tint: "leaf",
    status: "pending",
    rating: null,
    orders: 0,
    gmv: 0,
    commission: 0,
    joined: "—",
    submitted: "Yesterday",
    phone: "0321 4445566",
    email: "danish@bunbunker.pk",
    expectedBoxes: 15,
    docs: [
      { label: "CNIC of owner", uploaded: true },
      { label: "NTN / business registration", uploaded: true },
      { label: "Halal certification", uploaded: true },
      { label: "Kitchen & storage photos", uploaded: true },
      { label: "Food handler certificate", uploaded: true },
    ],
    note: "New burger joint near Boat Basin. Kitchen inspection scheduled.",
  },
  {
    id: "ap-12",
    name: "Chai Chaska",
    owner: "Nida Rehman",
    area: "Bahadurabad",
    cuisine: "Desi",
    initials: "CC",
    tint: "saffron",
    status: "pending",
    rating: null,
    orders: 0,
    gmv: 0,
    commission: 0,
    joined: "—",
    submitted: "Yesterday",
    phone: "0345 8887766",
    email: "nida@chaichaska.pk",
    expectedBoxes: 10,
    docs: [
      { label: "CNIC of owner", uploaded: true },
      { label: "NTN / business registration", uploaded: false },
      { label: "Halal certification", uploaded: true },
      { label: "Kitchen & storage photos", uploaded: true },
      { label: "Food handler certificate", uploaded: true },
    ],
    note: "Chai and paratha café — strong evening footfall. Needs NTN docs.",
  },
];

export type AdminOrderStatus =
  | "new"
  | "preparing"
  | "ready"
  | "collected"
  | "cancelled"
  | "flagged";

export type AdminOrder = {
  id: string;
  code: string;
  customer: string;
  customerInitials: string;
  kitchen: string;
  area: string;
  item: string;
  amount: number;
  status: AdminOrderStatus;
  placedAt: string;
  pickup: string;
  payment: "Pay at pickup" | "Paid online";
  flagReason?: string;
  refunded?: boolean;
};

export const adminOrders: AdminOrder[] = [
  {
    id: "ao-1",
    code: "BB-4821",
    customer: "Ayesha Khan",
    customerInitials: "AK",
    kitchen: "Dastarkhwan Foods",
    area: "Clifton",
    item: "Chicken Biryani Jumbo Box",
    amount: 499,
    status: "new",
    placedAt: "6:42 PM",
    pickup: "9:00 – 11:00 PM",
    payment: "Pay at pickup",
  },
  {
    id: "ao-2",
    code: "BB-4820",
    customer: "Hamza Raza",
    customerInitials: "HR",
    kitchen: "Dastarkhwan Foods",
    area: "Clifton",
    item: "Bun & Curry Combo",
    amount: 299,
    status: "new",
    placedAt: "6:38 PM",
    pickup: "7:00 – 9:00 PM",
    payment: "Paid online",
  },
  {
    id: "ao-3",
    code: "BB-4819",
    customer: "Zainab Siddiqui",
    customerInitials: "ZS",
    kitchen: "Biryani Bazaar",
    area: "Bahadurabad",
    item: "Chicken Biryani Jumbo Box",
    amount: 998,
    status: "preparing",
    placedAt: "6:31 PM",
    pickup: "9:00 – 11:00 PM",
    payment: "Paid online",
  },
  {
    id: "ao-4",
    code: "BB-4817",
    customer: "Fatima Noor",
    customerInitials: "FN",
    kitchen: "Slice Squad",
    area: "Gulshan-e-Iqbal",
    item: "Chicken Tikka Pizza",
    amount: 599,
    status: "ready",
    placedAt: "6:20 PM",
    pickup: "8:00 – 10:00 PM",
    payment: "Paid online",
  },
  {
    id: "ao-5",
    code: "BB-4814",
    customer: "Ali Raza",
    customerInitials: "AR",
    kitchen: "Grill Point",
    area: "North Nazimabad",
    item: "Seekh & Tikka Platter",
    amount: 849,
    status: "flagged",
    placedAt: "6:02 PM",
    pickup: "9:30 – 11:30 PM",
    payment: "Paid online",
    flagReason: "Food safety report — customer says seekh was undercooked.",
  },
  {
    id: "ao-6",
    code: "BB-4811",
    customer: "Sana Malik",
    customerInitials: "SM",
    kitchen: "Bake House 21",
    area: "DHA Phase 6",
    item: "Midnight Cake Box",
    amount: 449,
    status: "collected",
    placedAt: "5:44 PM",
    pickup: "6:00 – 9:00 PM",
    payment: "Paid online",
  },
  {
    id: "ao-7",
    code: "BB-4808",
    customer: "Bilal Ahmed",
    customerInitials: "BA",
    kitchen: "Bun Kebab Co.",
    area: "Clifton",
    item: "Bun & Curry Combo",
    amount: 598,
    status: "collected",
    placedAt: "5:30 PM",
    pickup: "7:00 – 9:00 PM",
    payment: "Pay at pickup",
  },
  {
    id: "ao-8",
    code: "BB-4805",
    customer: "Hira Tariq",
    customerInitials: "HT",
    kitchen: "Saddar Dhaba",
    area: "Saddar",
    item: "Naan, Karahi & Samosa Combo",
    amount: 349,
    status: "cancelled",
    placedAt: "5:18 PM",
    pickup: "8:30 – 10:30 PM",
    payment: "Pay at pickup",
  },
  {
    id: "ao-9",
    code: "BB-4801",
    customer: "Usman Sheikh",
    customerInitials: "US",
    kitchen: "Salad Wala",
    area: "Zamzama",
    item: "Protein Power Bowl",
    amount: 399,
    status: "ready",
    placedAt: "5:05 PM",
    pickup: "1:00 – 3:00 PM",
    payment: "Paid online",
  },
  {
    id: "ao-10",
    code: "BB-4797",
    customer: "Areeba Khan",
    customerInitials: "AK",
    kitchen: "Loaf & Ladle",
    area: "PECHS",
    item: "Sourdough & Pastry Bundle",
    amount: 349,
    status: "collected",
    placedAt: "4:48 PM",
    pickup: "6:00 – 8:00 PM",
    payment: "Pay at pickup",
  },
  {
    id: "ao-11",
    code: "BB-4793",
    customer: "Danish Ali",
    customerInitials: "DA",
    kitchen: "Slice Squad",
    area: "Gulshan-e-Iqbal",
    item: "Chicken Tikka Pizza",
    amount: 599,
    status: "preparing",
    placedAt: "4:33 PM",
    pickup: "8:00 – 10:00 PM",
    payment: "Paid online",
  },
  {
    id: "ao-12",
    code: "BB-4789",
    customer: "Mariam Javed",
    customerInitials: "MJ",
    kitchen: "Biryani Bazaar",
    area: "Bahadurabad",
    item: "Chicken Biryani Jumbo Box",
    amount: 499,
    status: "collected",
    placedAt: "4:15 PM",
    pickup: "9:00 – 11:00 PM",
    payment: "Paid online",
  },
];

export type SettlementStatus = "pending" | "processing" | "paid" | "on_hold";

export type AdminSettlement = {
  id: string;
  partner: string;
  partnerInitials: string;
  area: string;
  period: string;
  orders: number;
  gross: number;
  commission: number;
  net: number;
  status: SettlementStatus;
  requestedAt: string;
  method: string;
  reference?: string;
  note?: string;
};

export const adminSettlements: AdminSettlement[] = [
  {
    id: "st-1",
    partner: "Biryani Bazaar",
    partnerInitials: "BB",
    area: "Bahadurabad",
    period: "Today",
    orders: 11,
    gross: 4790,
    commission: 718,
    net: 4072,
    status: "pending",
    requestedAt: "Today · 11:02 AM",
    method: "Meezan Bank •••• 4821",
  },
  {
    id: "st-2",
    partner: "Bake House 21",
    partnerInitials: "BH",
    area: "DHA Phase 6",
    period: "Today",
    orders: 7,
    gross: 3143,
    commission: 471,
    net: 2672,
    status: "pending",
    requestedAt: "Today · 11:05 AM",
    method: "HBL •••• 7300",
  },
  {
    id: "st-3",
    partner: "Dastarkhwan Foods",
    partnerInitials: "DF",
    area: "Clifton",
    period: "Today",
    orders: 32,
    gross: 14824,
    commission: 2224,
    net: 12600,
    status: "processing",
    requestedAt: "Today · 11:06 AM",
    method: "Meezan Bank •••• 4821",
    reference: "MEZN-884151",
  },
  {
    id: "st-4",
    partner: "Slice Squad",
    partnerInitials: "SS",
    area: "Gulshan-e-Iqbal",
    period: "Today",
    orders: 14,
    gross: 8386,
    commission: 1258,
    net: 7128,
    status: "processing",
    requestedAt: "Today · 11:08 AM",
    method: "JazzCash •••• 0912",
    reference: "JC-229104",
  },
  {
    id: "st-5",
    partner: "Grill Point",
    partnerInitials: "GP",
    area: "North Nazimabad",
    period: "Today",
    orders: 9,
    gross: 7641,
    commission: 1146,
    net: 6495,
    status: "on_hold",
    requestedAt: "Today · 11:09 AM",
    method: "UBL •••• 5520",
    note: "On hold — open food-safety report on order BB-4814.",
  },
  {
    id: "st-6",
    partner: "Lahori Chaska",
    partnerInitials: "LC",
    area: "PECHS",
    period: "Today",
    orders: 4,
    gross: 1396,
    commission: 209,
    net: 1187,
    status: "on_hold",
    requestedAt: "Today · 11:10 AM",
    method: "Meezan Bank •••• 1107",
    note: "On hold — partner suspended pending hygiene review.",
  },
  {
    id: "st-7",
    partner: "Bun Kebab Co.",
    partnerInitials: "BK",
    area: "Clifton",
    period: "Yesterday",
    orders: 18,
    gross: 7860,
    commission: 1179,
    net: 6681,
    status: "paid",
    requestedAt: "Yesterday · 11:04 AM",
    method: "Meezan Bank •••• 4821",
    reference: "MEZN-883904",
  },
  {
    id: "st-8",
    partner: "Salad Wala",
    partnerInitials: "SW",
    area: "Zamzama",
    period: "Yesterday",
    orders: 12,
    gross: 4788,
    commission: 718,
    net: 4070,
    status: "paid",
    requestedAt: "Yesterday · 11:07 AM",
    method: "HBL •••• 6621",
    reference: "HBL-771205",
  },
  {
    id: "st-9",
    partner: "Saddar Dhaba",
    partnerInitials: "SD",
    area: "Saddar",
    period: "Yesterday",
    orders: 15,
    gross: 5235,
    commission: 785,
    net: 4450,
    status: "paid",
    requestedAt: "Yesterday · 11:11 AM",
    method: "JazzCash •••• 4470",
    reference: "JC-228990",
  },
  {
    id: "st-10",
    partner: "Biryani Bazaar",
    partnerInitials: "BB",
    area: "Bahadurabad",
    period: "22 Dec",
    orders: 21,
    gross: 10479,
    commission: 1572,
    net: 8907,
    status: "paid",
    requestedAt: "22 Dec · 11:03 AM",
    method: "Meezan Bank •••• 4821",
    reference: "MEZN-883410",
  },
];

export type CustomerStatus = "active" | "new" | "at-risk" | "blocked";

export type AdminCustomer = {
  id: string;
  name: string;
  initials: string;
  tint: "saffron" | "leaf" | "chili" | "cream";
  phone: string;
  email: string;
  area: string;
  orders: number;
  meals: number;
  saved: number;
  joined: string;
  lastOrder: string;
  status: CustomerStatus;
  favouriteKitchen: string;
  notes?: string;
};

export const adminCustomers: AdminCustomer[] = [
  {
    id: "ac-1",
    name: "Ayesha Khan",
    initials: "AK",
    tint: "saffron",
    phone: "0300 1234567",
    email: "ayesha.khan@example.com",
    area: "Clifton",
    orders: 14,
    meals: 16,
    saved: 9450,
    joined: "Aug 2026",
    lastOrder: "Today · BB-4821",
    status: "active",
    favouriteKitchen: "Biryani Bazaar",
  },
  {
    id: "ac-2",
    name: "Zainab Siddiqui",
    initials: "ZS",
    tint: "chili",
    phone: "0333 5550192",
    email: "zainab.s@example.com",
    area: "DHA Phase 6",
    orders: 22,
    meals: 27,
    saved: 15200,
    joined: "Jun 2026",
    lastOrder: "Today · BB-4819",
    status: "active",
    favouriteKitchen: "Bake House 21",
  },
  {
    id: "ac-3",
    name: "Fatima Noor",
    initials: "FN",
    tint: "leaf",
    phone: "0345 2227788",
    email: "fatima.noor@example.com",
    area: "PECHS",
    orders: 18,
    meals: 21,
    saved: 12800,
    joined: "Jul 2026",
    lastOrder: "Today · BB-4817",
    status: "active",
    favouriteKitchen: "Slice Squad",
  },
  {
    id: "ac-4",
    name: "Hamza Raza",
    initials: "HR",
    tint: "leaf",
    phone: "0321 9876543",
    email: "hamza.raza@example.com",
    area: "Gulshan-e-Iqbal",
    orders: 9,
    meals: 11,
    saved: 6100,
    joined: "Nov 2026",
    lastOrder: "Today · BB-4820",
    status: "new",
    favouriteKitchen: "Dastarkhwan Foods",
  },
  {
    id: "ac-5",
    name: "Bilal Ahmed",
    initials: "BA",
    tint: "cream",
    phone: "0301 4448821",
    email: "bilal.ahmed@example.com",
    area: "Bahadurabad",
    orders: 4,
    meals: 5,
    saved: 2650,
    joined: "Dec 2026",
    lastOrder: "Today · BB-4808",
    status: "new",
    favouriteKitchen: "Bun Kebab Co.",
  },
  {
    id: "ac-6",
    name: "Sana Malik",
    initials: "SM",
    tint: "chili",
    phone: "0308 1119930",
    email: "sana.malik@example.com",
    area: "Saddar",
    orders: 11,
    meals: 14,
    saved: 7850,
    joined: "Sep 2026",
    lastOrder: "Today · BB-4811",
    status: "active",
    favouriteKitchen: "Bake House 21",
  },
  {
    id: "ac-7",
    name: "Ali Raza",
    initials: "AR",
    tint: "saffron",
    phone: "0312 6663094",
    email: "ali.raza@example.com",
    area: "North Nazimabad",
    orders: 7,
    meals: 8,
    saved: 4200,
    joined: "Sep 2026",
    lastOrder: "12 days ago",
    status: "at-risk",
    favouriteKitchen: "Grill Point",
    notes: "Used to order weekly — no pickup in 12 days.",
  },
  {
    id: "ac-8",
    name: "Hira Tariq",
    initials: "HT",
    tint: "saffron",
    phone: "0322 3330055",
    email: "hira.tariq@example.com",
    area: "Zamzama",
    orders: 3,
    meals: 3,
    saved: 1580,
    joined: "Nov 2026",
    lastOrder: "Today · BB-4805",
    status: "blocked",
    favouriteKitchen: "Saddar Dhaba",
    notes: "Blocked after 2 no-shows in 30 days. Manual review required.",
  },
  {
    id: "ac-9",
    name: "Usman Sheikh",
    initials: "US",
    tint: "cream",
    phone: "0300 7774455",
    email: "usman.sheikh@example.com",
    area: "Gulshan-e-Iqbal",
    orders: 6,
    meals: 7,
    saved: 3890,
    joined: "Oct 2026",
    lastOrder: "Today · BB-4801",
    status: "active",
    favouriteKitchen: "Salad Wala",
  },
];

export type AlertSeverity = "high" | "medium" | "low";
export type AlertStatus = "open" | "investigating" | "resolved";
export type AlertCategory = "safety" | "refund" | "ops" | "compliance" | "quality";

export type AdminAlert = {
  id: string;
  title: string;
  body: string;
  category: AlertCategory;
  severity: AlertSeverity;
  status: AlertStatus;
  partner?: string;
  orderCode?: string;
  time: string;
  assignee?: string;
  resolution?: string;
};

export const adminAlerts: AdminAlert[] = [
  {
    id: "al-1",
    title: "Food safety report — Grill Point",
    body: "Customer reports undercooked seekh in order BB-4814. Photo attached. Partner has been contacted and payout is on hold.",
    category: "safety",
    severity: "high",
    status: "open",
    partner: "Grill Point",
    orderCode: "BB-4814",
    time: "12 min ago",
  },
  {
    id: "al-2",
    title: "Refund requested — missing item",
    body: "Ayesha Khan says raita and salan were missing from order BB-4821. Kitchen has not responded yet.",
    category: "refund",
    severity: "high",
    status: "open",
    partner: "Dastarkhwan Foods",
    orderCode: "BB-4821",
    time: "24 min ago",
  },
  {
    id: "al-3",
    title: "Pickup delay — Bake House 21",
    body: "3 orders are 20+ minutes past their pickup window and still marked “ready”. Customers have been notified.",
    category: "ops",
    severity: "medium",
    status: "investigating",
    partner: "Bake House 21",
    time: "41 min ago",
    assignee: "Sara (Ops)",
  },
  {
    id: "al-4",
    title: "Partner documents expiring",
    body: "Saddar Dhaba’s food handler certificate expires in 5 days. Ask the partner to upload the renewed certificate.",
    category: "compliance",
    severity: "medium",
    status: "open",
    partner: "Saddar Dhaba",
    time: "1 hr ago",
  },
  {
    id: "al-5",
    title: "Rating dip — Bun Kebab Co.",
    body: "Average rating slipped from 4.8 to 4.5 over 7 days, driven by 3 late-pickup reviews.",
    category: "quality",
    severity: "low",
    status: "open",
    partner: "Bun Kebab Co.",
    time: "2 hrs ago",
  },
  {
    id: "al-6",
    title: "Payout hold — Lahori Chaska",
    body: "Settlement of Rs. 1,187 held automatically after partner was suspended for hygiene complaints.",
    category: "compliance",
    severity: "medium",
    status: "resolved",
    partner: "Lahori Chaska",
    time: "Yesterday",
    assignee: "Bilal (Finance)",
    resolution: "Confirmed hold until hygiene re-inspection clears.",
  },
];

export type AdminActivity = {
  id: string;
  time: string;
  actor: string;
  action: string;
  tone: "info" | "good" | "warn";
};

export const adminActivityLog: AdminActivity[] = [
  {
    id: "act-1",
    time: "11:09 AM",
    actor: "System",
    action: "Auto-held payout for Grill Point pending safety review.",
    tone: "warn" as const,
  },
  {
    id: "act-2",
    time: "11:06 AM",
    actor: "Bilal (Finance)",
    action: "Approved settlement batch of Rs. 32,474 to 4 partners.",
    tone: "good" as const,
  },
  {
    id: "act-3",
    time: "10:48 AM",
    actor: "Sara (Ops)",
    action: "Opened investigation for pickup delays at Bake House 21.",
    tone: "info" as const,
  },
  {
    id: "act-4",
    time: "10:15 AM",
    actor: "Ayesha (Trust)",
    action: "Verified halal documents for Karahi Kings.",
    tone: "good" as const,
  },
  {
    id: "act-5",
    time: "9:52 AM",
    actor: "System",
    action: "Bun Bunker submitted a new partner application.",
    tone: "info" as const,
  },
];

export type AdminNotification = {
  id: string;
  title: string;
  body: string;
  time: string;
  tone: "info" | "good" | "warn";
};

export const adminNotifications: AdminNotification[] = [
  {
    id: "an-1",
    title: "High-priority safety report",
    body: "Grill Point · order BB-4814 — customer reports undercooked seekh.",
    time: "12 min ago",
    tone: "warn" as const,
  },
  {
    id: "an-2",
    title: "4 kitchens awaiting verification",
    body: "Karahi Kings, Sweet Tooth Bakery, Bun Bunker and Chai Chaska need review.",
    time: "1 hr ago",
    tone: "info" as const,
  },
  {
    id: "an-3",
    title: "Settlement batch ready",
    body: "Rs. 32,474 across 4 partner payouts is ready to settle.",
    time: "2 hrs ago",
    tone: "good" as const,
  },
];

export type AdminWeeklyBar = { day: string; value: number; amount: number };

export const adminWeeklyBars: AdminWeeklyBar[] = [
  { day: "Mon", value: 58, amount: 142000 },
  { day: "Tue", value: 64, amount: 156400 },
  { day: "Wed", value: 61, amount: 149800 },
  { day: "Thu", value: 72, amount: 171200 },
  { day: "Fri", value: 84, amount: 198600 },
  { day: "Sat", value: 94, amount: 224300 },
  { day: "Sun", value: 78, amount: 186400 },
];
