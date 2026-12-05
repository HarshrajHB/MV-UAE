export type PrototypePerspective = "member" | "owner" | "admin";

export type VenueApplicationStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Pre-Approved"
  | "Additional Information Required"
  | "Approved"
  | "Rejected"
  | "Active"
  | "Suspended";

export type MerchantStatus =
  | "Not Connected"
  | "Pending Verification"
  | "Approved"
  | "Additional Information Required"
  | "Rejected";

export type PaymentStatus =
  | "Not Started"
  | "Payment Pending"
  | "Payment Failed"
  | "Paid";

export type PartnerCategory =
  | "Food & Drinks"
  | "Sports & Fitness"
  | "Wellness"
  | "Shopping"
  | "Going Out"
  | "Explore Dubai"
  | "Day Trips & Outdoors"
  | "Festivals & Holidays"
  | "Life Admin";

export const PARTNER_CATEGORIES: PartnerCategory[] = [
  "Food & Drinks",
  "Sports & Fitness",
  "Wellness",
  "Shopping",
  "Going Out",
  "Explore Dubai",
  "Day Trips & Outdoors",
  "Festivals & Holidays",
  "Life Admin",
];

export const PARTNER_SUBCATEGORIES: Record<PartnerCategory, string[]> = {
  "Food & Drinks": ["Coffee", "Café", "Friday brunch", "Dinner", "Karak & shawarma", "Restaurant", "Bar", "Bistro", "Lounge"],
  "Sports & Fitness": [
    "Padel",
    "Gym",
    "Gym buddy",
    "Running",
    "Yoga",
    "Tennis",
    "Badminton",
    "Football",
    "Swimming",
    "HYROX",
    "Boxing",
    "Muay Thai",
    "Karate",
    "Judo",
    "Functional Training",
  ],
  Wellness: ["Yoga", "Pilates", "Meditation", "Mobility", "Breathwork", "Spa & Recovery"],
  Shopping: ["Mall day", "Gold & Spice Souk", "Furniture run", "Second opinion", "Boutique & Concept Store"],
  "Going Out": ["Cinema", "Comedy night", "Concert", "Match screening", "Live Music & Lounges"],
  "Explore Dubai": ["Old Dubai", "Museums & culture", "Gallery visits", "Heritage & Tours"],
  "Day Trips & Outdoors": ["Beach walk", "Hiking", "Desert outing", "Kayaking & Water Sports"],
  "Festivals & Holidays": ["National Day", "Eid", "Diwali", "Christmas", "Seasonal Pop-ups"],
  "Life Admin": ["Errands", "Flat viewing", "Moving day", "Co-working & Study"],
};

export type UnavailabilityMode =
  | "1h"
  | "2h"
  | "3h"
  | "today"
  | "day"
  | "custom"
  | "manual";

export type VenueUnavailability = {
  active: boolean;
  mode: UnavailabilityMode;
  startIso?: string;
  endIso?: string;
  label: string;
};

export type DayOpeningHours = {
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  open: boolean;
  from: string;
  till: string;
};

export type VenueBookingPlan = {
  id: string;
  title: string;
  date: string;
  time: string;
  status: string;
  partnerVenueId?: string;
  people: string[];
  capacity: number;
  activity: string;
};

export const defaultOpeningSchedule = (): DayOpeningHours[] => [
  { day: "Monday", open: true, from: "08:00", till: "22:00" },
  { day: "Tuesday", open: true, from: "08:00", till: "22:00" },
  { day: "Wednesday", open: true, from: "08:00", till: "22:00" },
  { day: "Thursday", open: true, from: "08:00", till: "22:00" },
  { day: "Friday", open: true, from: "08:00", till: "22:00" },
  { day: "Saturday", open: true, from: "09:00", till: "22:00" },
  { day: "Sunday", open: false, from: "09:00", till: "22:00" },
];

