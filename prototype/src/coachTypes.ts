export type CoachCategory =
  | "Sports"
  | "Fitness"
  | "Wellness"
  | "Food & Drinks"
  | "Shopping"
  | "Going Out"
  | "Explore Dubai"
  | "Day Trips & Outdoors"
  | "Festivals & Holidays"
  | "Life Admin";

export const COACH_CATEGORIES: CoachCategory[] = [
  "Sports",
  "Fitness",
  "Wellness",
  "Food & Drinks",
  "Shopping",
  "Going Out",
  "Explore Dubai",
  "Day Trips & Outdoors",
  "Festivals & Holidays",
  "Life Admin",
];

export const COACH_DISCIPLINES: Record<CoachCategory, string[]> = {
  Sports: [
    "Cricket",
    "Padel",
    "Tennis",
    "Badminton",
    "Football",
    "Swimming",
    "Basketball",
    "Golf",
  ],
  Fitness: [
    "Personal Training",
    "HYROX",
    "Functional Training",
    "Boxing",
    "Muay Thai",
    "Karate",
    "Judo",
    "MMA",
  ],
  Wellness: ["Yoga", "Pilates", "Meditation", "Mobility", "Breathwork"],
  "Food & Drinks": ["Coffee Tasting", "Cooking & Baking", "Nutrition Coaching", "Barista Basics"],
  Shopping: ["Personal Styling", "Wardrobe Curation", "Souk & Local Finds"],
  "Going Out": ["Social Confidence", "Comedy & Improv", "Music & DJ Basics"],
  "Explore Dubai": ["Photography Walks", "Heritage & Culture Guiding", "Art & Gallery Walks"],
  "Day Trips & Outdoors": ["Hiking", "Beach Fitness", "Desert Trekking", "Kayaking & Paddle"],
  "Festivals & Holidays": ["Cultural Hosting", "Event & Gathering Prep"],
  "Life Admin": ["Productivity & Habits", "Relocation & City Setup", "Public Speaking"],
};

export const COACH_AREAS = [
  "Jumeirah Lake Towers",
  "Dubai Marina",
  "Business Bay",
  "Al Quoz",
  "Downtown Dubai",
  "Jumeirah",
  "Dubai Sports City",
];

export const COACH_PARTNER_VENUES = [
  "Lakeside Padel Club – JLT",
  "Pulse Fitness – Business Bay",
  "Strike Training Academy – Al Quoz",
  "Dubai Sports Centre – Dubai Marina",
];

export type CoachAppStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Additional Information Required"
  | "Rejected"
  | "Admin Approved";

export type CoachProfileStatus =
  | "Setup Incomplete"
  | "Ready for Activation"
  | "Active"
  | "Temporarily Inactive"
  | "Suspended";

export type CoachMerchantStatus =
  | "Not Connected"
  | "Pending"
  | "Approved"
  | "Additional Information Required"
  | "Rejected";

export type CoachSessionStatus =
  | "Draft"
  | "Published"
  | "Full"
  | "Cancelled"
  | "Completed";

export type CoachRequestStatus =
  | "Submitted"
  | "Awaiting Coach Response"
  | "Coach Accepted"
  | "Alternative Proposed"
  | "Member Accepted"
  | "Awaiting Payment"
  | "Confirmed"
  | "Rejected"
  | "Withdrawn"
  | "Expired"
  | "Cancelled"
  | "Completed";

export type CoachPaymentStatus =
  | "Not Started"
  | "Pending"
  | "Failed"
  | "Paid"
  | "Refund Required";

export type CoachingMode = "Online Only" | "Offline Only" | "Both Online and Offline";
export type SessionMode = "Online" | "Offline";
export type SessionFormat = "Individual" | "Group";
export type SkillLevel = "Beginner" | "Intermediate" | "Advanced" | "All Levels";
export type PricingUnit = "Per Session" | "Per Hour" | "Per Participant";

export type CoachDocItem = {
  id: string;
  docType: string;
  required: boolean;
  uploaded: boolean;
  fileName: string;
  issuingOrg: string;
  expiryDate: string;
  notApplicable: boolean;
  naReason: string;
};

export type CoachDayAvailability = {
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  active: boolean;
  ranges: { from: string; till: string }[];
};

export type CoachPricingRate = {
  id: string;
  discipline: string;
  mode: SessionMode;
  format: SessionFormat;
  price: number;
  durationMins: number;
  unit: PricingUnit;
};

