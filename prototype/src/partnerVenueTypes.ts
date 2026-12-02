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

export type PartnerCategory = "Food & Drinks" | "Sports & Fitness";

export const PARTNER_SUBCATEGORIES: Record<PartnerCategory, string[]> = {
  "Food & Drinks": ["Café", "Restaurant", "Bar", "Bistro", "Lounge"],
  "Sports & Fitness": [
    "Padel",
    "Tennis",
    "Badminton",
    "Football",
    "Swimming",
    "Gym",
    "HYROX",
    "Muay Thai",
    "Karate",
    "Judo",
    "Boxing",
    "Functional Training",
  ],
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

export type PartnerVenue = {
  id: string;
  name: string;
  legalName: string;
  category: PartnerCategory;
  subcategory: string;
  location: string;
  address: string;
  bookingContact: string;
  businessContact: string;
  email: string;
  website?: string;
  openingHours: string;
  openingSchedule?: DayOpeningHours[];
  benefit: string;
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
  agreementAccepted: boolean;
};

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
    benefit: "10% Meetvoy Discount",
    active: true,
  },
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
    benefit: "10% Meetvoy Discount",
    active: true,
  },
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
    benefit: "10% Meetvoy Discount",
    active: true,
  },
  {
    id: "pv-pulse-fitness",
    name: "Pulse Fitness",
    legalName: "Pulse Wellness Studio LLC",
    category: "Sports & Fitness",
    subcategory: "Gym / HYROX",
    location: "Business Bay",
    address: "Bay Square, Building 4, Business Bay, Dubai",
    bookingContact: "+971 50 000 0104",
    businessContact: "+971 4 555 0104",
    email: "hello@pulsefitness.ae",
    openingHours: "6:00 AM – 10:00 PM",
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
  agreementAccepted: false,
});

export const seedPartnerState = (
  memberName = "Aisha Sharma",
  phone = "501234567"
): PartnerPrototypeState => ({
  venues: seedPartnerVenues(),
  application: seedPartnerApplication(memberName, phone),
  transactions: [],
});