export const formatOpeningHours = (schedule: DayOpeningHours[]): string => {
  const openDays = schedule.filter((d) => d.open);
  if (!openDays.length) return "Closed all week";
  const allSame =
    openDays.length === 7 &&
    openDays.every((d) => d.from === openDays[0].from && d.till === openDays[0].till);
  if (allSame) return `Daily · ${openDays[0].from} – ${openDays[0].till}`;
  if (openDays.length <= 2) {
    return openDays.map((d) => `${d.day.slice(0, 3)} ${d.from}–${d.till}`).join(", ");
  }
  const sameHours = openDays.every((d) => d.from === openDays[0].from && d.till === openDays[0].till);
  const closed = schedule.filter((d) => !d.open).map((d) => d.day.slice(0, 3));
  if (sameHours && closed.length) {
    return `${openDays.length} days · ${openDays[0].from} – ${openDays[0].till} (Closed ${closed.join(", ")})`;
  }
  return `${openDays.length} days open · ${openDays[0].day.slice(0, 3)} ${openDays[0].from}–${openDays[0].till}`;
};

export type PartnerOfferOption = "discount" | "package" | "first_visit";

export type PartnerMemberOffer = {
  offerTypes: PartnerOfferOption[];
  discountPercent: number;
  summary: string;
};

export const formatPartnerOffer = (offer?: PartnerMemberOffer, fallbackBenefit?: string): string => {
  if (!offer || !offer.offerTypes.length) {
    return offer?.summary?.trim() || fallbackBenefit || "10% Meetvoy Discount";
  }
  if (offer.summary.trim()) return offer.summary.trim();
  const parts: string[] = [];
  if (offer.offerTypes.includes("discount")) parts.push(`${offer.discountPercent || 10}% Off`);
  if (offer.offerTypes.includes("first_visit")) parts.push("Free First-Visit Perk");
  if (offer.offerTypes.includes("package")) parts.push("Package / Bundle Deal");
  return parts.join(" + ") || fallbackBenefit || "10% Meetvoy Discount";
};

export type PartnerVenue = {
  id: string;
  name: string;
  legalName: string;
  category: PartnerCategory;
  subcategory: string;
  categories?: PartnerCategory[];
  subcategories?: string[];
  location: string;
  address: string;
  bookingContact: string;
  businessContact: string;
  email: string;
  website?: string;
  openingHours: string;
  openingSchedule?: DayOpeningHours[];
  coverPhoto?: string;
  shortDescription?: string;
  benefit: string;
  additionalOffer?: string;
  memberOffer?: PartnerMemberOffer;
  active: boolean;
  isUserSubmitted?: boolean;
  unavailability?: VenueUnavailability;
};

export type PartnerTransaction = {
  id: string;
  planId: string;
  planTitle: string;
  venueId: string;
  venueName: string;
  memberName: string;
  originalAmount: number;
  discountAmount: number;
  payableAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: "Card" | "Apple Pay" | "Google Pay";
  transactionRef?: string;
  createdAt: string;
  paidAt?: string;
};

export type DocUpload = {
  uploaded: boolean;
  fileName: string;
};

export type PartnerApplication = {
  status: VenueApplicationStatus;
  adminNote?: string;
  correctionFields?: string[];
  aboutYou: {
    fullName: string;
    mobile: string;
    email: string;
    relationship: "Business Owner" | "Co-owner" | "Authorized Representative" | "Business Manager";
    designation: string;
    authDoc: string;
  };
  aboutBusiness: {
    legalName: string;
    publicName: string;
    category: PartnerCategory;
    subcategory: string;
    categories?: PartnerCategory[];
    subcategories?: string[];
    contactNumber: string;
    bookingContact: string;
    email: string;
    website: string;
    regNumber: string;
    openingHours: string;
    openingSchedule?: DayOpeningHours[];
  };
  locationInfo: {
    country: string;
    city: string;
    area: string;
    address: string;
  };
  docs: {
    tradeLicence: DocUpload;
    ownershipAuth: DocUpload;
    taxReg: DocUpload;
    extraDocs?: DocUpload[];
  };
  merchant: {
    mode: "new" | "existing";
    status: MerchantStatus;
    reference: string;
    businessName: string;
    accountHolder: string;
    businessEmail: string;
    bankName: string;
    iban: string;
    country: string;
    currency: string;
  };
  additionalOffer?: string;
  memberOffer?: PartnerMemberOffer;
  agreementAccepted: boolean;
};

export const PV_CORRECTION_ITEMS = [
  "Venue Name & Location",
  "Booking / Management Contact",
  "Trade Licence",
  "Ownership / Authorization",
  "Tax Registration",
] as const;