export type CoachOfferOption = "free_first" | "discount" | "package";

export type CoachMemberOffer = {
  offerTypes: CoachOfferOption[];
  discountPercent: number;
  summary: string;
};

export const formatCoachOffer = (offer?: CoachMemberOffer, additionalOffer?: string): string => {
  if (additionalOffer?.trim()) return additionalOffer.trim();
  if (!offer || !offer.offerTypes.length) {
    return offer?.summary?.trim() || "";
  }
  if (offer.summary.trim()) return offer.summary.trim();
  const parts: string[] = [];
  if (offer.offerTypes.includes("free_first")) parts.push("Free First Session");
  if (offer.offerTypes.includes("discount")) parts.push(`${offer.discountPercent || 10}% Off`);
  if (offer.offerTypes.includes("package")) parts.push("Package Deal");
  return parts.join(" + ");
};

export type CoachProfile = {
  id: string;
  name: string;
  photo: string;
  verified: boolean;
  certified: boolean;
  bio: string;
  experienceYears: number;
  languages: string[];
  categories: CoachCategory[];
  disciplines: string[];
  mode: CoachingMode;
  sessionFormatPref: "Individual" | "Group" | "Both Individual and Group";
  skillLevels: SkillLevel[];
  country: string;
  city: string;
  preferredAreas: string[];
  preferredVenues: string[];
  availability: CoachDayAvailability[];
  pricing: CoachPricingRate[];
  indicativePrice: number;
  additionalOffer?: string;
  memberOffer?: CoachMemberOffer;
  status: CoachProfileStatus;
  isUserSubmitted?: boolean;
};

export type CoachApplication = {
  id: string;
  status: CoachAppStatus;
  submittedAt?: string;
  adminNote?: string;
  fullName: string;
  photo: string;
  mobile: string;
  email: string;
  verified: boolean;
  bio: string;
  experienceYears: string;
  languages: string[];
  categories: CoachCategory[];
  disciplines: string[];
  additionalOffer?: string;
  memberOffer?: CoachMemberOffer;
  docs: CoachDocItem[];
  declarationAccepted: boolean;
  // Secondary Setup (CO-06 to CO-13)
  merchant: {
    mode: "new" | "existing";
    status: CoachMerchantStatus;
    reference: string;
    accountHolder: string;
    businessName: string;
    contact: string;
    bankName: string;
    iban: string;
    currency: string;
  };
  preferencesSaved: boolean;
  mode: CoachingMode;
  sessionFormatPref: "Individual" | "Group" | "Both Individual and Group";
  skillLevels: SkillLevel[];
  locationsSaved: boolean;
  country: string;
  city: string;
  preferredAreas: string[];
  preferredVenues: string[];
  availabilitySaved: boolean;
  availability: CoachDayAvailability[];
  pricingSaved: boolean;
  pricing: CoachPricingRate[];
  agreementAccepted: boolean;
  profileStatus: CoachProfileStatus;
};

export type CoachSession = {
  id: string;
  coachId: string;
  coachName: string;
  coachPhoto: string;
  title: string;
  category: CoachCategory;
  discipline: string;
  description: string;
  mode: SessionMode;
  format: SessionFormat;
  date: string;
  time: string;
  durationMins: number;
  skillLevel: SkillLevel;
  capacity: number;
  minParticipants?: number;
  participants: string[];
  price: number;
  area: string;
  venueName: string;
  address: string;
  facilityConfirmed: boolean;
  meetingLink?: string;
  equipment?: string;
  instructions?: string;
  status: CoachSessionStatus;
  paymentStatus?: CoachPaymentStatus;
};

export type CoachRequestProposal = {
  date: string;
  time: string;
  durationMins: number;
  mode: SessionMode;
  area: string;
  venueName: string;
  price: number;
  meetingLink?: string;
  note?: string;
};

export type CoachSessionRequest = {
  id: string;
  memberName: string;
  memberTier: "Buddy" | "Close Buddy";
  coachId: string;
  coachName: string;
  coachPhoto: string;
  discipline: string;
  date: string;
  time: string;
  durationMins: number;
  mode: SessionMode;
  format: SessionFormat;
  participantsCount: number;
  skillLevel: SkillLevel;
  area: string;
  venueName: string;
  requirements: string;
  indicativePrice: number;
  status: CoachRequestStatus;
  proposal?: CoachRequestProposal;
  finalDate?: string;
  finalTime?: string;
  finalDurationMins?: number;
  finalMode?: SessionMode;
  finalArea?: string;
  finalVenueName?: string;
  finalPrice?: number;
  meetingLink?: string;
  rejectReason?: string;
  paymentStatus: CoachPaymentStatus;
  transactionRef?: string;
  createdAt: string;
};

