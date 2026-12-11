import { useState, type Dispatch, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  GlobeIcon,
  LockClosedIcon,
  PersonIcon,
  StarIcon,
} from "@radix-ui/react-icons";
import { BottomSheet, KeyboardInput, KeyboardTextarea, useKeyboard } from "./mobile";
import {
  defaultOpeningSchedule,
  formatOpeningHours,
  isValidPhoneWithCountryCode,
  PARTNER_CATEGORIES,
  PARTNER_SUBCATEGORIES,
  PV_CORRECTION_ITEMS,
  PV_MAP_PINS,
  type DayOpeningHours,
  type MerchantStatus,
  type PartnerCategory,
  type PartnerPrototypeState,
  type PartnerTransaction,
  type PartnerVenue,
  type PrototypePerspective,
  type UnavailabilityMode,
  type VenueBookingPlan,
  type VenueUnavailability,
} from "./partnerVenueTypes";
import "./partner-venue.css";

export type OnboardingStep =
  | "pv-intro"
  | "pv-stage1"
  | "pv-status"
  | "pv-stage2"
  | "pv-activated";

type Props = {
  perspective: PrototypePerspective;
  setPerspective: (p: PrototypePerspective) => void;
  state: PartnerPrototypeState;
  setState: Dispatch<SetStateAction<PartnerPrototypeState>>;
  onboardingStep: OnboardingStep;
  setOnboardingStep: (s: OnboardingStep) => void;
  onExitToMember: () => void;
  onNotify: (text: string, targetPerspective?: PrototypePerspective) => void;
  onAvailabilityChanged?: (venueId: string, unavail: VenueUnavailability | undefined) => void;
  venuePlans?: VenueBookingPlan[];
};

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function PartnerVenueModule({
  perspective,
  setPerspective,
  state,
  setState,
  onboardingStep,
  setOnboardingStep,
  onExitToMember,
  onNotify,
  onAvailabilityChanged,
  venuePlans = [],
}: Props) {
  const keyboard = useKeyboard();
  const screenNode = document.querySelector<HTMLElement>('[data-testid="device-screen"]');

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [termsOpen, setTermsOpen] = useState(false);

  // Admin & Dashboard modals/sheets
  const [sheet, setSheet] = useState<"" | "admin-request-info" | "admin-reject" | "txn-detail">("");
  const [adminNote, setAdminNote] = useState("");
  const [adminCorrectionFields, setAdminCorrectionFields] = useState<string[]>([]);
  const [selectedTxn, setSelectedTxn] = useState<PartnerTransaction | null>(null);
  const [editingInfo, setEditingInfo] = useState(false);
  const [legalReviewPending, setLegalReviewPending] = useState(false);
  const [merchantProfileOpen, setMerchantProfileOpen] = useState(false);

  // Opening Hours Picker
  const [hoursPickerOpen, setHoursPickerOpen] = useState(false);
  const [hoursTarget, setHoursTarget] = useState<"app" | "venue">("app");
  const [hoursDraft, setHoursDraft] = useState<DayOpeningHours[]>(defaultOpeningSchedule);

  // Venue Availability Editor
  const activeVenue = state.venues.find((v) => v.isUserSubmitted) || state.venues[0];
  const currentUnavail = activeVenue?.unavailability;
  const [availToggle, setAvailToggle] = useState(Boolean(currentUnavail?.active));
  const [availMode, setAvailMode] = useState<UnavailabilityMode>(currentUnavail?.mode || "1h");
  const [dayDate, setDayDate] = useState(todayIso());
  const [customStartDate, setCustomStartDate] = useState(todayIso());
  const [customStartTime, setCustomStartTime] = useState("18:00");
  const [customEndDate, setCustomEndDate] = useState(todayIso());
  const [customEndTime, setCustomEndTime] = useState("22:00");

  const app = state.application;
  const updateApp = (fn: (old: typeof app) => typeof app) =>
    setState((old) => ({ ...old, application: fn(old.application) }));

  const openHoursPicker = (target: "app" | "venue") => {
    setHoursTarget(target);
    const existing = target === "app" ? app.aboutBusiness.openingSchedule : activeVenue?.openingSchedule;
    setHoursDraft(existing?.length ? existing.map((d) => ({ ...d })) : defaultOpeningSchedule());
    setHoursPickerOpen(true);
  };

  const applySameForAllHours = () => {
    const template = hoursDraft.find((d) => d.open) || hoursDraft[0];
    setHoursDraft((old) =>
      old.map((d) => ({ ...d, open: true, from: template.from, till: template.till }))
    );
  };

  const saveHoursPicker = () => {
    const formatted = formatOpeningHours(hoursDraft);
    const scheduleCopy = hoursDraft.map((d) => ({ ...d }));
    if (hoursTarget === "app") {
      updateApp((old) => ({
        ...old,
        aboutBusiness: { ...old.aboutBusiness, openingHours: formatted, openingSchedule: scheduleCopy },
      }));
    } else if (activeVenue) {
      setState((old) => ({
        ...old,
        venues: old.venues.map((v) =>
          v.id === activeVenue.id ? { ...v, openingHours: formatted, openingSchedule: scheduleCopy } : v
        ),
        application: {
          ...old.application,
          aboutBusiness: { ...old.application.aboutBusiness, openingHours: formatted, openingSchedule: scheduleCopy },
        },
      }));
    }
    setHoursPickerOpen(false);
  };

  const openingHoursSheet = (
    <BottomSheet
      open={hoursPickerOpen}
      onOpenChange={(open) => !open && setHoursPickerOpen(false)}
      title="Opening Hours"
      description="Tick open days and set your operating hours"
    >
      <div className="pv-sheet">
        <div className="pv-hours-top">
          <small className="pv-muted">Monday – Sunday</small>
          <button type="button" className="pv-same-all-btn" onClick={applySameForAllHours}>
            Same for all
          </button>
        </div>
        <div className="pv-hours-list">
          {hoursDraft.map((item, idx) => (
            <div key={item.day} className={`pv-hours-row ${item.open ? "" : "closed"}`}>
              <label className="pv-hours-day">
                <input
                  type="checkbox"
                  checked={item.open}
                  onChange={(e) =>
                    setHoursDraft((old) =>
                      old.map((d, i) => (i === idx ? { ...d, open: e.target.checked } : d))
                    )
                  }
                />
                <span>{item.day}</span>
              </label>
              {item.open ? (
                <div className="pv-hours-times">
                  <input
                    type="time"
                    aria-label={`${item.day} from`}
                    value={item.from}
                    onChange={(e) =>
                      setHoursDraft((old) =>
                        old.map((d, i) => (i === idx ? { ...d, from: e.target.value } : d))
                      )
                    }
                  />
                  <span>to</span>
                  <input
                    type="time"
                    aria-label={`${item.day} till`}
                    value={item.till}
                    onChange={(e) =>
                      setHoursDraft((old) =>
                        old.map((d, i) => (i === idx ? { ...d, till: e.target.value } : d))
                      )
                    }
                  />
                </div>
              ) : (
                <span className="pv-hours-closed-label">Closed</span>
              )}
            </div>
          ))}
        </div>
        <button type="button" className="pv-primary-btn" onClick={saveHoursPicker}>
          Save Opening Hours
        </button>
      </div>
    </BottomSheet>
  );

  // --- Admin Final Approval & Venue Onboarding ---
  const activatePartnerVenue = () => {
    const merchantDone = app.merchant.status === "Approved";
    const nextStatus = merchantDone ? "Active" : "Approved";
    const newVenue: PartnerVenue = {
      id: "pv-cluster-brew",
      name: app.aboutBusiness.publicName.trim() || "Cluster Brew Café",
      legalName: app.aboutBusiness.legalName.trim() || app.merchant.accountHolder.trim() || "Cluster Hospitality LLC",
      category: app.aboutBusiness.categories?.[0] || app.aboutBusiness.category,
      subcategory: app.aboutBusiness.subcategories?.[0] || app.aboutBusiness.subcategory,
      categories: app.aboutBusiness.categories?.length ? app.aboutBusiness.categories : [app.aboutBusiness.category],
      subcategories: app.aboutBusiness.subcategories?.length ? app.aboutBusiness.subcategories : [app.aboutBusiness.subcategory],
      location: app.locationInfo.area || "JLT Cluster D",
      address: app.locationInfo.address,
      bookingContact: app.aboutBusiness.bookingContact,
      businessContact: app.aboutBusiness.contactNumber || app.aboutBusiness.bookingContact,
      email: app.aboutBusiness.email || app.aboutYou.email,
      website: app.aboutBusiness.website || undefined,
      openingHours: app.aboutBusiness.openingHours || "Daily · 08:00 – 22:00",
      openingSchedule: app.aboutBusiness.openingSchedule || defaultOpeningSchedule(),
      benefit: app.additionalOffer?.trim() ? `10% Meetvoy Discount · ${app.additionalOffer.trim()}` : "10% Meetvoy Discount",
      additionalOffer: app.additionalOffer?.trim() || "",
      active: merchantDone,
      isUserSubmitted: true,
    };
    setState((old) => ({
      ...old,
      application: { ...old.application, status: nextStatus, adminNote: undefined },
      venues: old.venues.some((v) => v.id === newVenue.id)
        ? old.venues.map((v) => (v.id === newVenue.id ? newVenue : v))
        : [newVenue, ...old.venues],
    }));
    setOnboardingStep("pv-activated");
    setNotice(
      merchantDone
        ? `${newVenue.name} is now live!`
        : `${newVenue.name} approved! Complete Merchant KYC in your Profile to go live.`
    );
    onNotify(
      merchantDone
        ? `${newVenue.name} is now an active Partner Venue!`
        : `${newVenue.name} approved! Complete Merchant KYC in your Profile to activate.`,
      "member"
    );
  };

  const adminApprove = () => {
    setError("");
    if (!app.docs.tradeLicence.uploaded || !app.docs.ownershipAuth.uploaded) {
      setError("Required business documents must be uploaded.");
      return;
    }
    if (!app.agreementAccepted) {
      setError("Commercial agreement must be accepted.");
      return;
    }
    activatePartnerVenue();
  };

  // =========================================================================
  // ADMIN SIMULATION VIEW
  // =========================================================================
  if (perspective === "admin") {
    return (
      <div className="pv-shell">
        <header className="pv-sticky-header">
          <button type="button" className="pv-back-btn" onClick={onExitToMember} aria-label="Back to Member">
            ‹
          </button>
          <strong>Meetvoy Admin</strong>
          <span className="pv-badge-pill">SIMULATION</span>
        </header>

        <div className="pv-intro">
          <p className="pv-eyebrow">PARTNER VENUE REVIEW</p>
          <h1>Application Queue</h1>
          <p>Review submitted business, merchant, and commercial details.</p>
        </div>

        <section className="pv-card">
          <div className="pv-card-top">
            <span className={`pv-status-chip ${app.status.toLowerCase().replace(/\s+/g, "-")}`}>
              {app.status}
            </span>
            <small>{app.merchant.reference || "No merchant ref"}</small>
          </div>
          <h2>{app.aboutBusiness.publicName}</h2>
          <p className="pv-muted">
            {app.aboutBusiness.legalName} · {app.aboutBusiness.category} ({app.aboutBusiness.subcategory}) · {app.locationInfo.area}
          </p>
          <div className="pv-kv-list">
            <div><span>Applicant</span><strong>{app.aboutYou.fullName} ({app.aboutYou.relationship})</strong></div>
            <div><span>Booking Contact</span><strong>{app.aboutBusiness.bookingContact}</strong></div>
            <div><span>Merchant Account</span><strong>{app.merchant.status}</strong></div>
            <div><span>Documents</span><strong>{app.docs.tradeLicence.uploaded && app.docs.ownershipAuth.uploaded ? "Submitted" : "Pending"}</strong></div>
            <div><span>Agreement</span><strong>{app.agreementAccepted ? "Accepted" : "Not accepted"}</strong></div>
          </div>
        </section>

        {error && <p className="pv-error" role="alert">{error}</p>}
        {notice && <p className="pv-notice-banner" role="status">{notice}</p>}

        <div className="pv-action-stack">
          <button
            type="button"
            className="pv-primary-btn"
            onClick={adminApprove}
            disabled={app.status === "Active"}
          >
            <CheckIcon /> {app.status === "Active" ? "Already Active" : "Approve & Activate Partner Venue"}
          </button>
          <button type="button" className="pv-outline-btn" onClick={() => { setAdminNote(""); setAdminCorrectionFields([]); setSheet("admin-request-info"); }}>
            Request Correction
          </button>
          <button type="button" className="pv-danger-outline-btn" onClick={() => { setAdminNote(""); setSheet("admin-reject"); }}>
            Reject Application
          </button>
          {app.status === "Active" && (
            <button type="button" className="pv-soft-btn" onClick={() => setPerspective("owner")}>
              Open Partner Venue Dashboard <ChevronRightIcon />
            </button>
          )}
        </div>

        <BottomSheet
          open={sheet === "admin-request-info" || sheet === "admin-reject"}
          onOpenChange={(open) => !open && setSheet("")}
          title={sheet === "admin-reject" ? "Reject Application" : "Request Correction"}
          description="Send feedback and highlight items that need fixing"
        >
          <div className="pv-sheet">
            {sheet === "admin-request-info" && (
              <div className="pv-field">
                <span>What needs correction?</span>
                <div className="pv-chip-row" style={{ marginBottom: 0 }}>
                  {PV_CORRECTION_ITEMS.map((item) => {
                    const active = adminCorrectionFields.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        className={active ? "active" : ""}
                        onClick={() =>
                          setAdminCorrectionFields((old) =>
                            active ? old.filter((x) => x !== item) : [...old, item]
                          )
                        }
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <label className="pv-field">
              Admin Remark
              <KeyboardTextarea rows={3} value={adminNote} onChange={(e) => setAdminNote(e.target.value)} placeholder="Specify what needs to be updated or re-uploaded..." />
            </label>
            <button
              type="button"
              className="pv-primary-btn"
              onClick={() => {
                const status = sheet === "admin-reject" ? "Rejected" : "Additional Information Required";
                const note = adminNote.trim() || (sheet === "admin-reject" ? "Application did not meet criteria." : "Please review the flagged items and re-submit.");
                const flagged = sheet === "admin-reject" ? [] : (adminCorrectionFields.length ? adminCorrectionFields : ["Trade Licence"]);
                updateApp((old) => ({ ...old, status, adminNote: note, correctionFields: flagged }));
                setSheet("");
                setNotice(`Application marked: ${status}`);
                onNotify(`Action needed on Partner Venue: ${note}`, "member");
              }}
            >
              Confirm {sheet === "admin-reject" ? "Rejection" : "Correction Request"}
            </button>
          </div>
        </BottomSheet>
      </div>
    );
  }

  // =========================================================================
  // PARTNER VENUE DASHBOARD & MERCHANT PROFILE (One Screen + Top-Right Profile)
  // =========================================================================
  if (perspective === "owner" && (app.status === "Active" || app.status === "Approved") && activeVenue) {
    const isMerchantApproved = app.merchant.status === "Approved";
    const isProfileComplete = Boolean(activeVenue.coverPhoto?.trim() && activeVenue.shortDescription?.trim());
    const isVenueLive = isMerchantApproved && isProfileComplete && app.status === "Active";
    const realTxns = state.transactions.filter((t) => t.venueId === activeVenue.id && t.paymentStatus === "Paid");
    const samplePastTxns: PartnerTransaction[] = realTxns.length
      ? []
      : [
          {
            id: "txn-sample-1019",
            planId: "sample-past-1",
            planTitle: "Coffee & Catch-up",
            venueId: activeVenue.id,
            venueName: activeVenue.name,
            memberName: "Maya",
            originalAmount: 240,
            discountAmount: 24,
            payableAmount: 216,
            paymentStatus: "Paid",
            paymentMethod: "Apple Pay",
            transactionRef: "TXN-1019",
            createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
            paidAt: new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10),
          },
          {
            id: "txn-sample-1014",
            planId: "sample-past-2",
            planTitle: "Morning Espresso Social",
            venueId: activeVenue.id,
            venueName: activeVenue.name,
            memberName: "Priya",
            originalAmount: 185,
            discountAmount: 18.5,
            payableAmount: 166.5,
            paymentStatus: "Paid",
            paymentMethod: "Card",
            transactionRef: "TXN-1014",
            createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
            paidAt: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
          },
        ];
    const venueTxns = [...realTxns, ...samplePastTxns];
    const monthVol = venueTxns.reduce((s, t) => s + t.payableAmount, 0);

    const linkedPlans = venuePlans.filter((p) => p.partnerVenueId === activeVenue.id);
    const liveUpcoming = linkedPlans.filter((p) => !["completed", "ended", "cancelled"].includes(p.status));
    const dayAhead = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
    const sampleUpcoming: VenueBookingPlan[] = liveUpcoming.length
      ? []
      : [
          {
            id: "sample-up-1",
            title: "Morning Coffee & Co-working",
            date: dayAhead(1),
            time: "09:30",
            status: "scheduled",
            partnerVenueId: activeVenue.id,
            people: ["Maya", "Rana", "You"],
            capacity: 4,
            activity: activeVenue.category,
          },
          {
            id: "sample-up-2",
            title: "Weekend Meetup",
            date: dayAhead(3),
            time: "17:00",
            status: "gathering",
            partnerVenueId: activeVenue.id,
            people: ["Noor", "Sara"],
            capacity: 5,
            activity: activeVenue.category,
          },
        ];
    const upcomingPlans = [...liveUpcoming, ...sampleUpcoming];
    const pastPlans = linkedPlans.filter((p) => ["completed", "ended"].includes(p.status));
    const totalBookingsCount = upcomingPlans.length + Math.max(pastPlans.length, venueTxns.length);

    const saveAvailability = () => {
      setError("");
      let restriction: VenueUnavailability;
      const now = new Date();
      if (!availToggle) {
        restriction = { active: false, mode: "manual", label: "" };
      } else if (availMode === "1h" || availMode === "2h" || availMode === "3h") {
        const hrs = Number(availMode[0]);
        const end = new Date(now.getTime() + hrs * 3600 * 1000);
        restriction = {
          active: true,
          mode: availMode,
          startIso: now.toISOString(),
          endIso: end.toISOString(),
          label: `Next ${hrs} hour${hrs > 1 ? "s" : ""} (until ${end.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })})`,
        };
      } else if (availMode === "today") {
        const end = new Date(`${todayIso()}T23:59:59`);
        restriction = {
          active: true,
          mode: "today",
          startIso: now.toISOString(),
          endIso: end.toISOString(),
          label: "Rest of today",
        };
      } else if (availMode === "day") {
        const start = new Date(`${dayDate}T00:00:00`);
        const end = new Date(`${dayDate}T23:59:59`);
        const prettyDay = start.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
        restriction = {
          active: true,
          mode: "day",
          startIso: start.toISOString(),
          endIso: end.toISOString(),
          label: `${prettyDay} · All day`,
        };
      } else if (availMode === "custom") {
        const start = new Date(`${customStartDate}T${customStartTime}`);
        const end = new Date(`${customEndDate}T${customEndTime}`);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
          setError("End date and time must be after start date and time.");
          return;
        }
        const prettyDay = start.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
        const fmtTime = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
        restriction = {
          active: true,
          mode: "custom",
          startIso: start.toISOString(),
          endIso: end.toISOString(),
          label: `${prettyDay} · ${fmtTime(start)} – ${fmtTime(end)}`,
        };
      } else {
        restriction = {
          active: true,
          mode: "manual",
          label: "Until manually enabled",
        };
      }

      setState((old) => ({
        ...old,
        venues: old.venues.map((v) =>
          v.id === activeVenue.id ? { ...v, unavailability: restriction.active ? restriction : undefined } : v
        ),
      }));
      onAvailabilityChanged?.(activeVenue.id, restriction.active ? restriction : undefined);
      setNotice(restriction.active ? `Venue marked temporarily unavailable: ${restriction.label}` : "Venue availability restored.");
    };

    const restoreAvailability = () => {
      setAvailToggle(false);
      setState((old) => ({
        ...old,
        venues: old.venues.map((v) => (v.id === activeVenue.id ? { ...v, unavailability: undefined } : v)),
      }));
      onAvailabilityChanged?.(activeVenue.id, undefined);
      setNotice("Venue availability restored. Members can select it again.");
    };

    const saveBusinessEdits = () => {
      setError("");
      if (!isValidPhoneWithCountryCode(activeVenue.bookingContact)) {
        setError("Booking contact number must include a country code (e.g. +971 50 000 0101).");
        return;
      }
      if (!activeVenue.email.includes("@")) {
        setError("Enter a valid official business email.");
        return;
      }
      setEditingInfo(false);
      setNotice("Merchant profile updated. Public booking contact & hours are live.");
    };

    if (merchantProfileOpen) {
      return (
        <div className="pv-shell pv-owner-single">
          <header className="pv-sticky-header">
            <button
              type="button"
              className="pv-back-btn"
              onClick={() => { setMerchantProfileOpen(false); setEditingInfo(false); setError(""); }}
              aria-label="Back to Dashboard"
            >
              ‹
            </button>
            <strong>Merchant Profile</strong>
            <span className="pv-status-chip active">Active</span>
          </header>

          {notice && <p className="pv-notice-banner" role="status">{notice}</p>}
          {error && <p className="pv-error" role="alert">{error}</p>}

          <section className="pv-card">
            <div className="pv-card-top">
              <p className="pv-eyebrow">VENUE COVER &amp; DESCRIPTION</p>
              <span className={`pv-status-chip ${isProfileComplete ? "active" : ""}`}>
                {isProfileComplete ? "Complete" : "Required to Go Live"}
              </span>
            </div>
            <p className="pv-muted" style={{ marginBottom: 10 }}>
              Add 1 cover photo and a short 1-line description so members can see your venue in Create Plan.
            </p>
            {activeVenue.coverPhoto ? (
              <div className="pv-cover-preview">
                <img src={activeVenue.coverPhoto} alt={activeVenue.name} />
                <button
                  type="button"
                  className="pv-text-link"
                  onClick={() =>
                    setState((old) => ({
                      ...old,
                      venues: old.venues.map((v) =>
                        v.id === activeVenue.id ? { ...v, coverPhoto: "", active: false } : v
                      ),
                    }))
                  }
                >
                  Remove photo
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="pv-soft-btn"
                style={{ marginBottom: 10 }}
                onClick={() => {
                  const sampleUrl =
                    activeVenue.category === "Sports & Fitness"
                      ? "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=640&q=80"
                      : "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=640&q=80";
                  setState((old) => ({
                    ...old,
                    venues: old.venues.map((v) =>
                      v.id === activeVenue.id ? { ...v, coverPhoto: sampleUrl } : v
                    ),
                  }));
                }}
              >
                + Upload Cover Photo (Demo)
              </button>
            )}
            <label className="pv-field">
              Short Description (1 line)
              <KeyboardInput
                maxLength={110}
                value={activeVenue.shortDescription || ""}
                placeholder="e.g. Specialty coffee & quiet lakeside seating in JLT."
                onChange={(e) => {
                  const val = e.target.value;
                  setState((old) => ({
                    ...old,
                    venues: old.venues.map((v) =>
                      v.id === activeVenue.id ? { ...v, shortDescription: val } : v
                    ),
                  }));
                }}
              />
            </label>
            <button
              type="button"
              className="pv-primary-btn"
              style={{ marginTop: 10 }}
              onClick={() => {
                setError("");
                if (!activeVenue.coverPhoto?.trim() || !activeVenue.shortDescription?.trim()) {
                  setError("Add both 1 cover photo and a short description.");
                  return;
                }
                if (isMerchantApproved) {
                  setState((old) => ({
                    ...old,
                    application: { ...old.application, status: "Active" },
                    venues: old.venues.map((v) =>
                      v.id === activeVenue.id ? { ...v, active: true } : v
                    ),
                  }));
                  setNotice("Profile complete & Merchant KYC approved — your venue is now LIVE!");
                } else {
                  setNotice("Cover photo & description saved! Complete Merchant KYC below to go live.");
                }
              }}
            >
              {isMerchantApproved ? "Save & Activate Venue" : "Save Venue Showcase"}
            </button>
          </section>

          <section className="pv-card">
            <div className="pv-section-head">
              <h2>Business Information</h2>
              <button type="button" onClick={() => setEditingInfo((v) => !v)}>
                {editingInfo ? "Close" : "Edit"}
              </button>
            </div>
            {legalReviewPending && (
              <p className="pv-notice-banner">Changes to verified legal information require Meetvoy Admin review.</p>
            )}
            {editingInfo ? (
              <div className="pv-form">
                <label className="pv-field">
                  Public Venue Name
                  <KeyboardInput
                    value={activeVenue.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setState((old) => ({
                        ...old,
                        venues: old.venues.map((v) => (v.id === activeVenue.id ? { ...v, name: val } : v)),
                        application: { ...old.application, aboutBusiness: { ...old.application.aboutBusiness, publicName: val } },
                      }));
                    }}
                  />
                </label>
                <div className="pv-pair">
                  <label className="pv-field">
                    Category
                    <select
                      value={activeVenue.category}
                      onChange={(e) => {
                        const cat = e.target.value as PartnerCategory;
                        const sub = PARTNER_SUBCATEGORIES[cat][0];
                        setState((old) => ({
                          ...old,
                          venues: old.venues.map((v) => (v.id === activeVenue.id ? { ...v, category: cat, subcategory: sub } : v)),
                        }));
                      }}
                    >
                      {PARTNER_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </label>
                  <label className="pv-field">
                    Subcategory
                    <select
                      value={activeVenue.subcategory}
                      onChange={(e) => {
                        const sub = e.target.value;
                        setState((old) => ({
                          ...old,
                          venues: old.venues.map((v) => (v.id === activeVenue.id ? { ...v, subcategory: sub } : v)),
                        }));
                      }}
                    >
                      {PARTNER_SUBCATEGORIES[activeVenue.category].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                </div>
                <label className="pv-field">
                  Area
                  <KeyboardInput
                    value={activeVenue.location}
                    onChange={(e) => {
                      const val = e.target.value;
                      setState((old) => ({
                        ...old,
                        venues: old.venues.map((v) => (v.id === activeVenue.id ? { ...v, location: val } : v)),
                      }));
                    }}
                  />
                </label>
                <label className="pv-field">
                  Booking Contact Number
                  <KeyboardInput
                    value={activeVenue.bookingContact}
                    onChange={(e) => {
                      const val = e.target.value;
                      setState((old) => ({
                        ...old,
                        venues: old.venues.map((v) => (v.id === activeVenue.id ? { ...v, bookingContact: val } : v)),
                        application: { ...old.application, aboutBusiness: { ...old.application.aboutBusiness, bookingContact: val } },
                      }));
                    }}
                  />
                </label>
                <label className="pv-field">
                  Official Business Email
                  <KeyboardInput
                    value={activeVenue.email}
                    onChange={(e) => {
                      setLegalReviewPending(true);
                      const val = e.target.value;
                      setState((old) => ({
                        ...old,
                        venues: old.venues.map((v) => (v.id === activeVenue.id ? { ...v, email: val } : v)),
                      }));
                    }}
                  />
                </label>
                <div className="pv-field">
                  <span>Opening Hours</span>
                  <button type="button" className="pv-hours-trigger" onClick={() => openHoursPicker("venue")}>
                    <span>{activeVenue.openingHours}</span>
                    <em>Edit</em>
                  </button>
                </div>
                <button type="button" className="pv-primary-btn" onClick={saveBusinessEdits}>
                  Save Merchant Profile
                </button>
              </div>
            ) : (
              <div className="pv-kv-list">
                <div><span>Venue Name</span><strong>{activeVenue.name}</strong></div>
                <div><span>Category</span><strong>{activeVenue.category} · {activeVenue.subcategory}</strong></div>
                <div><span>Area</span><strong>{activeVenue.location}</strong></div>
                <div><span>Booking Contact</span><strong>{activeVenue.bookingContact}</strong></div>
                <div><span>Official Email</span><strong>{activeVenue.email}</strong></div>
                <div><span>Opening Hours</span><strong>{activeVenue.openingHours}</strong></div>
              </div>
            )}
          </section>

          <section className="pv-card">
            <div className="pv-card-top">
              <p className="pv-eyebrow">MERCHANT ACCOUNT &amp; KYC</p>
              <span className={`pv-status-chip ${isMerchantApproved ? "active" : ""}`}>
                {app.merchant.status}
              </span>
            </div>
            {!isMerchantApproved && (
              <p className="pv-muted" style={{ marginBottom: 10 }}>
                Complete your Merchant Account &amp; KYC below to activate your venue and appear in Create Plan.
              </p>
            )}
            <div className="pv-chip-row">
              <button
                type="button"
                className={app.merchant.mode === "new" ? "active" : ""}
                onClick={() => updateApp((o) => ({ ...o, merchant: { ...o.merchant, mode: "new" } }))}
              >
                Create New Account
              </button>
              <button
                type="button"
                className={app.merchant.mode === "existing" ? "active" : ""}
                onClick={() => updateApp((o) => ({ ...o, merchant: { ...o.merchant, mode: "existing" } }))}
              >
                Connect Existing
              </button>
            </div>
            <div className="pv-form">
              <label className="pv-field">
                Account Holder / Legal Entity
                <KeyboardInput
                  value={app.merchant.accountHolder}
                  onChange={(e) => updateApp((o) => ({ ...o, merchant: { ...o.merchant, accountHolder: e.target.value } }))}
                />
              </label>
              <label className="pv-field">
                Bank Name
                <KeyboardInput
                  value={app.merchant.bankName}
                  onChange={(e) => updateApp((o) => ({ ...o, merchant: { ...o.merchant, bankName: e.target.value } }))}
                />
              </label>
              <label className="pv-field">
                Settlement IBAN
                <KeyboardInput
                  value={app.merchant.iban}
                  onChange={(e) => updateApp((o) => ({ ...o, merchant: { ...o.merchant, iban: e.target.value } }))}
                />
              </label>
            </div>
            {app.merchant.reference && (
              <div className="pv-kv-row" style={{ marginTop: 10 }}>
                <span>Merchant Reference</span>
                <strong>{app.merchant.reference}</strong>
              </div>
            )}
            {!isMerchantApproved && (
              <div className="pv-action-stack" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="pv-primary-btn"
                  onClick={() => {
                    if (!app.merchant.accountHolder.trim() || !app.merchant.iban.trim()) {
                      setError("Enter Account Holder name and Settlement IBAN first.");
                      return;
                    }
                    setMerchantStatus("Approved");
                    setNotice("Merchant KYC Approved! Your venue is now LIVE in Create Plan.");
                  }}
                >
                  Complete Merchant KYC &amp; Activate Venue
                </button>
              </div>
            )}
            <div className="pv-sim-row">
              <small>Prototype Gateway Simulation:</small>
              {(["Approved", "Pending Verification", "Rejected"] as MerchantStatus[]).map((st) => (
                <button key={st} type="button" onClick={() => setMerchantStatus(st)}>
                  {st}
                </button>
              ))}
            </div>
          </section>

          <button type="button" className="pv-primary-btn" onClick={onExitToMember}>
            Switch to Member Profile
          </button>

          {openingHoursSheet}
        </div>
      );
    }

    return (
      <div className="pv-shell pv-owner-single">
        {/* 1. Header with Top-Right Merchant Profile Button */}
        <header className="pv-sticky-header pv-venue-header">
          <div>
            <strong>{activeVenue.name}</strong>
            <small>{activeVenue.category} ({activeVenue.subcategory}) · {activeVenue.location}</small>
          </div>
          <button
            type="button"
            className="pv-profile-pill"
            onClick={() => setMerchantProfileOpen(true)}
            aria-label="Open Merchant Profile"
          >
            <PersonIcon />
            <span>Profile</span>
          </button>
        </header>

        {notice && <p className="pv-notice-banner" role="status">{notice}</p>}
        {error && <p className="pv-error" role="alert">{error}</p>}

        {!isVenueLive && (
          <div className="pv-unavail-banner" style={{ marginBottom: 12 }}>
            <p>
              <strong>Finish Your Profile to Go Live:</strong>{" "}
              {!isProfileComplete && !isMerchantApproved
                ? "Add 1 cover photo & short description, and complete Merchant KYC in your Merchant Profile."
                : !isProfileComplete
                  ? "Add 1 cover photo & short description in your Merchant Profile to appear in Create Plan."
                  : "Complete Merchant Account & KYC in your Merchant Profile to activate your venue."}
            </p>
            <button type="button" className="pv-secondary-btn" onClick={() => setMerchantProfileOpen(true)}>
              Finish Merchant Profile <ChevronRightIcon />
            </button>
          </div>
        )}

        {/* 2. Meetvoy Bookings & Activity Snapshot */}
        <section className="pv-section">
          <div className="pv-section-head">
            <h2>Venue Activity</h2>
            <span className={`pv-status-chip ${isVenueLive ? "active" : ""}`}>
              {isVenueLive ? "10% Partner · Live" : "Pending Setup"}
            </span>
          </div>
          <div className="pv-counter-grid">
            <div className="pv-counter"><span>Upcoming Plans</span><strong>{upcomingPlans.length}</strong></div>
            <div className="pv-counter"><span>App Bookings</span><strong>{totalBookingsCount}</strong></div>
            <div className="pv-counter"><span>Past Bookings</span><strong>{Math.max(pastPlans.length, venueTxns.length)}</strong></div>
            <div className="pv-counter"><span>Paid via App</span><strong>AED {monthVol.toFixed(0)}</strong></div>
          </div>
        </section>

        {/* 3. Upcoming Plans at Your Venue */}
        <section className="pv-section">
          <div className="pv-section-head">
            <h2>Upcoming Meetvoy Plans</h2>
            <small className="pv-muted">{upcomingPlans.length} scheduled</small>
          </div>
          {upcomingPlans.length ? (
            upcomingPlans.map((plan) => (
              <div key={plan.id} className="pv-booking-card">
                <div className="pv-bill-head">
                  <strong>{plan.title}</strong>
                  <span className={`pv-status-chip ${plan.status === "scheduled" || plan.status === "live" ? "active" : ""}`}>
                    {plan.status === "scheduled" ? "Confirmed" : plan.status === "live" ? "Checked In" : "Gathering"}
                  </span>
                </div>
                <p>
                  Booked by <strong>{plan.people[0] || "Member"}</strong> · {plan.people.length}/{plan.capacity} members
                </p>
                <small className="pv-muted">{plan.date} at {plan.time} · {plan.activity}</small>
              </div>
            ))
          ) : (
            <p className="pv-empty">No upcoming Meetvoy plans at your venue yet. Members can select you in Create Plan.</p>
          )}
        </section>

        {/* 4. Past Bookings & Completed Payments */}
        <section className="pv-section">
          <div className="pv-section-head">
            <h2>Past Bookings &amp; Payments</h2>
            <small className="pv-muted">{venueTxns.length} paid</small>
          </div>
          {venueTxns.length ? (
            venueTxns.map((t) => (
              <button
                key={t.id}
                type="button"
                className="pv-bill-card"
                onClick={() => { setSelectedTxn(t); setSheet("txn-detail"); }}
              >
                <div className="pv-bill-head">
                  <strong>{t.planTitle}</strong>
                  <span className="pv-status-chip active">{t.paymentStatus}</span>
                </div>
                <p>
                  Booked by <strong>{t.memberName}</strong> · Paid <strong>AED {t.payableAmount.toFixed(2)}</strong>
                </p>
                <small className="pv-muted">
                  Original AED {t.originalAmount.toFixed(2)} · 10% Off (−AED {t.discountAmount.toFixed(2)}) · {t.transactionRef || "TXN-1024"}
                </small>
              </button>
            ))
          ) : (
            <p className="pv-empty">Completed Meetvoy visits and member payments will appear here.</p>
          )}
        </section>

        {/* 5. Temporary Availability Control */}
        <section className="pv-card">
          <div className="pv-card-top">
            <div>
              <p className="pv-eyebrow">VENUE AVAILABILITY</p>
              <strong style={{ fontSize: 15 }}>Temporarily Unavailable</strong>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={availToggle}
              aria-label="Temporarily Unavailable"
              className={`ob-switch-track ${availToggle ? "on" : ""}`}
              onClick={() => setAvailToggle((v) => !v)}
            >
              <span />
            </button>
          </div>
          <p className="pv-muted" style={{ marginBottom: 10 }}>
            Pause new Meetvoy plans when your venue is full or closed.
          </p>

          {activeVenue.unavailability?.active && (
            <div className="pv-unavail-banner">
              <ClockIcon />
              <div>
                <strong>Temporarily unavailable</strong>
                <small>{activeVenue.unavailability.label}</small>
                <small>The venue will not be selectable for new Meetvoy plans during this period.</small>
              </div>
            </div>
          )}

          {availToggle && (
            <div className="pv-avail-editor">
              <div className="pv-chip-row">
                {(
                  [
                    ["1h", "Next 1 hour"],
                    ["2h", "Next 2 hours"],
                    ["3h", "Next 3 hours"],
                    ["today", "Rest of today"],
                    ["day", "Entire selected day"],
                    ["custom", "Custom date & time"],
                    ["manual", "Until manually enabled"],
                  ] as [UnavailabilityMode, string][]
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    className={availMode === mode ? "active" : ""}
                    onClick={() => setAvailMode(mode)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {availMode === "day" && (
                <label className="pv-field">
                  Select Day
                  <KeyboardInput type="date" value={dayDate} min={todayIso()} onChange={(e) => setDayDate(e.target.value)} />
                </label>
              )}

              {availMode === "custom" && (
                <div className="pv-form">
                  <div className="pv-pair">
                    <label className="pv-field">Start Date<KeyboardInput type="date" value={customStartDate} onChange={(e) => setCustomStartDate(e.target.value)} /></label>
                    <label className="pv-field">Start Time<KeyboardInput type="time" value={customStartTime} onChange={(e) => setCustomStartTime(e.target.value)} /></label>
                  </div>
                  <div className="pv-pair">
                    <label className="pv-field">End Date<KeyboardInput type="date" value={customEndDate} onChange={(e) => setCustomEndDate(e.target.value)} /></label>
                    <label className="pv-field">End Time<KeyboardInput type="time" value={customEndTime} onChange={(e) => setCustomEndTime(e.target.value)} /></label>
                  </div>
                </div>
              )}

              <div className="pv-action-pair">
                <button type="button" className="pv-outline-btn" onClick={() => setAvailToggle(Boolean(activeVenue.unavailability?.active))}>
                  Cancel
                </button>
                <button type="button" className="pv-primary-btn" onClick={saveAvailability}>
                  Save Availability
                </button>
              </div>
            </div>
          )}

          {activeVenue.unavailability?.active && (
            <button type="button" className="pv-soft-btn" style={{ marginTop: 8 }} onClick={restoreAvailability}>
              Restore Availability
            </button>
          )}
        </section>

        <BottomSheet
          open={sheet === "txn-detail" && Boolean(selectedTxn)}
          onOpenChange={(o) => !o && setSheet("")}
          title={selectedTxn?.transactionRef ? `Invoice · ${selectedTxn.transactionRef}` : "Invoice Details"}
          description={selectedTxn?.planTitle}
        >
          {selectedTxn && (
            <div className="pv-sheet">
              <div className="pv-kv-card">
                <div><span>Invoice No</span><strong>INV-PV-{selectedTxn.transactionRef || "1024"}</strong></div>
                <div><span>Member</span><strong>{selectedTxn.memberName}</strong></div>
                <div><span>Date</span><strong>{new Date(selectedTxn.paidAt || selectedTxn.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</strong></div>
                <div><span>Original Bill</span><strong>AED {selectedTxn.originalAmount.toFixed(2)}</strong></div>
                <div><span>10% Meetvoy Discount</span><strong>−AED {selectedTxn.discountAmount.toFixed(2)}</strong></div>
                <div><span>Total Paid</span><strong>AED {selectedTxn.payableAmount.toFixed(2)}</strong></div>
                <div><span>Payment Method</span><strong>{selectedTxn.paymentMethod || "Card"}</strong></div>
                <div><span>Status</span><strong className="pv-green-text">{selectedTxn.paymentStatus}</strong></div>
              </div>
              <button
                type="button"
                className="pv-primary-btn"
                onClick={() => {
                  setNotice(`Downloaded INV-PV-${selectedTxn.transactionRef || "1024"}.pdf (prototype)`);
                  setSheet("");
                }}
              >
                Download PDF Invoice
              </button>
            </div>
          )}
        </BottomSheet>
      </div>
    );
  }

  // =========================================================================
  // JOURNEY 1 — 2-STAGE EXPRESS PARTNER VENUE ONBOARDING
  // =========================================================================
  const stageBadge =
    onboardingStep === "pv-stage1"
      ? "Stage 1 of 2"
      : onboardingStep === "pv-stage2"
        ? "Stage 2 of 2"
        : "";
  const progressPct =
    onboardingStep === "pv-stage1" ? 50 : onboardingStep === "pv-stage2" ? 100 : 0;

  const submitStage1 = () => {
    keyboard.hide();
    setError("");
    if (!app.aboutBusiness.publicName.trim()) {
      setError("Enter your Venue Name.");
      return;
    }
    if (!app.locationInfo.area.trim() || !app.locationInfo.address.trim()) {
      setError("Enter your venue Area and Address.");
      return;
    }
    if (!isValidPhoneWithCountryCode(app.aboutBusiness.bookingContact)) {
      setError("Booking Contact Number must include a country code (e.g. +971 50 000 0101).");
      return;
    }
    if (!isValidPhoneWithCountryCode(app.aboutBusiness.contactNumber)) {
      setError("Management / Personal Contact Number must include a country code (e.g. +971 50 000 0102).");
      return;
    }
    if (!app.aboutBusiness.email.trim() || !app.aboutBusiness.email.includes("@")) {
      setError("Enter a valid Official Business Email.");
      return;
    }
    const selectedCats = app.aboutBusiness.categories?.length ? app.aboutBusiness.categories : [app.aboutBusiness.category];
    const selectedSubs = app.aboutBusiness.subcategories?.length ? app.aboutBusiness.subcategories : [app.aboutBusiness.subcategory];
    if (!selectedCats.length || !selectedSubs.length) {
      setError("Select at least one parent category and subcategory.");
      return;
    }
    setOnboardingStep("pv-stage2");
  };

  const completeStage2 = () => {
    keyboard.hide();
    setError("");
    if (!app.docs.tradeLicence.uploaded) {
      setError("Upload your Trade Licence to continue.");
      return;
    }
    if (!app.docs.ownershipAuth.uploaded) {
      setError("Confirm you are authorized to register this business.");
      return;
    }
    if (!app.agreementAccepted) {
      setError("Please agree to Meetvoy's Partner Terms & 10% Member Discount.");
      return;
    }
    updateApp((o) => ({ ...o, status: "Under Review", adminNote: undefined, correctionFields: [] }));
    setOnboardingStep("pv-status");
    onNotify("Partner Venue application submitted for Meetvoy Admin approval.", "admin");
  };

  const goPrev = () => {
    keyboard.hide();
    setError("");
    if (onboardingStep === "pv-stage1") {
      setOnboardingStep("pv-intro");
      return;
    }
    if (onboardingStep === "pv-stage2") {
      setOnboardingStep("pv-stage1");
      return;
    }
    onExitToMember();
  };

  const simulateUpload = (key: keyof typeof app.docs, fileName: string) =>
    updateApp((old) => ({ ...old, docs: { ...old.docs, [key]: { uploaded: true, fileName } } }));

  const removeUpload = (key: keyof typeof app.docs) =>
    updateApp((old) => ({ ...old, docs: { ...old.docs, [key]: { uploaded: false, fileName: "" } } }));

  const setMerchantStatus = (status: MerchantStatus) => {
    setState((old) => {
      const isApproved = status === "Approved";
      const targetVenue = old.venues.find((v) => v.isUserSubmitted) || old.venues[0];
      const profileDone = Boolean(targetVenue?.coverPhoto?.trim() && targetVenue?.shortDescription?.trim());
      const wasOnboarded = old.application.status === "Approved" || old.application.status === "Active";
      const canGoLive = isApproved && wasOnboarded && profileDone;
      const nextAppStatus = canGoLive ? "Active" : !isApproved && old.application.status === "Active" ? "Approved" : old.application.status;
      return {
        ...old,
        application: {
          ...old.application,
          status: nextAppStatus,
          merchant: {
            ...old.application.merchant,
            status,
            reference: isApproved ? "MER-10024" : old.application.merchant.reference,
          },
        },
        venues: old.venues.map((v) => (v.isUserSubmitted ? { ...v, active: canGoLive } : v)),
      };
    });
    if (status === "Approved") onNotify("Merchant Account Approved (MER-10024)", "member");
  };

  return (
    <div className="pv-shell">
      <header className="pv-sticky-header">
        <button type="button" className="pv-back-btn" onClick={goPrev} aria-label="Back">‹</button>
        <strong>Partner Venue</strong>
        <span className="pv-step-count">{stageBadge}</span>
      </header>

      {progressPct > 0 && (
        <div className="pv-progress-bar" aria-label="Onboarding progress">
          <div style={{ width: `${progressPct}%` }} />
        </div>
      )}

      {onboardingStep === "pv-intro" && (
        <>
          <div className="pv-intro">
            <p className="pv-eyebrow">BUSINESS OPPORTUNITIES</p>
            <h1>Become a Meetvoy Partner Venue</h1>
            <p>Apply in 30 seconds, get pre-approved, and go live with 10% member discounts.</p>
          </div>
          <div className="pv-benefit-list">
            <div><StarIcon /><span>Stage 1: Quick Express Apply (~30 seconds)</span></div>
            <div><CheckIcon /><span>Single Meetvoy Admin pre-approval</span></div>
            <div><LockClosedIcon /><span>Stage 2: Upload Trade Licence &amp; connect payouts to go live</span></div>
            <div><GlobeIcon /><span>Appear in the Create Plan venue dropdown</span></div>
            <div><PersonIcon /><span>Manage availability and transactions from one simple dashboard</span></div>
          </div>
          {screenNode && createPortal(
            <div className="pv-dock">
              <button type="button" className="pv-primary-btn" onClick={() => setOnboardingStep("pv-stage1")}>
                Start Express Apply
              </button>
            </div>,
            screenNode
          )}
        </>
      )}

      {onboardingStep === "pv-stage1" && (
        <>
          <div className="pv-intro">
            <p className="pv-eyebrow">STAGE 1 OF 2 · EXPRESS APPLY</p>
            <h1>Tell us about your venue</h1>
            <p>Quick screening details. No documents needed yet.</p>
          </div>

          {app.status === "Additional Information Required" && (
            <div className="pv-correction-banner" role="alert">
              <strong>Correction Requested by Admin</strong>
              {app.adminNote && <p>{app.adminNote}</p>}
              {(app.correctionFields?.length || 0) > 0 && (
                <div className="pv-correction-tags">
                  {app.correctionFields!.map((f) => <span key={f}>{f}</span>)}
                </div>
              )}
            </div>
          )}

          <div className="pv-verified-pill">
            <CheckIcon /> Using your Meetvoy profile: {app.aboutYou.fullName} · {app.aboutYou.mobile}
          </div>

          <div className="pv-form">
            <div className="pv-field">
              <span>Your Role at Business</span>
              <div className="pv-chip-row" style={{ marginBottom: 0 }}>
                {(
                  [
                    ["Business Owner", "Owner"],
                    ["Co-owner", "Partner"],
                    ["Business Manager", "Manager"],
                  ] as const
                ).map(([roleVal, label]) => (
                  <button
                    key={roleVal}
                    type="button"
                    className={app.aboutYou.relationship === roleVal ? "active" : ""}
                    onClick={() => updateApp((o) => ({ ...o, aboutYou: { ...o.aboutYou, relationship: roleVal } }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <label className="pv-field">
              Venue Name
              <KeyboardInput
                value={app.aboutBusiness.publicName}
                onChange={(e) => updateApp((o) => ({ ...o, aboutBusiness: { ...o.aboutBusiness, publicName: e.target.value } }))}
                placeholder="e.g. Cluster Brew Café"
              />
            </label>

            <div className="pv-field">
              <span>Categories (select one or more)</span>
              <div className="pv-chip-row" style={{ marginBottom: 0 }}>
                {PARTNER_CATEGORIES.map((cat) => {
                  const selectedCats = app.aboutBusiness.categories?.length
                    ? app.aboutBusiness.categories
                    : [app.aboutBusiness.category];
                  const active = selectedCats.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={active ? "active" : ""}
                      onClick={() =>
                        updateApp((o) => {
                          const prevCats = o.aboutBusiness.categories?.length
                            ? o.aboutBusiness.categories
                            : [o.aboutBusiness.category];
                          const nextCats = active
                            ? prevCats.filter((c) => c !== cat)
                            : [...prevCats, cat];
                          const prevSubs = o.aboutBusiness.subcategories?.length
                            ? o.aboutBusiness.subcategories
                            : [o.aboutBusiness.subcategory];
                          const allowedSubs = new Set(nextCats.flatMap((c) => PARTNER_SUBCATEGORIES[c]));
                          const nextSubs = prevSubs.filter((s) => allowedSubs.has(s));
                          return {
                            ...o,
                            aboutBusiness: {
                              ...o.aboutBusiness,
                              categories: nextCats,
                              subcategories: nextSubs,
                              category: nextCats[0] || o.aboutBusiness.category,
                              subcategory: nextSubs[0] || (nextCats[0] ? PARTNER_SUBCATEGORIES[nextCats[0]][0] : o.aboutBusiness.subcategory),
                            },
                          };
                        })
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {(app.aboutBusiness.categories?.length ? app.aboutBusiness.categories : [app.aboutBusiness.category]).length > 0 && (
              <div className="pv-field">
                <span>Subcategories (select one or more)</span>
                {(app.aboutBusiness.categories?.length ? app.aboutBusiness.categories : [app.aboutBusiness.category]).map((cat) => {
                  const selectedSubs = app.aboutBusiness.subcategories?.length
                    ? app.aboutBusiness.subcategories
                    : [app.aboutBusiness.subcategory];
                  return (
                    <div key={cat} style={{ marginTop: 4 }}>
                      <small className="pv-muted" style={{ display: "block", marginBottom: 6 }}>{cat}</small>
                      <div className="pv-chip-row" style={{ marginBottom: 0 }}>
                        {PARTNER_SUBCATEGORIES[cat].map((sub) => {
                          const active = selectedSubs.includes(sub);
                          return (
                            <button
                              key={`${cat}-${sub}`}
                              type="button"
                              className={active ? "active" : ""}
                              onClick={() =>
                                updateApp((o) => {
                                  const prevSubs = o.aboutBusiness.subcategories?.length
                                    ? o.aboutBusiness.subcategories
                                    : [o.aboutBusiness.subcategory];
                                  const nextSubs = active
                                    ? prevSubs.filter((s) => s !== sub)
                                    : [...prevSubs, sub];
                                  return {
                                    ...o,
                                    aboutBusiness: {
                                      ...o.aboutBusiness,
                                      subcategories: nextSubs,
                                      subcategory: nextSubs[0] || sub,
                                    },
                                  };
                                })
                              }
                            >
                              {sub}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className={`pv-field ${app.status === "Additional Information Required" && app.correctionFields?.includes("Venue Name & Location") ? "pv-field-flagged" : ""}`}>
              <span>Venue Location (Map Selection)</span>
              <div className="pv-area-map" role="group" aria-label="Select your venue area on map">
                <span className="pv-map-water" aria-hidden="true" />
                <span className="pv-map-road" aria-hidden="true" />
                {PV_MAP_PINS.map((pin) => (
                  <button
                    key={pin.name}
                    type="button"
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                    className={`pv-map-pin ${app.locationInfo.area === pin.name ? "selected" : ""}`}
                    onClick={() => updateApp((o) => ({ ...o, locationInfo: { ...o.locationInfo, area: pin.name } }))}
                  >
                    <i>●</i><span>{pin.short}</span>
                  </button>
                ))}
              </div>
              <KeyboardInput
                value={app.locationInfo.area}
                onChange={(e) => updateApp((o) => ({ ...o, locationInfo: { ...o.locationInfo, area: e.target.value } }))}
                placeholder="Tap a pin above or type exact area (e.g. JLT Cluster D)"
              />
            </div>

            <label className="pv-field">
              Full Address
              <KeyboardInput
                value={app.locationInfo.address}
                onChange={(e) => updateApp((o) => ({ ...o, locationInfo: { ...o.locationInfo, address: e.target.value } }))}
                placeholder="Building, street, Dubai"
              />
            </label>

            <div className="pv-field">
              <span>Opening Hours</span>
              <button type="button" className="pv-hours-trigger" onClick={() => openHoursPicker("app")}>
                <span>{app.aboutBusiness.openingHours || "Set weekly opening hours"}</span>
                <em>Pick Hours</em>
              </button>
            </div>

            <label className={`pv-field ${app.status === "Additional Information Required" && app.correctionFields?.includes("Booking / Management Contact") ? "pv-field-flagged" : ""}`}>
              Booking Contact Number (Shown on Member Plans)
              <KeyboardInput
                value={app.aboutBusiness.bookingContact}
                onChange={(e) => updateApp((o) => ({ ...o, aboutBusiness: { ...o.aboutBusiness, bookingContact: e.target.value } }))}
                placeholder="+971 50 000 0101"
              />
            </label>

            <label className={`pv-field ${app.status === "Additional Information Required" && app.correctionFields?.includes("Booking / Management Contact") ? "pv-field-flagged" : ""}`}>
              Management / Personal Contact Number (Private · Admin Only)
              <KeyboardInput
                value={app.aboutBusiness.contactNumber}
                onChange={(e) => updateApp((o) => ({ ...o, aboutBusiness: { ...o.aboutBusiness, contactNumber: e.target.value } }))}
                placeholder="+971 50 000 0102"
              />
              <small className="pv-muted">Never shown to members. Used only by Meetvoy Admin.</small>
            </label>

            <label className="pv-field">
              Official Email
              <KeyboardInput
                type="email"
                value={app.aboutBusiness.email}
                onChange={(e) => updateApp((o) => ({ ...o, aboutBusiness: { ...o.aboutBusiness, email: e.target.value } }))}
                placeholder="hello@yourvenue.ae"
              />
            </label>

            <label className="pv-field">
              Additional offers (optional)
              <KeyboardTextarea
                rows={2}
                value={app.additionalOffer || ""}
                onChange={(e) => updateApp((o) => ({ ...o, additionalOffer: e.target.value }))}
                placeholder="Optional — describe any extra perk or offer for Meetvoy members (e.g. Free welcome drink or 2-for-1 court hour)"
              />
            </label>
          </div>

          {screenNode && createPortal(
            <div className="pv-dock">
              {error && <p className="pv-error">{error}</p>}
              <button type="button" className="pv-primary-btn" onClick={submitStage1}>
                Continue to Stage 2
              </button>
            </div>,
            screenNode
          )}
        </>
      )}

      {onboardingStep === "pv-status" && (
        <>
          <div className="pv-intro">
            <p className="pv-eyebrow">APPLICATION STATUS</p>
            <h1>{app.status === "Additional Information Required" ? "Correction Requested" : app.status}</h1>
            {app.status === "Additional Information Required" && (
              <div className="pv-correction-banner" role="alert">
                <strong>Admin Remark</strong>
                {app.adminNote && <p>{app.adminNote}</p>}
                {(app.correctionFields?.length || 0) > 0 && (
                  <div className="pv-correction-tags">
                    {app.correctionFields!.map((f) => <span key={f}>{f}</span>)}
                  </div>
                )}
              </div>
            )}
            {app.status !== "Additional Information Required" && app.adminNote && <p className="pv-error">{app.adminNote}</p>}
          </div>

          <ol className="pv-timeline">
            <li className="done">Stage 1: Venue &amp; Contact Details</li>
            <li className="done">Stage 2: Business Verification &amp; Terms</li>
            <li className={app.status === "Active" || app.status === "Approved" ? "done" : "current"}>
              Meetvoy Admin Approval
            </li>
            <li className={app.status === "Active" ? "done" : app.status === "Approved" ? "current" : ""}>
              Merchant KYC in Profile (Go Live)
            </li>
          </ol>

          <div className="pv-action-stack">
            {app.status === "Additional Information Required" && (
              <button
                type="button"
                className="pv-primary-btn"
                onClick={() => {
                  const stage1Flagged = app.correctionFields?.some((f) => f === "Venue Name & Location" || f === "Booking / Management Contact");
                  setOnboardingStep(stage1Flagged ? "pv-stage1" : "pv-stage2");
                }}
              >
                Fix &amp; Resubmit Application
              </button>
            )}
            <button type="button" className="pv-soft-btn" onClick={() => setPerspective("admin")}>
              Open Admin Simulation to Approve <ChevronRightIcon />
            </button>
            <button type="button" className="pv-outline-btn" onClick={() => setOnboardingStep("pv-stage1")}>
              Edit Application Details
            </button>
            <button type="button" className="pv-outline-btn" onClick={onExitToMember}>
              Return to Me Screen
            </button>
          </div>
        </>
      )}

      {onboardingStep === "pv-stage2" && (
        <>
          <div className="pv-intro">
            <p className="pv-eyebrow">STAGE 2 OF 2 · VERIFICATION &amp; TERMS</p>
            <h1>Verify Business &amp; Agree</h1>
            <p>Submit your Trade Licence for Meetvoy Admin approval. You can complete Merchant KYC in your Profile afterward.</p>
          </div>

          {app.status === "Additional Information Required" && (
            <div className="pv-correction-banner" role="alert">
              <strong>Correction Requested by Admin</strong>
              {app.adminNote && <p>{app.adminNote}</p>}
              {(app.correctionFields?.length || 0) > 0 && (
                <div className="pv-correction-tags">
                  {app.correctionFields!.map((f) => <span key={f}>{f}</span>)}
                </div>
              )}
            </div>
          )}

          <section className="pv-card">
            <h2>1. Business Verification (Multiple Documents)</h2>
            <div className={`pv-doc-card ${app.status === "Additional Information Required" && app.correctionFields?.includes("Trade Licence") ? "pv-field-flagged" : ""}`}>
              <div>
                <strong>Trade Licence (PDF / Image) *</strong>
                <small>{app.docs.tradeLicence.uploaded ? `${app.docs.tradeLicence.fileName} ✓` : "Required to verify business registration"}</small>
              </div>
              <div className="pv-doc-actions">
                <button type="button" onClick={() => simulateUpload("tradeLicence", "trade_licence_cluster_brew.pdf")}>
                  {app.docs.tradeLicence.uploaded ? "Replace" : "Upload"}
                </button>
                {app.docs.tradeLicence.uploaded && (
                  <button type="button" onClick={() => removeUpload("tradeLicence")}>Remove</button>
                )}
              </div>
            </div>
            <div className="pv-doc-card">
              <div>
                <strong>Tax / VAT Registration (Optional)</strong>
                <small>{app.docs.taxReg.uploaded ? `${app.docs.taxReg.fileName} ✓` : "TRN certificate or supporting tax document"}</small>
              </div>
              <div className="pv-doc-actions">
                <button type="button" onClick={() => simulateUpload("taxReg", "vat_trn_certificate.pdf")}>
                  {app.docs.taxReg.uploaded ? "Replace" : "Upload"}
                </button>
                {app.docs.taxReg.uploaded && (
                  <button type="button" onClick={() => removeUpload("taxReg")}>Remove</button>
                )}
              </div>
            </div>
            {(app.docs.extraDocs || []).map((doc, idx) => (
              <div key={`${doc.fileName}-${idx}`} className="pv-doc-card">
                <div>
                  <strong>Supporting Document {idx + 1}</strong>
                  <small>{doc.fileName} ✓</small>
                </div>
                <div className="pv-doc-actions">
                  <button
                    type="button"
                    onClick={() =>
                      updateApp((old) => ({
                        ...old,
                        docs: {
                          ...old.docs,
                          extraDocs: (old.docs.extraDocs || []).filter((_, i) => i !== idx),
                        },
                      }))
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="pv-soft-btn"
              style={{ marginBottom: 10 }}
              onClick={() =>
                updateApp((old) => {
                  const nextIdx = (old.docs.extraDocs?.length || 0) + 1;
                  return {
                    ...old,
                    docs: {
                      ...old.docs,
                      extraDocs: [
                        ...(old.docs.extraDocs || []),
                        { uploaded: true, fileName: `supporting_document_${nextIdx}.pdf` },
                      ],
                    },
                  };
                })
              }
            >
              + Add another document
            </button>
            <label className="pv-checkbox" style={{ marginBottom: 0 }}>
              <input
                type="checkbox"
                checked={app.docs.ownershipAuth.uploaded}
                onChange={(e) =>
                  e.target.checked
                    ? simulateUpload("ownershipAuth", "authorized_representative_confirmed")
                    : removeUpload("ownershipAuth")
                }
              />
              <span>I confirm I am authorized to register this business</span>
            </label>
          </section>

          <label className="pv-checkbox">
            <input
              type="checkbox"
              checked={app.agreementAccepted}
              onChange={(e) => updateApp((o) => ({ ...o, agreementAccepted: e.target.checked }))}
            />
            <span>I agree to Meetvoy&apos;s Partner Terms &amp; 10% Member Discount</span>
          </label>
          <button type="button" className="pv-text-link" onClick={() => setTermsOpen((v) => !v)}>
            {termsOpen ? "Hide summary terms" : "View summary terms"}
          </button>
          {termsOpen && (
            <div className="pv-terms-box">
              Members receive a 10% discount when paying via Meetvoy after check-in. Once submitted, Meetvoy Admin reviews your venue and activates it.
            </div>
          )}

          {screenNode && createPortal(
            <div className="pv-dock">
              {error && <p className="pv-error">{error}</p>}
              <button type="button" className="pv-primary-btn" onClick={completeStage2}>
                Submit for Admin Approval
              </button>
            </div>,
            screenNode
          )}
        </>
      )}

      {onboardingStep === "pv-activated" && (
        <div className="pv-success-panel">
          <span className="pv-success-icon"><CheckIcon /></span>
          <p className="pv-eyebrow">{app.merchant.status === "Approved" ? "VENUE LIVE" : "ONBOARDING APPROVED"}</p>
          <h1>{app.merchant.status === "Approved" ? "Welcome to Meetvoy Partner Venues!" : "You're Onboarded!"}</h1>
          <p>
            {app.merchant.status === "Approved"
              ? `${app.aboutBusiness.publicName} is now live and selectable in Create Plan.`
              : `${app.aboutBusiness.publicName} is approved! Complete Merchant KYC in your Merchant Profile to activate your venue.`}
          </p>
          <div className="pv-action-stack">
            <button type="button" className="pv-primary-btn" onClick={() => setPerspective("owner")}>Open Partner Venue Dashboard</button>
            <button type="button" className="pv-outline-btn" onClick={onExitToMember}>Return to Member Profile</button>
          </div>
        </div>
      )}

      {openingHoursSheet}
    </div>
  );
}