export const PV_MAP_PINS = [
  { name: "Jumeirah Lakes Towers", short: "JLT", x: 24, y: 58 },
  { name: "Dubai Marina", short: "Marina", x: 14, y: 66 },
  { name: "Jumeirah", short: "Jumeirah", x: 42, y: 42 },
  { name: "Al Quoz", short: "Al Quoz", x: 52, y: 54 },
  { name: "Downtown Dubai", short: "Downtown", x: 64, y: 36 },
  { name: "Business Bay", short: "Business Bay", x: 62, y: 48 },
  { name: "DIFC", short: "DIFC", x: 74, y: 28 },
];

export type PartnerPrototypeState = {
  venues: PartnerVenue[];
  application: PartnerApplication;
  transactions: PartnerTransaction[];
};

export const roundMoney = (val: number) => Math.round(val * 100) / 100;

export const calcPartnerDiscount = (amount: number) => {
  const clean = roundMoney(Math.max(0, amount));
  const discount = roundMoney(clean * 0.1);
  const payable = roundMoney(clean - discount);
  return { original: clean, discount, payable };
};

export const isValidPhoneWithCountryCode = (phone: string) =>
  /^\+\d{1,4}[\s\d-]{6,15}$/.test(phone.trim());

export const isVenueUnavailableAt = (
  venue: PartnerVenue | undefined,
  dateStr: string,
  timeStr: string
): boolean => {
  const u = venue?.unavailability;
  if (!u || !u.active) return false;
  if (u.mode === "manual") return true;
  if (!u.startIso || !u.endIso) return true;
  const now = Date.now();
  const endMs = new Date(u.endIso).getTime();
  // Auto-expire if restriction window has already passed
  if (!Number.isNaN(endMs) && now > endMs) return false;
  if (!dateStr || !timeStr) return false;
  const targetMs = new Date(`${dateStr}T${timeStr}`).getTime();
  const startMs = new Date(u.startIso).getTime();
  if (Number.isNaN(targetMs) || Number.isNaN(startMs) || Number.isNaN(endMs)) return false;
  return targetMs >= startMs && targetMs <= endMs;
};