export type CoachTransaction = {
  id: string;
  ref: string;
  title: string;
  coachId: string;
  coachName: string;
  memberName: string;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  status: CoachPaymentStatus;
  paymentMethod: "Card" | "Apple Pay" | "Google Pay";
  createdAt: string;
};

export type DemoMemberPreset = {
  id: string;
  name: string;
  tier: "Buddy" | "Close Buddy";
  area: string;
  verified: boolean;
  preferences: string[];
};

export const DEMO_MEMBER_PRESETS: DemoMemberPreset[] = [
  {
    id: "aisha",
    name: "Aisha Sharma",
    tier: "Close Buddy",
    area: "JLT, Dubai",
    verified: true,
    preferences: ["Padel", "HYROX", "Yoga", "Fitness", "Sports & Fitness"],
  },
  {
    id: "maya",
    name: "Maya Patel",
    tier: "Close Buddy",
    area: "Business Bay, Dubai",
    verified: true,
    preferences: ["HYROX", "Functional Training", "Pilates"],
  },
  {
    id: "daniel",
    name: "Daniel Morgan",
    tier: "Buddy",
    area: "Dubai Marina",
    verified: true,
    preferences: ["Cricket", "Boxing", "Padel"],
  },
];

export type CoachModuleState = {
  application: CoachApplication;
  coaches: CoachProfile[];
  sessions: CoachSession[];
  requests: CoachSessionRequest[];
  transactions: CoachTransaction[];
  closeBuddyDiscountEnabled: boolean;
  closeBuddyDiscountPct: number;
  activeMemberPresetId: string;
};

export const defaultCoachAvailability = (): CoachDayAvailability[] => [
  { day: "Monday", active: true, ranges: [{ from: "06:00", till: "10:00" }] },
  { day: "Tuesday", active: false, ranges: [{ from: "08:00", till: "12:00" }] },
  { day: "Wednesday", active: true, ranges: [{ from: "17:00", till: "21:00" }] },
  { day: "Thursday", active: false, ranges: [{ from: "08:00", till: "12:00" }] },
  { day: "Friday", active: false, ranges: [{ from: "08:00", till: "12:00" }] },
  { day: "Saturday", active: true, ranges: [{ from: "07:00", till: "12:00" }] },
  { day: "Sunday", active: false, ranges: [{ from: "09:00", till: "13:00" }] },
];

export const defaultCoachDocs = (): CoachDocItem[] => [
  {
    id: "doc-cert",
    docType: "Coaching Certifications",
    required: true,
    uploaded: false,
    fileName: "",
    issuingOrg: "",
    expiryDate: "",
    notApplicable: false,
    naReason: "",
  },
  {
    id: "doc-qual",
    docType: "Professional Qualifications",
    required: true,
    uploaded: false,
    fileName: "",
    issuingOrg: "",
    expiryDate: "",
    notApplicable: false,
    naReason: "",
  },
  {
    id: "doc-licence",
    docType: "Professional Coaching Licence",
    required: false,
    uploaded: false,
    fileName: "",
    issuingOrg: "",
    expiryDate: "",
    notApplicable: false,
    naReason: "",
  },
  {
    id: "doc-trade",
    docType: "Business or Trade Licence",
    required: false,
    uploaded: false,
    fileName: "",
    issuingOrg: "",
    expiryDate: "",
    notApplicable: false,
    naReason: "",
  },
];

export const roundCoachMoney = (v: number) => Math.round(v * 100) / 100;

export const calcCoachCheckout = (
  price: number,
  isCloseBuddy: boolean,
  discountEnabled: boolean,
  discountPct = 10
) => {
  const original = roundCoachMoney(Math.max(0, price));
  const discount =
    isCloseBuddy && discountEnabled
      ? roundCoachMoney((original * discountPct) / 100)
      : 0;
  const finalAmount = roundCoachMoney(original - discount);
  return { original, discount, finalAmount };
};

const futureDate = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
};

export const seedCoaches = (): CoachProfile[] => [
  {
    id: "coach-lucia",
    name: "Lucía Ortega",
    photo: "https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=400&q=80",
    verified: true,
    certified: true,
    bio: "Friendly and experienced racket sports coach specializing in beginner development and group training.",
    experienceYears: 8,
    languages: ["English", "Spanish"],
    categories: ["Sports"],
    disciplines: ["Padel", "Tennis"],
    mode: "Offline Only",
    sessionFormatPref: "Both Individual and Group",
    skillLevels: ["Beginner", "Intermediate", "Advanced"],
    country: "United Arab Emirates",
    city: "Dubai",
    preferredAreas: ["Jumeirah Lake Towers", "Al Quoz"],
    preferredVenues: ["Lakeside Padel Club – JLT"],
    availability: defaultCoachAvailability(),
    pricing: [
      { id: "p-l1", discipline: "Padel", mode: "Offline", format: "Individual", price: 150, durationMins: 60, unit: "Per Session" },
      { id: "p-l2", discipline: "Padel", mode: "Offline", format: "Group", price: 120, durationMins: 90, unit: "Per Participant" },
    ],
    indicativePrice: 150,
    status: "Active",
  },
  {
    id: "coach-omar",
    name: "Omar Khan",
    photo: "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=400&q=80",
    verified: true,
    certified: true,
    bio: "Functional fitness coach focused on endurance, strength and training with like-minded people.",
    experienceYears: 6,
    languages: ["English", "Hindi"],
    categories: ["Fitness"],
    disciplines: ["HYROX", "Functional Training", "Personal Training"],
    mode: "Both Online and Offline",
    sessionFormatPref: "Both Individual and Group",
    skillLevels: ["All Levels"],
    country: "United Arab Emirates",
    city: "Dubai",
    preferredAreas: ["Business Bay", "Dubai Marina"],
    preferredVenues: ["Pulse Fitness – Business Bay"],
    availability: defaultCoachAvailability(),
    pricing: [
      { id: "p-o1", discipline: "HYROX", mode: "Offline", format: "Group", price: 75, durationMins: 60, unit: "Per Participant" },
      { id: "p-o2", discipline: "Personal Training", mode: "Offline", format: "Individual", price: 100, durationMins: 60, unit: "Per Session" },
    ],
    indicativePrice: 100,
    status: "Active",
  },
  {
    id: "coach-sara",
    name: "Sara Ali",
    photo: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=400&q=80",
    verified: true,
    certified: true,
    bio: "A welcoming wellness coach helping members improve flexibility, movement and mindfulness.",
    experienceYears: 5,
    languages: ["English", "Arabic"],
    categories: ["Wellness"],
    disciplines: ["Yoga", "Mobility", "Meditation"],
    mode: "Both Online and Offline",
    sessionFormatPref: "Both Individual and Group",
    skillLevels: ["Beginner", "Intermediate"],
    country: "United Arab Emirates",
    city: "Dubai",
    preferredAreas: ["Jumeirah", "Downtown Dubai"],
    preferredVenues: [],
    availability: defaultCoachAvailability(),
    pricing: [
      { id: "p-s1", discipline: "Yoga", mode: "Online", format: "Group", price: 45, durationMins: 45, unit: "Per Participant" },
      { id: "p-s2", discipline: "Yoga", mode: "Offline", format: "Individual", price: 60, durationMins: 60, unit: "Per Session" },
    ],
    indicativePrice: 60,
    status: "Active",
  },
  {
    id: "coach-daniel",
    name: "Daniel Smith",
    photo: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80",
    verified: true,
    certified: true,
    bio: "Cricket coach specializing in batting technique, bowling and recreational group training.",
    experienceYears: 10,
    languages: ["English"],
    categories: ["Sports"],
    disciplines: ["Cricket"],
    mode: "Offline Only",
    sessionFormatPref: "Both Individual and Group",
    skillLevels: ["All Levels"],
    country: "United Arab Emirates",
    city: "Dubai",
    preferredAreas: ["Dubai Sports City", "Al Quoz"],
    preferredVenues: [],
    availability: defaultCoachAvailability(),
    pricing: [
      { id: "p-d1", discipline: "Cricket", mode: "Offline", format: "Group", price: 90, durationMins: 90, unit: "Per Participant" },
      { id: "p-d2", discipline: "Cricket", mode: "Offline", format: "Individual", price: 120, durationMins: 60, unit: "Per Session" },
    ],
    indicativePrice: 120,
    status: "Active",
  },
  {
    id: "coach-ahmed",
    name: "Ahmed Rahman",
    photo: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=400&q=80",
    verified: true,
    certified: true,
    bio: "Martial arts coach helping members learn technique, improve fitness and build confidence.",
    experienceYears: 9,
    languages: ["English", "Arabic"],
    categories: ["Fitness"],
    disciplines: ["Muay Thai", "Boxing"],
    mode: "Offline Only",
    sessionFormatPref: "Both Individual and Group",
    skillLevels: ["Beginner", "Intermediate", "Advanced"],
    country: "United Arab Emirates",
    city: "Dubai",
    preferredAreas: ["Al Quoz", "Business Bay"],
    preferredVenues: ["Strike Training Academy – Al Quoz"],
    availability: defaultCoachAvailability(),
    pricing: [
      { id: "p-a1", discipline: "Muay Thai", mode: "Offline", format: "Group", price: 80, durationMins: 60, unit: "Per Participant" },
      { id: "p-a2", discipline: "Boxing", mode: "Offline", format: "Individual", price: 90, durationMins: 60, unit: "Per Session" },
    ],
    indicativePrice: 90,
    status: "Active",
  },
  {
    id: "coach-priya",
    name: "Priya Mehta",
    photo: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=400&q=80",
    verified: true,
    certified: true,
    bio: "Movement coach offering approachable individual and small-group training sessions.",
    experienceYears: 4,
    languages: ["English", "Hindi"],
    categories: ["Fitness", "Wellness"],
    disciplines: ["Pilates", "Mobility", "Functional Training"],
    mode: "Both Online and Offline",
    sessionFormatPref: "Both Individual and Group",
    skillLevels: ["Beginner", "Intermediate"],
    country: "United Arab Emirates",
    city: "Dubai",
    preferredAreas: ["Dubai Marina", "Jumeirah Lake Towers"],
    preferredVenues: [],
    availability: defaultCoachAvailability(),
    pricing: [
      { id: "p-p1", discipline: "Pilates", mode: "Offline", format: "Individual", price: 80, durationMins: 60, unit: "Per Session" },
    ],
    indicativePrice: 80,
    status: "Active",
  },
];