export const seedPartnerVenues = (): PartnerVenue[] => [
  // Food & Drinks — Café (4)
  {
    id: "pv-cluster-brew",
    name: "Cluster Brew Café",
    legalName: "Cluster Hospitality LLC",
    category: "Food & Drinks",
    subcategory: "Café",
    location: "JLT Cluster D",
    address: "Ground Floor, Lake Terrace Tower, JLT Cluster D, Dubai",
    bookingContact: "+971 50 000 0101",
    businessContact: "+971 4 555 0101",
    email: "hello@clusterbrew.ae",
    website: "https://clusterbrew.ae",
    openingHours: "8:00 AM – 10:00 PM",
    coverPhoto: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Specialty pour-over coffee & quiet lakeside seating in JLT.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-roast-marina",
    name: "Marina Roast House",
    legalName: "Marina Roast Café LLC",
    category: "Food & Drinks",
    subcategory: "Café",
    location: "Dubai Marina",
    address: "Marina Walk, Pier 7 Side, Dubai Marina",
    bookingContact: "+971 50 000 0105",
    businessContact: "+971 4 555 0105",
    email: "hello@marinaroast.ae",
    openingHours: "7:30 AM – 11:00 PM",
    coverPhoto: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Artisan espresso, croissants & waterfront terrace tables.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-palm-matcha",
    name: "Kite & Bean Espresso",
    legalName: "Kite Bean Hospitality LLC",
    category: "Food & Drinks",
    subcategory: "Café",
    location: "Jumeirah",
    address: "Al Wasl Road, Villa 14, Jumeirah 2, Dubai",
    bookingContact: "+971 50 000 0106",
    businessContact: "+971 4 555 0106",
    email: "hi@kitebean.ae",
    openingHours: "7:00 AM – 9:30 PM",
    coverPhoto: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Bright courtyard café known for matcha, cold brew & group tables.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-downtown-bake",
    name: "Boulevard Bakery & Coffee",
    legalName: "Boulevard Bake LLC",
    category: "Food & Drinks",
    subcategory: "Café",
    location: "Downtown Dubai",
    address: "Mohammed Bin Rashid Blvd, Downtown Dubai",
    bookingContact: "+971 50 000 0107",
    businessContact: "+971 4 555 0107",
    email: "hello@blvdbakery.ae",
    openingHours: "8:00 AM – 11:00 PM",
    coverPhoto: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Fresh sourdough, pastries & cozy indoor booths.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },

  // Food & Drinks — Restaurant / Bistro / Lounge (4)
  {
    id: "pv-saffron-salt",
    name: "Saffron & Salt",
    legalName: "Saffron Dining LLC",
    category: "Food & Drinks",
    subcategory: "Restaurant",
    location: "Dubai Marina",
    address: "Marina Promenade, Dubai Marina",
    bookingContact: "+971 50 000 0102",
    businessContact: "+971 4 555 0102",
    email: "hello@saffronsalt.ae",
    openingHours: "12:00 PM – 11:00 PM",
    coverPhoto: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Mediterranean sharing plates & Friday brunch overlooking the marina.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-olive-bistro",
    name: "Olive & Vine Bistro",
    legalName: "Olive Vine Dining LLC",
    category: "Food & Drinks",
    subcategory: "Bistro",
    location: "DIFC",
    address: "Gate Village Building 3, DIFC, Dubai",
    bookingContact: "+971 50 000 0108",
    businessContact: "+971 4 555 0108",
    email: "tables@olivevine.ae",
    openingHours: "12:00 PM – 11:30 PM",
    coverPhoto: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Warm European bistro ideal for evening dinners & small groups.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-creek-lounge",
    name: "Al Seef Terrace Kitchen",
    legalName: "Seef Culinary LLC",
    category: "Food & Drinks",
    subcategory: "Restaurant",
    location: "Al Seef",
    address: "Al Seef Waterfront Promenade, Dubai",
    bookingContact: "+971 50 000 0109",
    businessContact: "+971 4 555 0109",
    email: "book@alseefkitchen.ae",
    openingHours: "11:00 AM – 12:00 AM",
    coverPhoto: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Modern Levantine grill with open-air creek views.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },

  // Sports & Fitness — Padel (3)
  {
    id: "pv-lakeside-padel",
    name: "Lakeside Padel Club",
    legalName: "Lakeside Sports Club LLC",
    category: "Sports & Fitness",
    subcategory: "Padel",
    location: "Jumeirah Lake Towers",
    address: "Courts 1–6, JLT Parkside Promenade, Dubai",
    bookingContact: "+971 50 000 0103",
    businessContact: "+971 4 555 0103",
    email: "bookings@lakesidepadel.ae",
    openingHours: "6:00 AM – 11:00 PM",
    coverPhoto: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=640&q=80",
    shortDescription: "6 panoramic outdoor padel courts with racket rentals & lounge.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-alquoz-padel",
    name: "Warehouse Padel Arena",
    legalName: "Arena Padel Sports LLC",
    category: "Sports & Fitness",
    subcategory: "Padel",
    location: "Al Quoz",
    address: "Street 14, Al Quoz Industrial 3, Dubai",
    bookingContact: "+971 50 000 0110",
    businessContact: "+971 4 555 0110",
    email: "play@warehousepadel.ae",
    openingHours: "6:00 AM – 12:00 AM",
    coverPhoto: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Air-conditioned indoor padel courts & post-match smoothie bar.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-palm-padel",
    name: "Crescent Padel & Tennis",
    legalName: "Crescent Racquet Club LLC",
    category: "Sports & Fitness",
    subcategory: "Padel",
    location: "Palm Jumeirah",
    address: "West Beach Access, Palm Jumeirah, Dubai",
    bookingContact: "+971 50 000 0111",
    businessContact: "+971 4 555 0111",
    email: "courts@crescentpadel.ae",
    openingHours: "6:30 AM – 10:30 PM",
    coverPhoto: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Breezy coastal padel & tennis courts for friendly doubles.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },

  // Sports & Fitness — Gym / HYROX / Boxing / Functional Training (3)
  {
    id: "pv-pulse-fitness",
    name: "Pulse Fitness",
    legalName: "Pulse Wellness Studio LLC",
    category: "Sports & Fitness",
    subcategory: "Gym",
    location: "Business Bay",
    address: "Bay Square, Building 4, Business Bay, Dubai",
    bookingContact: "+971 50 000 0104",
    businessContact: "+971 4 555 0104",
    email: "hello@pulsefitness.ae",
    openingHours: "6:00 AM – 10:00 PM",
    coverPhoto: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Modern strength floor, HYROX turf & group conditioning.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-iron-boxing",
    name: "Apex Boxing & Conditioning",
    legalName: "Apex Combat Studio LLC",
    category: "Sports & Fitness",
    subcategory: "Boxing",
    location: "Dubai Marina",
    address: "Marina Gate 2, Podium Level, Dubai Marina",
    bookingContact: "+971 50 000 0112",
    businessContact: "+971 4 555 0112",
    email: "ring@apexboxing.ae",
    openingHours: "6:00 AM – 10:00 PM",
    coverPhoto: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Bag work, technical boxing & high-energy partner circuits.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-fit-functional",
    name: "Foundry Functional Lab",
    legalName: "Foundry Athletics LLC",
    category: "Sports & Fitness",
    subcategory: "Functional Training",
    location: "JLT Cluster O",
    address: "O2 Residence, Ground Floor, JLT, Dubai",
    bookingContact: "+971 50 000 0113",
    businessContact: "+971 4 555 0113",
    email: "train@foundrylab.ae",
    openingHours: "5:30 AM – 9:30 PM",
    coverPhoto: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=640&q=80",
    shortDescription: "Small-group functional training & weekend team workouts.",
    benefit: "10% Meetvoy Discount",
    active: true,
  },
];

export const seedPartnerApplication = (
  memberName = "Aisha Sharma",
  phone = "501234567"
): PartnerApplication => ({
  status: "Draft",
  aboutYou: {
    fullName: memberName || "Aisha Sharma",
    mobile: phone.startsWith("+") ? phone : `+971 ${phone}`,
    email: "aisha.sharma@clusterbrew.ae",
    relationship: "Business Owner",
    designation: "Founder & Managing Partner",
    authDoc: "Owner_Authorization_Letter.pdf",
  },
  aboutBusiness: {
    legalName: "Cluster Hospitality LLC",
    publicName: "Cluster Brew Café",
    category: "Food & Drinks",
    subcategory: "Café",
    contactNumber: "+971 4 555 0101",
    bookingContact: "+971 50 000 0101",
    email: "hello@clusterbrew.ae",
    website: "https://clusterbrew.ae",
    regNumber: "DED-849201",
    openingHours: "8:00 AM – 10:00 PM",
  },
  locationInfo: {
    country: "United Arab Emirates",
    city: "Dubai",
    area: "JLT Cluster D",
    address: "Ground Floor, Lake Terrace Tower, JLT Cluster D, Dubai",
  },
  docs: {
    tradeLicence: { uploaded: false, fileName: "" },
    ownershipAuth: { uploaded: false, fileName: "" },
    taxReg: { uploaded: false, fileName: "" },
  },
  merchant: {
    mode: "new",
    status: "Not Connected",
    reference: "",
    businessName: "Cluster Hospitality LLC",
    accountHolder: "Aisha Sharma",
    businessEmail: "finance@clusterbrew.ae",
    bankName: "Emirates NBD",
    iban: "AE07 0331 2345 6789 0123 456",
    country: "United Arab Emirates",
    currency: "AED",
  },
  additionalOffer: "",
  agreementAccepted: false,
});

export const seedPartnerTransactions = (): PartnerTransaction[] => {
  const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
  return [
    {
      id: "txn-demo-1019",
      planId: "demo-past-coffee-1",
      planTitle: "Coffee & Catch-up",
      venueId: "pv-cluster-brew",
      venueName: "Cluster Brew Café",
      memberName: "Maya",
      originalAmount: 240,
      discountAmount: 24,
      payableAmount: 216,
      paymentStatus: "Paid",
      paymentMethod: "Apple Pay",
      transactionRef: "TXN-1019",
      createdAt: daysAgo(2),
      paidAt: daysAgo(2).slice(0, 10),
    },
    {
      id: "txn-demo-1014",
      planId: "demo-past-coffee-2",
      planTitle: "Morning Espresso Social",
      venueId: "pv-cluster-brew",
      venueName: "Cluster Brew Café",
      memberName: "Priya",
      originalAmount: 185,
      discountAmount: 18.5,
      payableAmount: 166.5,
      paymentStatus: "Paid",
      paymentMethod: "Card",
      transactionRef: "TXN-1014",
      createdAt: daysAgo(5),
      paidAt: daysAgo(5).slice(0, 10),
    },
  ];
};

export const seedPartnerState = (
  memberName = "Aisha Sharma",
  phone = "501234567"
): PartnerPrototypeState => ({
  venues: seedPartnerVenues(),
  application: seedPartnerApplication(memberName, phone),
  transactions: seedPartnerTransactions(),
});