export const seedCoachSessions = (): CoachSession[] => [
  {
    id: "cs-hyrox-sat",
    coachId: "coach-omar",
    coachName: "Omar Khan",
    coachPhoto: "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=400&q=80",
    title: "Saturday HYROX Group Training",
    category: "Fitness",
    discipline: "HYROX",
    description: "Structured sled-push, rowing, and functional conditioning circuit for all fitness levels.",
    mode: "Offline",
    format: "Group",
    date: futureDate(2),
    time: "08:30",
    durationMins: 60,
    skillLevel: "All Levels",
    capacity: 6,
    participants: ["Rana", "Karim"],
    price: 75,
    area: "Business Bay",
    venueName: "Pulse Fitness",
    address: "Bay Square, Building 4, Business Bay, Dubai",
    facilityConfirmed: true,
    equipment: "Training shoes, water bottle, towel",
    instructions: "Meet at Pulse Fitness reception 10 minutes before start.",
    status: "Published",
  },
  {
    id: "cs-padel-beg",
    coachId: "coach-lucia",
    coachName: "Lucía Ortega",
    coachPhoto: "https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=400&q=80",
    title: "Beginner Padel Clinic",
    category: "Sports",
    discipline: "Padel",
    description: "Learn grip, glass rebounds, serve basics, and friendly doubles rally play.",
    mode: "Offline",
    format: "Group",
    date: futureDate(3),
    time: "18:00",
    durationMins: 90,
    skillLevel: "Beginner",
    capacity: 4,
    participants: ["Maya", "Noor"],
    price: 120,
    area: "Jumeirah Lake Towers",
    venueName: "Lakeside Padel Club",
    address: "Courts 1–6, JLT Parkside Promenade, Dubai",
    facilityConfirmed: true,
    equipment: "Court shoes (rackets provided on request)",
    instructions: "Check in at Court 2 at 17:50.",
    status: "Published",
  },
  {
    id: "cs-yoga-online",
    coachId: "coach-sara",
    coachName: "Sara Ali",
    coachPhoto: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=400&q=80",
    title: "Online Morning Yoga",
    category: "Wellness",
    discipline: "Yoga",
    description: "Energizing 45-minute morning vinyasa flow and breathwork from home.",
    mode: "Online",
    format: "Group",
    date: futureDate(1),
    time: "07:30",
    durationMins: 45,
    skillLevel: "Beginner",
    capacity: 10,
    participants: ["Leila", "Maya", "Zayd", "Hana"],
    price: 45,
    area: "Online",
    venueName: "Google Meet / External Link",
    address: "Online Session",
    facilityConfirmed: true,
    meetingLink: "",
    equipment: "Yoga mat & quiet space",
    instructions: "Join 5 minutes early; link appears here once shared by the coach.",
    status: "Published",
  },
  {
    id: "cs-cricket-bat",
    coachId: "coach-daniel",
    coachName: "Daniel Smith",
    coachPhoto: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80",
    title: "Cricket Batting Workshop",
    category: "Sports",
    discipline: "Cricket",
    description: "Footwork, timing, and net practice for recreational players.",
    mode: "Offline",
    format: "Group",
    date: futureDate(4),
    time: "19:00",
    durationMins: 90,
    skillLevel: "All Levels",
    capacity: 6,
    participants: ["Tariq", "Sam", "Bilal"],
    price: 90,
    area: "Dubai Sports City",
    venueName: "Dubai Sports City Nets",
    address: "Cricket Academy Nets, Dubai Sports City",
    facilityConfirmed: true,
    equipment: "Sports shoes (bats & pads available)",
    status: "Published",
  },
  {
    id: "cs-muaythai",
    coachId: "coach-ahmed",
    coachName: "Ahmed Rahman",
    coachPhoto: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=400&q=80",
    title: "Muay Thai Fundamentals",
    category: "Fitness",
    discipline: "Muay Thai",
    description: "Stance, pad work, footwork, and conditioning in a supportive beginner group.",
    mode: "Offline",
    format: "Group",
    date: futureDate(5),
    time: "19:30",
    durationMins: 60,
    skillLevel: "Beginner",
    capacity: 8,
    participants: ["Omar", "Lina", "Rami", "Kareem", "Nadia"],
    price: 80,
    area: "Al Quoz",
    venueName: "Strike Training Academy",
    address: "Street 14, Al Quoz Industrial 3, Dubai",
    facilityConfirmed: true,
    equipment: "Hand wraps & water bottle",
    status: "Published",
  },
];

export const seedCoachApplication = (
  memberName = "Aisha Sharma",
  phone = "501234567"
): CoachApplication => ({
  id: "CO-APP-1042",
  status: "Draft",
  fullName: memberName || "Aisha Sharma",
  photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  mobile: phone.startsWith("+") ? phone : `+971 ${phone}`,
  email: "aisha.sharma@meetvoy.demo",
  verified: true,
  bio: "Certified Padel & HYROX coach helping Dubai newcomers train consistently and make friends.",
  experienceYears: "5",
  languages: ["English", "Hindi"],
  categories: ["Sports", "Fitness"],
  disciplines: ["Padel", "HYROX"],
  additionalOffer: "",
  docs: defaultCoachDocs(),
  declarationAccepted: false,
  merchant: {
    mode: "new",
    status: "Not Connected",
    reference: "",
    accountHolder: memberName || "Aisha Sharma",
    businessName: `${memberName || "Aisha"} Coaching`,
    contact: phone.startsWith("+") ? phone : `+971 ${phone}`,
    bankName: "Emirates NBD",
    iban: "AE07 0331 2345 6789 0123 456",
    currency: "AED",
  },
  preferencesSaved: false,
  mode: "Both Online and Offline",
  sessionFormatPref: "Both Individual and Group",
  skillLevels: ["Beginner", "Intermediate"],
  locationsSaved: false,
  country: "United Arab Emirates",
  city: "Dubai",
  preferredAreas: ["Jumeirah Lake Towers"],
  preferredVenues: ["Lakeside Padel Club – JLT"],
  availabilitySaved: false,
  availability: defaultCoachAvailability(),
  pricingSaved: false,
  pricing: [
    { id: "cp-1", discipline: "Padel", mode: "Offline", format: "Individual", price: 150, durationMins: 60, unit: "Per Session" },
    { id: "cp-2", discipline: "HYROX", mode: "Offline", format: "Group", price: 75, durationMins: 60, unit: "Per Participant" },
  ],
  agreementAccepted: false,
  profileStatus: "Setup Incomplete",
});

export const seedCoachState = (
  memberName = "Aisha Sharma",
  phone = "501234567"
): CoachModuleState => ({
  application: seedCoachApplication(memberName, phone),
  coaches: seedCoaches(),
  sessions: seedCoachSessions(),
  requests: [],
  transactions: [],
  closeBuddyDiscountEnabled: true,
  closeBuddyDiscountPct: 10,
  activeMemberPresetId: "aisha",
});
