import { useState, type Dispatch, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  GlobeIcon,
  LockClosedIcon,
  PersonIcon,
  PlusIcon,
  StarIcon,
} from "@radix-ui/react-icons";
import { BottomSheet, KeyboardInput, KeyboardTextarea, useKeyboard } from "./mobile";
import {
  COACH_AREAS,
  COACH_DISCIPLINES,
  COACH_PARTNER_VENUES,
  type CoachCategory,
  type CoachMerchantStatus,
  type CoachModuleState,
  type CoachOfferOption,
  type CoachPricingRate,
  type CoachProfile,
  type CoachSession,
  type CoachSessionRequest,
  type CoachingMode,
  type PricingUnit,
  type SessionFormat,
  type SessionMode,
  type SkillLevel,
} from "./coachTypes";
import "./coach.css";

export type CoachOnboardingStep =
  | "co-intro"
  | "co-stage1"
  | "co-stage2"
  | "co-status"
  | "co-approved";

export type CoachSubView =
  | "dashboard"
  | "co-07-merchant"
  | "co-08-preferences"
  | "co-09-locations"
  | "co-10-availability"
  | "co-11-pricing"
  | "co-12-agreement"
  | "co-13-preview"
  | "co-17-create-session"
  | "co-18-preview-session"
  | "co-23-review-request"
  | "co-24-propose"
  | "co-28-manage-session";

type Props = {
  mode: "onboarding" | "dashboard" | "admin";
  state: CoachModuleState;
  setState: Dispatch<SetStateAction<CoachModuleState>>;
  onboardingStep: CoachOnboardingStep;
  setOnboardingStep: (s: CoachOnboardingStep) => void;
  onExitToMember: () => void;
  onOpenVerify: () => void;
  onSwitchToDashboard: () => void;
  onNotify: (text: string, target?: "member" | "coach" | "admin") => void;
  activeCoachId?: string;
};

const futureDate = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
};

export default function CoachModule({
  mode,
  state,
  setState,
  onboardingStep,
  setOnboardingStep,
  onExitToMember,
  onOpenVerify,
  onSwitchToDashboard,
  onNotify,
}: Props) {
  const keyboard = useKeyboard();
  const screenNode = document.querySelector<HTMLElement>('[data-testid="device-screen"]');
  const app = state.application;

  const [subView, setSubView] = useState<CoachSubView>("dashboard");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [sheet, setSheet] = useState<"" | "admin-review" | "admin-info" | "admin-reject" | "reject-request">("");
  const [adminReason, setAdminReason] = useState("");
  const [rejectReason, setRejectReason] = useState("Not Available");

  // Session creation / editing (CO-17, CO-18)
  const [sessionDraft, setSessionDraft] = useState<Partial<CoachSession>>({
    title: "Evening Padel Group Session",
    category: app.categories[0] || "Sports",
    discipline: app.disciplines[0] || "Padel",
    description: "Structured drills and friendly match play for Meetvoy members.",
    mode: app.mode === "Online Only" ? "Online" : "Offline",
    format: "Group",
    date: futureDate(3),
    time: "18:30",
    durationMins: 60,
    skillLevel: "All Levels",
    capacity: 6,
    minParticipants: 2,
    price: 75,
    area: app.preferredAreas[0] || "Business Bay",
    venueName: app.preferredVenues[0] || "Pulse Fitness – Business Bay",
    address: "Bay Square, Building 4, Business Bay, Dubai",
    facilityConfirmed: false,
    meetingLink: "",
    equipment: "Training shoes & water bottle",
    instructions: "Arrive 10 minutes early.",
  });

  // Request review & counterproposal (CO-23, CO-24)
  const [selectedReqId, setSelectedReqId] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [acceptConfirm, setAcceptConfirm] = useState({
    date: "",
    time: "",
    durationMins: 60,
    mode: "Offline" as SessionMode,
    area: "",
    venueName: "",
    price: 150,
    meetingLink: "",
    facilityConfirmed: false,
    note: "",
  });

  // Pricing new row draft (CO-11)
  const [newRate, setNewRate] = useState<Omit<CoachPricingRate, "id">>({
    discipline: app.disciplines[0] || "Padel",
    mode: "Offline",
    format: "Individual",
    price: 150,
    durationMins: 60,
    unit: "Per Session",
  });

  const updateApp = (fn: (old: typeof app) => typeof app) =>
    setState((old) => ({ ...old, application: fn(old.application) }));

  // Completion calculation (CO-06)
  const isOnlineOnly = app.mode === "Online Only";
  const checklist = [
    { id: "co-07-merchant" as CoachSubView, label: "1. Merchant Account", done: app.merchant.status === "Approved", required: true },
    { id: "co-08-preferences" as CoachSubView, label: "2. Coaching Preferences", done: app.preferencesSaved, required: true },
    { id: "co-09-locations" as CoachSubView, label: "3. Preferred Locations", done: isOnlineOnly ? true : app.locationsSaved, required: !isOnlineOnly, na: isOnlineOnly },
    { id: "co-10-availability" as CoachSubView, label: "4. Availability & Working Hours", done: app.availabilitySaved, required: true },
    { id: "co-11-pricing" as CoachSubView, label: "5. Session Pricing", done: app.pricingSaved && app.pricing.length > 0, required: true },
    { id: "co-12-agreement" as CoachSubView, label: "6. Commercial Agreement", done: app.agreementAccepted, required: true },
  ];
  const applicableItems = checklist.filter((i) => i.required);
  const completedCount = applicableItems.filter((i) => i.done).length;
  const completionPct = Math.round((completedCount / applicableItems.length) * 100);
  const canActivate = completionPct === 100 && app.status === "Admin Approved";

  const coachIdForDashboard = "coach-user-" + (app.id || "1042");
  const isUserCoachActive = app.profileStatus === "Active";

  // Helper to activate coach profile (CO-13)
  const activateCoachProfile = () => {
    if (!canActivate) return;
    const newProfile: CoachProfile = {
      id: coachIdForDashboard,
      name: app.fullName.trim() || "Aisha Sharma",
      photo: app.photo,
      verified: app.verified,
      certified: app.docs.some((d) => d.uploaded),
      bio: app.bio,
      experienceYears: Number(app.experienceYears) || 4,
      languages: app.languages,
      categories: app.categories,
      disciplines: app.disciplines,
      mode: app.mode,
      sessionFormatPref: app.sessionFormatPref,
      skillLevels: app.skillLevels,
      country: app.country,
      city: app.city,
      preferredAreas: app.preferredAreas,
      preferredVenues: app.preferredVenues,
      availability: app.availability,
      pricing: app.pricing,
      indicativePrice: app.pricing[0]?.price || 100,
      memberOffer: app.memberOffer,
      status: "Active",
      isUserSubmitted: true,
    };
    setState((old) => ({
      ...old,
      application: { ...old.application, profileStatus: "Active" },
      coaches: old.coaches.some((c) => c.id === newProfile.id)
        ? old.coaches.map((c) => (c.id === newProfile.id ? newProfile : c))
        : [newProfile, ...old.coaches],
    }));
    setSubView("dashboard");
    setNotice("Your Coach Profile is now Active and visible in Find a Coach!");
    onNotify("Coach Profile Activated — you are now live in Find a Coach!", "coach");
  };

  // =========================================================================
  // ADMIN PANEL: COACH APPLICATIONS (CO-ADM-01 & CO-ADM-02)
  // =========================================================================
  if (mode === "admin") {
    return (
      <div className="co-shell">
        <header className="co-sticky-header">
          <button type="button" className="co-back-btn" onClick={onExitToMember} aria-label="Back">‹</button>
          <strong>Coach Admin</strong>
          <span className="co-badge-pill">CO-ADM-01</span>
        </header>

        <div className="co-intro">
          <p className="co-eyebrow">ADMINISTRATION</p>
          <h1>Coach Applications</h1>
          <p>Review coach credentials and grant Coach Dashboard access.</p>
        </div>

        <section className="co-card">
          <div className="co-card-top">
            <span className="co-eyebrow">{app.id}</span>
            <span className={`co-status-chip ${app.status === "Admin Approved" ? "active" : ""}`}>
              {app.status}
            </span>
          </div>
          <h2>{app.fullName}</h2>
          <p className="co-muted">
            {app.categories.join(", ")} · {app.disciplines.join(", ")}
          </p>
          <div className="co-kv-list">
            <div><span>Submission Date</span><strong>{app.submittedAt || "Today"}</strong></div>
            <div><span>Identity Verification</span><strong>{app.verified ? "Verified ✓" : "Pending"}</strong></div>
            <div>
              <span>Documents</span>
              <strong>{app.docs.filter((d) => d.uploaded).length} uploaded · {app.docs.filter((d) => d.notApplicable).length} N/A</strong>
            </div>
            <div><span>Profile Status</span><strong>{app.profileStatus}</strong></div>
          </div>
          <div className="co-action-stack" style={{ marginTop: 12 }}>
            <button type="button" className="co-primary-btn" onClick={() => setSheet("admin-review")}>
              Review Application (CO-ADM-02)
            </button>
          </div>
        </section>

        <section className="co-section">
          <h2>Active Coaches ({state.coaches.length})</h2>
          {state.coaches.map((c) => (
            <div key={c.id} className="co-mini-row">
              <img src={c.photo} alt={c.name} />
              <div>
                <strong>{c.name}</strong>
                <small>{c.disciplines.join(", ")} · {c.status}</small>
              </div>
              <span className="co-status-chip active">{c.status}</span>
            </div>
          ))}
        </section>

        {notice && <p className="co-notice-banner" role="status">{notice}</p>}
        {error && <p className="co-error" role="alert">{error}</p>}

        <BottomSheet
          open={sheet === "admin-review" || sheet === "admin-info" || sheet === "admin-reject"}
          onOpenChange={(o) => !o && setSheet("")}
          title={
            sheet === "admin-reject"
              ? "Reject Coach Application"
              : sheet === "admin-info"
                ? "Request Additional Information"
                : `Review ${app.fullName}`
          }
          description="CO-ADM-02 · Coach Application Review"
        >
          {sheet === "admin-review" ? (
            <div className="co-sheet">
              <div className="co-kv-card">
                <div><span>Experience</span><strong>{app.experienceYears} years</strong></div>
                <div><span>Languages</span><strong>{app.languages.join(", ")}</strong></div>
                <div><span>Categories</span><strong>{app.categories.join(", ")}</strong></div>
                <div><span>Disciplines</span><strong>{app.disciplines.join(", ")}</strong></div>
                <div><span>Biography</span><strong>{app.bio}</strong></div>
                <div><span>Declaration</span><strong>{app.declarationAccepted ? "Accepted ✓" : "Not accepted"}</strong></div>
              </div>
              <div className="co-kv-card">
                <strong>Submitted Documents</strong>
                {app.docs.map((d) => (
                  <div key={d.id}>
                    <span>{d.docType}</span>
                    <strong>
                      {d.uploaded ? `${d.fileName} ✓` : d.notApplicable ? `N/A (${d.naReason || "Provided"})` : "Missing"}
                    </strong>
                  </div>
                ))}
              </div>
              <p className="co-muted">
                Note: Admin approval grants access to Coach Dashboard only. The coach must complete setup before going live.
              </p>
              <button
                type="button"
                className="co-primary-btn"
                onClick={() => {
                  updateApp((old) => ({ ...old, status: "Admin Approved", adminNote: undefined }));
                  setOnboardingStep("co-approved");
                  setSheet("");
                  setNotice(`${app.fullName} approved! Coach Dashboard access granted (Profile remains Setup Incomplete).`);
                  onNotify("Congratulations! Your Coach Application Is Approved. Complete setup to go live.", "coach");
                }}
              >
                <CheckIcon /> Approve Application
              </button>
              <button type="button" className="co-outline-btn" onClick={() => { setAdminReason(""); setSheet("admin-info"); }}>
                Request Additional Information
              </button>
              <button type="button" className="co-danger-outline-btn" onClick={() => { setAdminReason(""); setSheet("admin-reject"); }}>
                Reject Application
              </button>
            </div>
          ) : (
            <div className="co-sheet">
              <label className="co-field">
                Reason / Feedback *
                <KeyboardTextarea
                  rows={3}
                  value={adminReason}
                  onChange={(e) => setAdminReason(e.target.value)}
                  placeholder="Specify reason or missing document..."
                />
              </label>
              <button
                type="button"
                className="co-primary-btn"
                onClick={() => {
                  const reason = adminReason.trim() || (sheet === "admin-reject" ? "Application did not meet coaching criteria." : "Please upload clearer certification.");
                  const nextStatus = sheet === "admin-reject" ? "Rejected" : "Additional Information Required";
                  updateApp((old) => ({ ...old, status: nextStatus, adminNote: reason }));
                  setSheet("");
                  setNotice(`Application marked: ${nextStatus}`);
                  onNotify(`Coach Application update: ${nextStatus} — ${reason}`, "coach");
                }}
              >
                Confirm {sheet === "admin-reject" ? "Rejection" : "Request"}
              </button>
            </div>
          )}
        </BottomSheet>
      </div>
    );
  }

  // =========================================================================
  // JOURNEY 2 & 3/4: COACH DASHBOARD (CO-06 to CO-14, CO-17..28)
  // =========================================================================
  if (mode === "dashboard") {
    const coachSessions = state.sessions.filter(
      (s) => s.coachId === coachIdForDashboard || (!isUserCoachActive ? false : s.coachId === "coach-omar")
    );
    const pendingRequests = state.requests.filter((r) =>
      ["Submitted", "Awaiting Coach Response", "Alternative Proposed"].includes(r.status)
    );
    const activeRequests = state.requests;
    const totalParticipants = coachSessions.reduce((sum, s) => sum + s.participants.length, 0);
    const paidTxns = state.transactions.filter((t) => t.status === "Paid");
    const totalVol = paidTxns.reduce((sum, t) => sum + t.finalAmount, 0);

    // CO-07: Merchant Account Setup
    if (subView === "co-07-merchant") {
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => { setError(""); setSubView("dashboard"); }}>‹</button>
            <strong>Merchant Account</strong>
            <span className="co-step-count">CO-07</span>
          </header>
          <div className="co-intro">
            <p className="co-eyebrow">PAYOUT SETUP</p>
            <h1>Merchant Account</h1>
            <p>Connect or create a merchant account to receive coaching payments.</p>
          </div>
          <div className="co-chip-row">
            <button type="button" className={app.merchant.mode === "new" ? "active" : ""} onClick={() => updateApp((o) => ({ ...o, merchant: { ...o.merchant, mode: "new" } }))}>
              Create Merchant Account
            </button>
            <button type="button" className={app.merchant.mode === "existing" ? "active" : ""} onClick={() => updateApp((o) => ({ ...o, merchant: { ...o.merchant, mode: "existing" } }))}>
              Connect Existing Account
            </button>
          </div>
          <div className="co-form">
            <label className="co-field">Account Holder Name<KeyboardInput value={app.merchant.accountHolder} onChange={(e) => updateApp((o) => ({ ...o, merchant: { ...o.merchant, accountHolder: e.target.value } }))} /></label>
            <label className="co-field">Business / Freelancer Name<KeyboardInput value={app.merchant.businessName} onChange={(e) => updateApp((o) => ({ ...o, merchant: { ...o.merchant, businessName: e.target.value } }))} /></label>
            <label className="co-field">Contact Information<KeyboardInput value={app.merchant.contact} onChange={(e) => updateApp((o) => ({ ...o, merchant: { ...o.merchant, contact: e.target.value } }))} /></label>
            <div className="co-pair">
              <label className="co-field">Bank Name<KeyboardInput value={app.merchant.bankName} onChange={(e) => updateApp((o) => ({ ...o, merchant: { ...o.merchant, bankName: e.target.value } }))} /></label>
              <label className="co-field">Currency<KeyboardInput value={app.merchant.currency} onChange={(e) => updateApp((o) => ({ ...o, merchant: { ...o.merchant, currency: e.target.value } }))} /></label>
            </div>
            <label className="co-field">IBAN (demo)<KeyboardInput value={app.merchant.iban} onChange={(e) => updateApp((o) => ({ ...o, merchant: { ...o.merchant, iban: e.target.value } }))} /></label>
          </div>
          <section className="co-card" style={{ marginTop: 12 }}>
            <div className="co-card-top">
              <span>Merchant Status</span>
              <span className={`co-status-chip ${app.merchant.status === "Approved" ? "active" : ""}`}>{app.merchant.status}</span>
            </div>
            {app.merchant.status === "Approved" ? (
              <p className="co-green-text">
                <strong>Merchant Account Connected Successfully.</strong><br />
                Merchant Reference: {app.merchant.reference || "CO-MER-1001"}
              </p>
            ) : (
              <div className="co-action-stack">
                <button
                  type="button"
                  className="co-outline-btn"
                  onClick={() => updateApp((o) => ({ ...o, merchant: { ...o.merchant, status: "Pending" } }))}
                >
                  Submit for Merchant Verification
                </button>
                <div className="co-sim-row">
                  <small>Prototype Gateway Simulation:</small>
                  {(["Approved", "Pending", "Additional Information Required", "Rejected"] as CoachMerchantStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        updateApp((o) => ({
                          ...o,
                          merchant: { ...o.merchant, status: st, reference: st === "Approved" ? "CO-MER-1001" : o.merchant.reference },
                        }));
                        if (st === "Approved") onNotify("Merchant Account Approved (CO-MER-1001)", "coach");
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
          <div className="co-action-stack">
            <button type="button" className="co-primary-btn" onClick={() => setSubView("dashboard")}>
              Back to Setup Checklist
            </button>
          </div>
        </div>
      );
    }

    // CO-08: Coaching Preferences
    if (subView === "co-08-preferences") {
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => setSubView("dashboard")}>‹</button>
            <strong>Coaching Preferences</strong>
            <span className="co-step-count">CO-08</span>
          </header>
          <div className="co-intro">
            <p className="co-eyebrow">SESSION FORMATS</p>
            <h1>How do you conduct coaching sessions?</h1>
          </div>
          <div className="co-form">
            <span className="co-label">Delivery Mode</span>
            <div className="co-chip-row">
              {(["Online Only", "Offline Only", "Both Online and Offline"] as CoachingMode[]).map((m) => (
                <button key={m} type="button" className={app.mode === m ? "active" : ""} onClick={() => updateApp((o) => ({ ...o, mode: m }))}>
                  {m}
                </button>
              ))}
            </div>
            {(app.mode === "Online Only" || app.mode === "Both Online and Offline") && (
              <p className="co-notice-banner">
                For online coaching, you are responsible for creating and managing your own meeting links and attendance.
              </p>
            )}
            <span className="co-label">Session Format</span>
            <div className="co-chip-row">
              {(["Individual", "Group", "Both Individual and Group"] as const).map((f) => (
                <button key={f} type="button" className={app.sessionFormatPref === f ? "active" : ""} onClick={() => updateApp((o) => ({ ...o, sessionFormatPref: f }))}>
                  {f}
                </button>
              ))}
            </div>
            <span className="co-label">Supported Skill Levels (select multiple)</span>
            <div className="co-chip-row">
              {(["Beginner", "Intermediate", "Advanced", "All Levels"] as SkillLevel[]).map((lvl) => {
                const active = app.skillLevels.includes(lvl);
                return (
                  <button
                    key={lvl}
                    type="button"
                    className={active ? "active" : ""}
                    onClick={() =>
                      updateApp((o) => ({
                        ...o,
                        skillLevels: active ? o.skillLevels.filter((x) => x !== lvl) : [...o.skillLevels, lvl],
                      }))
                    }
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>
          {error && <p className="co-error">{error}</p>}
          <button
            type="button"
            className="co-primary-btn"
            style={{ marginTop: 14 }}
            onClick={() => {
              if (!app.skillLevels.length) {
                setError("Select at least one skill level.");
                return;
              }
              updateApp((o) => ({ ...o, preferencesSaved: true }));
              setSubView("dashboard");
              setNotice("Coaching preferences saved.");
            }}
          >
            Save Preferences
          </button>
        </div>
      );
    }

    // CO-09: Preferred Areas & Training Venues
    if (subView === "co-09-locations") {
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => setSubView("dashboard")}>‹</button>
            <strong>Preferred Locations</strong>
            <span className="co-step-count">CO-09</span>
          </header>
          <div className="co-intro">
            <p className="co-eyebrow">OFFLINE TRAINING</p>
            <h1>Preferred Areas &amp; Venues</h1>
          </div>
          <div className="co-form">
            <div className="co-pair">
              <label className="co-field">Country<KeyboardInput value={app.country} onChange={(e) => updateApp((o) => ({ ...o, country: e.target.value }))} /></label>
              <label className="co-field">City<KeyboardInput value={app.city} onChange={(e) => updateApp((o) => ({ ...o, city: e.target.value }))} /></label>
            </div>
            <span className="co-label">Preferred Areas (select multiple)</span>
            <div className="co-chip-row">
              {COACH_AREAS.map((area) => {
                const active = app.preferredAreas.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    className={active ? "active" : ""}
                    onClick={() =>
                      updateApp((o) => ({
                        ...o,
                        preferredAreas: active ? o.preferredAreas.filter((a) => a !== area) : [...o.preferredAreas, area],
                      }))
                    }
                  >
                    {area}
                  </button>
                );
              })}
            </div>
            <label className="co-field">
              Select Meetvoy Partner Venue (Optional)
              <select
                value={app.preferredVenues[0] || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) updateApp((o) => ({ ...o, preferredVenues: [...new Set([val, ...o.preferredVenues])] }));
                }}
              >
                <option value="">Choose a Partner Venue</option>
                {COACH_PARTNER_VENUES.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
            <label className="co-field">
              Add Another Training Venue Manually
              <KeyboardInput
                placeholder="e.g. Kite Beach Courts, Jumeirah"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const v = (e.target as HTMLInputElement).value.trim();
                    if (v) {
                      updateApp((o) => ({ ...o, preferredVenues: [...new Set([...o.preferredVenues, v])] }));
                      (e.target as HTMLInputElement).value = "";
                    }
                  }
                }}
              />
            </label>
            {app.preferredVenues.length > 0 && (
              <div className="co-chip-row">
                {app.preferredVenues.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="active"
                    onClick={() => updateApp((o) => ({ ...o, preferredVenues: o.preferredVenues.filter((x) => x !== v) }))}
                  >
                    {v} ×
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className="co-notice-banner" style={{ marginTop: 10 }}>
            You are responsible for arranging access to the selected training facility before confirming an offline session.
          </p>
          {error && <p className="co-error">{error}</p>}
          <button
            type="button"
            className="co-primary-btn"
            style={{ marginTop: 12 }}
            onClick={() => {
              if (!app.preferredAreas.length) {
                setError("Select at least one preferred area.");
                return;
              }
              updateApp((o) => ({ ...o, locationsSaved: true }));
              setSubView("dashboard");
              setNotice("Preferred areas & venues saved.");
            }}
          >
            Save Locations
          </button>
        </div>
      );
    }

    // CO-10: Availability & Working Hours
    if (subView === "co-10-availability") {
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => setSubView("dashboard")}>‹</button>
            <strong>Availability</strong>
            <span className="co-step-count">CO-10</span>
          </header>
          <div className="co-intro">
            <p className="co-eyebrow">WEEKLY PREFERENCES</p>
            <h1>Availability &amp; Working Hours</h1>
            <p>General working preferences. Actual sessions are created manually or confirmed via requests.</p>
          </div>
          <div className="co-hours-list">
            {app.availability.map((item, idx) => (
              <div key={item.day} className={`co-hours-row ${item.active ? "" : "closed"}`}>
                <label className="co-hours-day">
                  <input
                    type="checkbox"
                    checked={item.active}
                    onChange={(e) =>
                      updateApp((o) => ({
                        ...o,
                        availability: o.availability.map((d, i) => (i === idx ? { ...d, active: e.target.checked } : d)),
                      }))
                    }
                  />
                  <span>{item.day}</span>
                </label>
                {item.active ? (
                  <div className="co-hours-ranges">
                    {item.ranges.map((r, rIdx) => (
                      <div key={rIdx} className="co-hours-times">
                        <input
                          type="time"
                          value={r.from}
                          onChange={(e) =>
                            updateApp((o) => ({
                              ...o,
                              availability: o.availability.map((d, i) =>
                                i === idx ? { ...d, ranges: d.ranges.map((rng, j) => (j === rIdx ? { ...rng, from: e.target.value } : rng)) } : d
                              ),
                            }))
                          }
                        />
                        <span>to</span>
                        <input
                          type="time"
                          value={r.till}
                          onChange={(e) =>
                            updateApp((o) => ({
                              ...o,
                              availability: o.availability.map((d, i) =>
                                i === idx ? { ...d, ranges: d.ranges.map((rng, j) => (j === rIdx ? { ...rng, till: e.target.value } : rng)) } : d
                              ),
                            }))
                          }
                        />
                      </div>
                    ))}
                    {item.ranges.length < 2 && (
                      <button
                        type="button"
                        className="co-text-link"
                        onClick={() =>
                          updateApp((o) => ({
                            ...o,
                            availability: o.availability.map((d, i) =>
                              i === idx ? { ...d, ranges: [...d.ranges, { from: "17:00", till: "20:00" }] } : d
                            ),
                          }))
                        }
                      >
                        + Add range
                      </button>
                    )}
                  </div>
                ) : (
                  <span className="co-muted">Off</span>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            className="co-primary-btn"
            style={{ marginTop: 14 }}
            onClick={() => {
              updateApp((o) => ({ ...o, availabilitySaved: true }));
              setSubView("dashboard");
              setNotice("Weekly availability saved.");
            }}
          >
            Save Availability
          </button>
        </div>
      );
    }

    // CO-11: Session Pricing
    if (subView === "co-11-pricing") {
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => setSubView("dashboard")}>‹</button>
            <strong>Session Pricing</strong>
            <span className="co-step-count">CO-11</span>
          </header>
          <div className="co-intro">
            <p className="co-eyebrow">INDICATIVE RATES</p>
            <h1>Session Pricing</h1>
            <p>These are indicative profile rates. You can set a different final price per session or request.</p>
          </div>
          {app.pricing.map((rate) => (
            <div key={rate.id} className="co-card">
              <div className="co-card-top">
                <strong>{rate.discipline} · {rate.mode} ({rate.format})</strong>
                <button
                  type="button"
                  className="co-text-link"
                  onClick={() => updateApp((o) => ({ ...o, pricing: o.pricing.filter((p) => p.id !== rate.id) }))}
                >
                  Remove
                </button>
              </div>
              <p style={{ margin: "4px 0 0" }}>
                <strong>AED {rate.price}</strong> {rate.unit} · {rate.durationMins} mins
              </p>
            </div>
          ))}
          <section className="co-card">
            <h2>Add Indicative Rate</h2>
            <div className="co-form">
              <div className="co-pair">
                <label className="co-field">
                  Discipline
                  <select value={newRate.discipline} onChange={(e) => setNewRate((r) => ({ ...r, discipline: e.target.value }))}>
                    {(app.disciplines.length ? app.disciplines : ["Padel", "HYROX", "Yoga"]).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </label>
                <label className="co-field">
                  Mode
                  <select value={newRate.mode} onChange={(e) => setNewRate((r) => ({ ...r, mode: e.target.value as SessionMode }))}>
                    <option value="Offline">Offline</option>
                    <option value="Online">Online</option>
                  </select>
                </label>
              </div>
              <div className="co-pair">
                <label className="co-field">
                  Format
                  <select value={newRate.format} onChange={(e) => setNewRate((r) => ({ ...r, format: e.target.value as SessionFormat }))}>
                    <option value="Individual">Individual</option>
                    <option value="Group">Group</option>
                  </select>
                </label>
                <label className="co-field">
                  Unit
                  <select value={newRate.unit} onChange={(e) => setNewRate((r) => ({ ...r, unit: e.target.value as PricingUnit }))}>
                    <option value="Per Session">Per Session</option>
                    <option value="Per Hour">Per Hour</option>
                    <option value="Per Participant">Per Participant</option>
                  </select>
                </label>
              </div>
              <div className="co-pair">
                <label className="co-field">Price (AED)<KeyboardInput type="number" value={String(newRate.price)} onChange={(e) => setNewRate((r) => ({ ...r, price: Number(e.target.value) || 0 }))} /></label>
                <label className="co-field">Duration (mins)<KeyboardInput type="number" value={String(newRate.durationMins)} onChange={(e) => setNewRate((r) => ({ ...r, durationMins: Number(e.target.value) || 60 }))} /></label>
              </div>
              <button
                type="button"
                className="co-soft-btn"
                onClick={() => updateApp((o) => ({ ...o, pricing: [...o.pricing, { ...newRate, id: `cp-${Date.now()}` }] }))}
              >
                + Add Rate
              </button>
            </div>
          </section>
          <button
            type="button"
            className="co-primary-btn"
            onClick={() => {
              if (!app.pricing.length) {
                setError("Add at least one pricing rate.");
                return;
              }
              updateApp((o) => ({ ...o, pricingSaved: true }));
              setSubView("dashboard");
              setNotice("Indicative pricing saved.");
            }}
          >
            Save Pricing
          </button>
        </div>
      );
    }

    // CO-12: Commercial Agreement
    if (subView === "co-12-agreement") {
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => setSubView("dashboard")}>‹</button>
            <strong>Commercial Agreement</strong>
            <span className="co-step-count">CO-12</span>
          </header>
          <div className="co-intro">
            <p className="co-eyebrow">TERMS &amp; CONDITIONS</p>
            <h1>Coach Commercial Terms</h1>
          </div>
          <div className="co-kv-card">
            <div><span>Session Delivery</span><strong>Coach is responsible for session delivery, safety &amp; facilities/links.</strong></div>
            <div><span>Payment Processing</span><strong>Handled through your connected Merchant Account.</strong></div>
            <div><span>Cancellations</span><strong>Coach must notify confirmed participants promptly.</strong></div>
            <div><span>Commission &amp; Settlement</span><strong>Prototype placeholder — final commercial split TBD.</strong></div>
          </div>
          <label className="co-checkbox">
            <input
              type="checkbox"
              checked={app.agreementAccepted}
              onChange={(e) => updateApp((o) => ({ ...o, agreementAccepted: e.target.checked }))}
            />
            <span>I accept Meetvoy&apos;s Coach Commercial Agreement</span>
          </label>
          <button
            type="button"
            className="co-primary-btn"
            disabled={!app.agreementAccepted}
            onClick={() => {
              setSubView("dashboard");
              setNotice("Commercial Agreement accepted.");
            }}
          >
            Accept and Save
          </button>
        </div>
      );
    }

    // CO-13: Preview & Activate Coach Profile
    if (subView === "co-13-preview") {
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => setSubView("dashboard")}>‹</button>
            <strong>Your Coaching Profile Is Ready</strong>
            <span className="co-step-count">CO-13</span>
          </header>
          <div className="co-profile-preview">
            <img src={app.photo} alt={app.fullName} />
            <h2>{app.fullName}</h2>
            <p className="co-muted">{app.disciplines.join(" · ")} · {app.experienceYears} yrs exp</p>
            <p>{app.bio}</p>
            <div className="co-kv-card">
              <div><span>Mode</span><strong>{app.mode}</strong></div>
              <div><span>Skill Levels</span><strong>{app.skillLevels.join(", ")}</strong></div>
              <div><span>Indicative Rate</span><strong>From AED {app.pricing[0]?.price || 100}</strong></div>
              {!isOnlineOnly && <div><span>Areas</span><strong>{app.preferredAreas.join(", ")}</strong></div>}
            </div>
          </div>
          <div className="co-action-stack">
            <button type="button" className="co-primary-btn" disabled={!canActivate} onClick={activateCoachProfile}>
              Activate My Coach Profile
            </button>
            <button type="button" className="co-outline-btn" onClick={() => setSubView("dashboard")}>
              Back to Checklist
            </button>
          </div>
        </div>
      );
    }

    // CO-17: Create Coaching Session
    if (subView === "co-17-create-session") {
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => setSubView("dashboard")}>‹</button>
            <strong>Create a Session</strong>
            <span className="co-step-count">CO-17</span>
          </header>
          <div className="co-form">
            <label className="co-field">Session Title<KeyboardInput value={sessionDraft.title || ""} onChange={(e) => setSessionDraft((s) => ({ ...s, title: e.target.value }))} /></label>
            <div className="co-pair">
              <label className="co-field">
                Category
                <select value={sessionDraft.category} onChange={(e) => setSessionDraft((s) => ({ ...s, category: e.target.value as CoachCategory }))}>
                  {(app.categories.length ? app.categories : (["Sports", "Fitness", "Wellness"] as CoachCategory[])).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="co-field">
                Discipline
                <select value={sessionDraft.discipline} onChange={(e) => setSessionDraft((s) => ({ ...s, discipline: e.target.value }))}>
                  {(app.disciplines.length ? app.disciplines : ["Padel", "HYROX"]).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="co-field">Description<KeyboardTextarea rows={3} value={sessionDraft.description || ""} onChange={(e) => setSessionDraft((s) => ({ ...s, description: e.target.value }))} /></label>
            <div className="co-pair">
              <label className="co-field">
                Mode
                <select value={sessionDraft.mode} onChange={(e) => setSessionDraft((s) => ({ ...s, mode: e.target.value as SessionMode }))}>
                  {app.mode !== "Online Only" && <option value="Offline">Offline</option>}
                  {app.mode !== "Offline Only" && <option value="Online">Online</option>}
                </select>
              </label>
              <label className="co-field">
                Format
                <select value={sessionDraft.format} onChange={(e) => setSessionDraft((s) => ({ ...s, format: e.target.value as SessionFormat }))}>
                  <option value="Group">Group</option>
                  <option value="Individual">Individual</option>
                </select>
              </label>
            </div>
            <div className="co-pair">
              <label className="co-field">Date<KeyboardInput type="date" value={sessionDraft.date || ""} onChange={(e) => setSessionDraft((s) => ({ ...s, date: e.target.value }))} /></label>
              <label className="co-field">Start Time<KeyboardInput type="time" value={sessionDraft.time || ""} onChange={(e) => setSessionDraft((s) => ({ ...s, time: e.target.value }))} /></label>
            </div>
            <div className="co-pair">
              <label className="co-field">Duration (mins)<KeyboardInput type="number" value={String(sessionDraft.durationMins || 60)} onChange={(e) => setSessionDraft((s) => ({ ...s, durationMins: Number(e.target.value) || 60 }))} /></label>
              <label className="co-field">Price / Participant (AED)<KeyboardInput type="number" value={String(sessionDraft.price || 75)} onChange={(e) => setSessionDraft((s) => ({ ...s, price: Number(e.target.value) || 0 }))} /></label>
            </div>
            <div className="co-pair">
              <label className="co-field">Max Participants<KeyboardInput type="number" value={String(sessionDraft.capacity || 6)} onChange={(e) => setSessionDraft((s) => ({ ...s, capacity: Number(e.target.value) || 1 }))} /></label>
              <label className="co-field">
                Skill Level
                <select value={sessionDraft.skillLevel} onChange={(e) => setSessionDraft((s) => ({ ...s, skillLevel: e.target.value as SkillLevel }))}>
                  <option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>All Levels</option>
                </select>
              </label>
            </div>

            {sessionDraft.mode === "Offline" ? (
              <>
                <label className="co-field">Area<KeyboardInput value={sessionDraft.area || ""} onChange={(e) => setSessionDraft((s) => ({ ...s, area: e.target.value }))} /></label>
                <label className="co-field">
                  Partner Venue or Manual Venue
                  <select value="" onChange={(e) => e.target.value && setSessionDraft((s) => ({ ...s, venueName: e.target.value }))}>
                    <option value="">Choose Partner Venue (optional)</option>
                    {COACH_PARTNER_VENUES.map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                </label>
                <label className="co-field">Training Venue Name<KeyboardInput value={sessionDraft.venueName || ""} onChange={(e) => setSessionDraft((s) => ({ ...s, venueName: e.target.value }))} /></label>
                <label className="co-field">Meeting Address<KeyboardInput value={sessionDraft.address || ""} onChange={(e) => setSessionDraft((s) => ({ ...s, address: e.target.value }))} /></label>
                <label className="co-checkbox">
                  <input type="checkbox" checked={Boolean(sessionDraft.facilityConfirmed)} onChange={(e) => setSessionDraft((s) => ({ ...s, facilityConfirmed: e.target.checked }))} />
                  <span>I have arranged access to the selected training facility for this session.</span>
                </label>
              </>
            ) : (
              <label className="co-field">Online Meeting Link (optional now, can add before start)<KeyboardInput value={sessionDraft.meetingLink || ""} onChange={(e) => setSessionDraft((s) => ({ ...s, meetingLink: e.target.value }))} placeholder="https://meet.google.com/..." /></label>
            )}
            <label className="co-field">Equipment / Preparation<KeyboardInput value={sessionDraft.equipment || ""} onChange={(e) => setSessionDraft((s) => ({ ...s, equipment: e.target.value }))} /></label>
          </div>
          {error && <p className="co-error">{error}</p>}
          <div className="co-action-stack" style={{ marginTop: 12 }}>
            <button
              type="button"
              className="co-primary-btn"
              onClick={() => {
                setError("");
                if (!sessionDraft.title?.trim() || !sessionDraft.date || !sessionDraft.time) {
                  setError("Enter session title, date, and time.");
                  return;
                }
                if (sessionDraft.mode === "Offline" && (!sessionDraft.venueName?.trim() || !sessionDraft.facilityConfirmed)) {
                  setError("Enter venue and confirm training facility access.");
                  return;
                }
                setSubView("co-18-preview-session");
              }}
            >
              Preview Session
            </button>
            <button
              type="button"
              className="co-outline-btn"
              onClick={() => {
                const draftSession: CoachSession = {
                  id: `cs-${Date.now()}`,
                  coachId: coachIdForDashboard,
                  coachName: app.fullName,
                  coachPhoto: app.photo,
                  title: sessionDraft.title || "Draft Session",
                  category: (sessionDraft.category || "Sports") as CoachCategory,
                  discipline: sessionDraft.discipline || "Padel",
                  description: sessionDraft.description || "",
                  mode: (sessionDraft.mode || "Offline") as SessionMode,
                  format: (sessionDraft.format || "Group") as SessionFormat,
                  date: sessionDraft.date || futureDate(2),
                  time: sessionDraft.time || "18:00",
                  durationMins: sessionDraft.durationMins || 60,
                  skillLevel: (sessionDraft.skillLevel || "All Levels") as SkillLevel,
                  capacity: sessionDraft.capacity || 6,
                  participants: [],
                  price: sessionDraft.price || 75,
                  area: sessionDraft.area || "Dubai",
                  venueName: sessionDraft.venueName || "TBD",
                  address: sessionDraft.address || "",
                  facilityConfirmed: Boolean(sessionDraft.facilityConfirmed),
                  meetingLink: sessionDraft.meetingLink,
                  equipment: sessionDraft.equipment,
                  status: "Draft",
                };
                setState((o) => ({ ...o, sessions: [draftSession, ...o.sessions] }));
                setSubView("dashboard");
                setNotice("Session saved as Draft.");
              }}
            >
              Save Draft
            </button>
          </div>
        </div>
      );
    }

    // CO-18: Preview & Publish Session
    if (subView === "co-18-preview-session") {
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => setSubView("co-17-create-session")}>‹</button>
            <strong>Preview &amp; Publish</strong>
            <span className="co-step-count">CO-18</span>
          </header>
          <section className="co-card">
            <span className="co-eyebrow">{sessionDraft.discipline} · {sessionDraft.mode} · {sessionDraft.format}</span>
            <h1>{sessionDraft.title}</h1>
            <p className="co-muted">Coach: {app.fullName}</p>
            <div className="co-kv-list">
              <div><span>Date &amp; Time</span><strong>{sessionDraft.date} at {sessionDraft.time}</strong></div>
              <div><span>Duration</span><strong>{sessionDraft.durationMins} mins</strong></div>
              <div><span>Skill Level</span><strong>{sessionDraft.skillLevel}</strong></div>
              <div><span>Capacity</span><strong>{sessionDraft.capacity} participants</strong></div>
              <div><span>Location</span><strong>{sessionDraft.mode === "Online" ? "Online Session" : `${sessionDraft.venueName} (${sessionDraft.area})`}</strong></div>
              <div><span>Price</span><strong>AED {sessionDraft.price} per participant</strong></div>
            </div>
            <p style={{ marginTop: 10 }}>{sessionDraft.description}</p>
            {sessionDraft.equipment && <small className="co-muted">Preparation: {sessionDraft.equipment}</small>}
          </section>
          <div className="co-action-stack">
            <button
              type="button"
              className="co-primary-btn"
              onClick={() => {
                const newSession: CoachSession = {
                  id: `cs-${Date.now()}`,
                  coachId: coachIdForDashboard,
                  coachName: app.fullName,
                  coachPhoto: app.photo,
                  title: sessionDraft.title || "Coaching Session",
                  category: (sessionDraft.category || "Sports") as CoachCategory,
                  discipline: sessionDraft.discipline || "Padel",
                  description: sessionDraft.description || "",
                  mode: (sessionDraft.mode || "Offline") as SessionMode,
                  format: (sessionDraft.format || "Group") as SessionFormat,
                  date: sessionDraft.date || futureDate(2),
                  time: sessionDraft.time || "18:00",
                  durationMins: sessionDraft.durationMins || 60,
                  skillLevel: (sessionDraft.skillLevel || "All Levels") as SkillLevel,
                  capacity: sessionDraft.capacity || 6,
                  participants: [],
                  price: sessionDraft.price || 75,
                  area: sessionDraft.area || "Dubai",
                  venueName: sessionDraft.venueName || "Online",
                  address: sessionDraft.address || "",
                  facilityConfirmed: Boolean(sessionDraft.facilityConfirmed),
                  meetingLink: sessionDraft.meetingLink,
                  equipment: sessionDraft.equipment,
                  status: "Published",
                };
                setState((o) => ({ ...o, sessions: [newSession, ...o.sessions] }));
                setSubView("dashboard");
                setNotice(`"${newSession.title}" published! Eligible members can now join.`);
                onNotify(`New coaching session published: ${newSession.title}`, "member");
              }}
            >
              Publish Session
            </button>
            <button type="button" className="co-outline-btn" onClick={() => setSubView("co-17-create-session")}>
              Edit Session
            </button>
          </div>
        </div>
      );
    }

    // CO-23 & CO-24: Coach Reviews Member Request / Propose Alternative
    if (subView === "co-23-review-request" || subView === "co-24-propose") {
      const req = state.requests.find((r) => r.id === selectedReqId) || state.requests[0];
      if (!req) {
        return <div className="co-shell"><p className="co-empty">Request not found.</p></div>;
      }
      const isProposing = subView === "co-24-propose";
      const hasOverlap = state.sessions.some(
        (s) =>
          s.coachId === req.coachId &&
          s.status === "Published" &&
          s.date === acceptConfirm.date &&
          s.time === acceptConfirm.time
      );

      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => { setError(""); setSubView("dashboard"); }}>‹</button>
            <strong>{isProposing ? "Propose Alternative" : "Review Request"}</strong>
            <span className="co-step-count">{isProposing ? "CO-24" : "CO-23"}</span>
          </header>
          <section className="co-card">
            <span className="co-eyebrow">REQUEST FROM {req.memberName.toUpperCase()}</span>
            <h2>{req.discipline} ({req.format})</h2>
            <div className="co-kv-list">
              <div><span>Requested Date</span><strong>{req.date} at {req.time}</strong></div>
              <div><span>Duration</span><strong>{req.durationMins} mins</strong></div>
              <div><span>Mode</span><strong>{req.mode}</strong></div>
              <div><span>Participants</span><strong>{req.participantsCount} · {req.skillLevel}</strong></div>
              <div><span>Location</span><strong>{req.mode === "Online" ? "Online" : `${req.venueName || req.area}`}</strong></div>
              {req.requirements && <div><span>Notes</span><strong>{req.requirements}</strong></div>}
            </div>
          </section>

          <section className="co-card">
            <h2>{isProposing ? "Proposed Alternative Details" : "Confirm Final Session Details"}</h2>
            <div className="co-form">
              <div className="co-pair">
                <label className="co-field">Final Date<KeyboardInput type="date" value={acceptConfirm.date} onChange={(e) => setAcceptConfirm((c) => ({ ...c, date: e.target.value }))} /></label>
                <label className="co-field">Final Time<KeyboardInput type="time" value={acceptConfirm.time} onChange={(e) => setAcceptConfirm((c) => ({ ...c, time: e.target.value }))} /></label>
              </div>
              <div className="co-pair">
                <label className="co-field">Duration (mins)<KeyboardInput type="number" value={String(acceptConfirm.durationMins)} onChange={(e) => setAcceptConfirm((c) => ({ ...c, durationMins: Number(e.target.value) || 60 }))} /></label>
                <label className="co-field">Final Price (AED)<KeyboardInput type="number" value={String(acceptConfirm.price)} onChange={(e) => setAcceptConfirm((c) => ({ ...c, price: Number(e.target.value) || 0 }))} /></label>
              </div>
              <label className="co-field">
                Mode
                <select value={acceptConfirm.mode} onChange={(e) => setAcceptConfirm((c) => ({ ...c, mode: e.target.value as SessionMode }))}>
                  <option value="Offline">Offline</option>
                  <option value="Online">Online</option>
                </select>
              </label>
              {acceptConfirm.mode === "Offline" ? (
                <>
                  <label className="co-field">Area<KeyboardInput value={acceptConfirm.area} onChange={(e) => setAcceptConfirm((c) => ({ ...c, area: e.target.value }))} /></label>
                  <label className="co-field">Training Venue<KeyboardInput value={acceptConfirm.venueName} onChange={(e) => setAcceptConfirm((c) => ({ ...c, venueName: e.target.value }))} /></label>
                  <label className="co-checkbox">
                    <input type="checkbox" checked={acceptConfirm.facilityConfirmed} onChange={(e) => setAcceptConfirm((c) => ({ ...c, facilityConfirmed: e.target.checked }))} />
                    <span>I have arranged access to the training facility.</span>
                  </label>
                </>
              ) : (
                <label className="co-field">Meeting Link (optional)<KeyboardInput value={acceptConfirm.meetingLink} onChange={(e) => setAcceptConfirm((c) => ({ ...c, meetingLink: e.target.value }))} placeholder="https://meet.google.com/..." /></label>
              )}
            </div>
          </section>

          {hasOverlap && <p className="co-error">Overlapping confirmed session detected at {acceptConfirm.date} {acceptConfirm.time}.</p>}
          {error && <p className="co-error">{error}</p>}

          <div className="co-action-stack">
            {isProposing ? (
              <button
                type="button"
                className="co-primary-btn"
                onClick={() => {
                  if (hasOverlap) return;
                  setState((o) => ({
                    ...o,
                    requests: o.requests.map((r) =>
                      r.id === req.id
                        ? {
                            ...r,
                            status: "Alternative Proposed",
                            proposal: {
                              date: acceptConfirm.date,
                              time: acceptConfirm.time,
                              durationMins: acceptConfirm.durationMins,
                              mode: acceptConfirm.mode,
                              area: acceptConfirm.area,
                              venueName: acceptConfirm.venueName,
                              price: acceptConfirm.price,
                              meetingLink: acceptConfirm.meetingLink,
                            },
                          }
                        : r
                    ),
                  }));
                  setSubView("dashboard");
                  setNotice("Alternative proposal sent to member.");
                  onNotify(`${req.coachName} proposed an alternative time/price for your ${req.discipline} request.`, "member");
                }}
              >
                Send Proposal
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="co-primary-btn"
                  onClick={() => {
                    if (hasOverlap) return;
                    if (acceptConfirm.mode === "Offline" && !acceptConfirm.facilityConfirmed) {
                      setError("Confirm training facility access before accepting.");
                      return;
                    }
                    setState((o) => ({
                      ...o,
                      requests: o.requests.map((r) =>
                        r.id === req.id
                          ? {
                              ...r,
                              status: "Coach Accepted",
                              finalDate: acceptConfirm.date,
                              finalTime: acceptConfirm.time,
                              finalDurationMins: acceptConfirm.durationMins,
                              finalMode: acceptConfirm.mode,
                              finalArea: acceptConfirm.area,
                              finalVenueName: acceptConfirm.venueName,
                              finalPrice: acceptConfirm.price,
                              meetingLink: acceptConfirm.meetingLink,
                            }
                          : r
                      ),
                    }));
                    setSubView("dashboard");
                    setNotice("Request accepted! Waiting for member payment.");
                    onNotify(`${req.coachName} accepted your ${req.discipline} request! Proceed to payment.`, "member");
                  }}
                >
                  Accept Request
                </button>
                <button type="button" className="co-outline-btn" onClick={() => setSubView("co-24-propose")}>
                  Propose Alternative
                </button>
                <button type="button" className="co-danger-outline-btn" onClick={() => setSheet("reject-request")}>
                  Reject Request
                </button>
              </>
            )}
          </div>

          <BottomSheet open={sheet === "reject-request"} onOpenChange={(o) => !o && setSheet("")} title="Reject Request" description="Select a reason">
            <div className="co-sheet">
              <div className="co-chip-row">
                {["Not Available", "Unable to Arrange Training Venue", "Requested Session Not Supported", "Other"].map((r) => (
                  <button key={r} type="button" className={rejectReason === r ? "active" : ""} onClick={() => setRejectReason(r)}>{r}</button>
                ))}
              </div>
              <button
                type="button"
                className="co-primary-btn"
                onClick={() => {
                  setState((o) => ({
                    ...o,
                    requests: o.requests.map((r) => (r.id === req.id ? { ...r, status: "Rejected", rejectReason } : r)),
                  }));
                  setSheet("");
                  setSubView("dashboard");
                  onNotify(`${req.coachName} declined your ${req.discipline} request: ${rejectReason}`, "member");
                }}
              >
                Confirm Rejection
              </button>
            </div>
          </BottomSheet>
        </div>
      );
    }

    // CO-28: Coach Session Management
    if (subView === "co-28-manage-session") {
      const s = state.sessions.find((item) => item.id === selectedSessionId) || state.sessions[0];
      if (!s) return <div className="co-shell"><p className="co-empty">Session not found.</p></div>;
      return (
        <div className="co-shell">
          <header className="co-sticky-header">
            <button type="button" className="co-back-btn" onClick={() => setSubView("dashboard")}>‹</button>
            <strong>Manage Session</strong>
            <span className="co-step-count">CO-28</span>
          </header>
          <section className="co-card">
            <div className="co-card-top">
              <span className="co-eyebrow">{s.discipline} · {s.mode}</span>
              <span className={`co-status-chip ${s.status === "Published" ? "active" : ""}`}>{s.status}</span>
            </div>
            <h2>{s.title}</h2>
            <div className="co-kv-list">
              <div><span>Date &amp; Time</span><strong>{s.date} at {s.time}</strong></div>
              <div><span>Location</span><strong>{s.mode === "Online" ? "Online" : s.venueName}</strong></div>
              <div><span>Confirmed Participants ({s.participants.length}/{s.capacity})</span><strong>{s.participants.join(", ") || "None yet"}</strong></div>
              <div><span>Payment Status</span><strong>{s.paymentStatus || (s.participants.length ? "Paid" : "Not Started")}</strong></div>
            </div>
          </section>
          {s.mode === "Online" && (
            <section className="co-card">
              <label className="co-field">
                Online Meeting Link
                <KeyboardInput
                  value={s.meetingLink || ""}
                  placeholder="https://meet.google.com/abc-defg-hij"
                  onChange={(e) => {
                    const link = e.target.value;
                    setState((o) => ({ ...o, sessions: o.sessions.map((item) => (item.id === s.id ? { ...item, meetingLink: link } : item)) }));
                  }}
                />
              </label>
              <button
                type="button"
                className="co-soft-btn"
                style={{ marginTop: 8 }}
                onClick={() => {
                  setNotice("Meeting link updated and shared with confirmed participants.");
                  onNotify(`Meeting link updated for ${s.title}`, "member");
                }}
              >
                Save &amp; Notify Participants
              </button>
            </section>
          )}
          <div className="co-action-stack">
            {s.status !== "Completed" && s.status !== "Cancelled" && (
              <>
                <button
                  type="button"
                  className="co-primary-btn"
                  onClick={() => {
                    setState((o) => ({ ...o, sessions: o.sessions.map((item) => (item.id === s.id ? { ...item, status: "Completed" } : item)) }));
                    setNotice("Session marked Completed.");
                  }}
                >
                  Mark Session Completed
                </button>
                <button
                  type="button"
                  className="co-danger-outline-btn"
                  onClick={() => {
                    setState((o) => ({
                      ...o,
                      sessions: o.sessions.map((item) =>
                        item.id === s.id
                          ? { ...item, status: "Cancelled", paymentStatus: item.participants.length ? "Refund Required" : "Not Started" }
                          : item
                      ),
                    }));
                    setNotice(s.participants.length ? "Session cancelled — simulated Refund Required state recorded." : "Session cancelled.");
                    onNotify(`Session cancelled: ${s.title}`, "member");
                  }}
                >
                  Cancel Session
                </button>
              </>
            )}
          </div>
        </div>
      );
    }

    // MAIN COACH DASHBOARD (CO-06 Incomplete OR CO-14 Active)
    return (
      <div className="co-shell">
        <header className="co-sticky-header co-coach-header">
          <div className="co-header-person">
            <img src={app.photo} alt={app.fullName} />
            <div>
              <strong>{app.fullName}</strong>
              <small>{app.disciplines.join(" · ")}</small>
            </div>
          </div>
          <div className="co-header-badges">
            <span className={`co-status-chip ${isUserCoachActive ? "active" : ""}`}>
              {isUserCoachActive ? "Active Coach" : "Setup Incomplete"}
            </span>
          </div>
        </header>

        {notice && <p className="co-notice-banner" role="status">{notice}</p>}
        {error && <p className="co-error" role="alert">{error}</p>}

        {/* CO-06 Setup Incomplete Checklist */}
        {!isUserCoachActive && (
          <section className="co-card">
            <div className="co-card-top">
              <div>
                <p className="co-eyebrow">ADMIN APPROVED · PROFILE NOT ACTIVE</p>
                <h2>Complete Your Coach Profile</h2>
              </div>
              <strong style={{ color: "#a51a4d" }}>{completionPct}%</strong>
            </div>
            <p className="co-muted">Complete the required setup to make your profile visible to Meetvoy members.</p>
            <div className="co-progress-bar"><div style={{ width: `${completionPct}%` }} /></div>
            <div className="co-checklist">
              {checklist.map((item) => (
                <button key={item.id} type="button" className="co-check-row" onClick={() => setSubView(item.id)}>
                  <div>
                    <strong>{item.label}</strong>
                    <small>{item.na ? "Not Applicable (Online Only)" : item.done ? "Completed ✓" : "Incomplete"}</small>
                  </div>
                  <span className={`co-status-chip ${item.done ? "active" : ""}`}>
                    {item.na ? "N/A" : item.done ? "Edit" : "Complete"}
                  </span>
                </button>
              ))}
            </div>
            <div className="co-action-stack" style={{ marginTop: 12 }}>
              <button type="button" className="co-outline-btn" onClick={() => setSubView("co-13-preview")}>
                Preview My Coach Profile
              </button>
              <button type="button" className="co-primary-btn" disabled={!canActivate} onClick={activateCoachProfile}>
                Activate My Coach Profile
              </button>
            </div>
          </section>
        )}

        {/* CO-14 Active Coach Dashboard */}
        <button
          type="button"
          className="co-primary-btn"
          disabled={!isUserCoachActive}
          onClick={() => setSubView("co-17-create-session")}
        >
          <PlusIcon /> Create a Session
        </button>

        <div className="co-counter-grid" style={{ marginTop: 12 }}>
          <div className="co-counter"><span>Upcoming Sessions</span><strong>{coachSessions.filter((s) => s.status === "Published").length}</strong></div>
          <div className="co-counter"><span>Pending Requests</span><strong>{pendingRequests.length}</strong></div>
          <div className="co-counter"><span>Monthly Participants</span><strong>{totalParticipants}</strong></div>
          <div className="co-counter"><span>Payment Volume</span><strong>AED {totalVol.toFixed(0)}</strong></div>
        </div>

        {/* 2. Incoming Session Requests */}
        <section className="co-section">
          <h2>Incoming Session Requests</h2>
          {activeRequests.length ? (
            activeRequests.map((req) => (
              <div key={req.id} className="co-card">
                <div className="co-card-top">
                  <strong>{req.memberName.split(" ")[0]} · {req.discipline}</strong>
                  <span className={`co-status-chip ${req.status === "Confirmed" ? "active" : ""}`}>{req.status}</span>
                </div>
                <p className="co-muted">{req.date} at {req.time} · {req.mode} · {req.format}</p>
                <button
                  type="button"
                  className="co-soft-btn"
                  disabled={!isUserCoachActive}
                  onClick={() => {
                    setSelectedReqId(req.id);
                    setAcceptConfirm({
                      date: req.date,
                      time: req.time,
                      durationMins: req.durationMins,
                      mode: req.mode,
                      area: req.area,
                      venueName: req.venueName,
                      price: req.indicativePrice,
                      meetingLink: req.meetingLink || "",
                      facilityConfirmed: req.mode === "Online",
                      note: "",
                    });
                    setSubView("co-23-review-request");
                  }}
                >
                  Review Request
                </button>
              </div>
            ))
          ) : (
            <p className="co-empty">Member coaching requests will appear here.</p>
          )}
        </section>

        {/* 3 & 4. Upcoming / Published Sessions */}
        <section className="co-section">
          <h2>Upcoming &amp; Published Sessions</h2>
          {coachSessions.length ? (
            coachSessions.map((s) => (
              <button
                key={s.id}
                type="button"
                className="co-card"
                style={{ textAlign: "left", width: "100%" }}
                onClick={() => { setSelectedSessionId(s.id); setSubView("co-28-manage-session"); }}
              >
                <div className="co-card-top">
                  <strong>{s.title}</strong>
                  <span className={`co-status-chip ${s.status === "Published" ? "active" : ""}`}>{s.status}</span>
                </div>
                <p className="co-muted">{s.date} at {s.time} · {s.mode} · {s.mode === "Online" ? "Online" : s.venueName}</p>
                <small>{s.participants.length}/{s.capacity} confirmed · AED {s.price}</small>
              </button>
            ))
          ) : (
            <p className="co-empty">No published sessions yet. Tap + Create a Session above.</p>
          )}
        </section>

        {/* 5. Recent Transactions */}
        <section className="co-section">
          <h2>Recent Transactions</h2>
          {paidTxns.length ? (
            paidTxns.map((t) => (
              <div key={t.id} className="co-card">
                <div className="co-card-top">
                  <strong>{t.ref} · {t.memberName}</strong>
                  <span className="co-status-chip active">{t.status}</span>
                </div>
                <p className="co-muted">{t.title} · AED {t.finalAmount.toFixed(2)}</p>
              </div>
            ))
          ) : (
            <p className="co-empty">Completed coaching payments will appear here.</p>
          )}
        </section>

        {/* 6–10. Quick Settings & Switch to Member */}
        <section className="co-section">
          <h2>Coach Settings &amp; Profile</h2>
          <div className="co-checklist">
            <button type="button" className="co-check-row" onClick={() => setSubView("co-08-preferences")}><span>Coaching Profile &amp; Preferences</span><ChevronRightIcon /></button>
            <button type="button" className="co-check-row" onClick={() => setSubView("co-11-pricing")}><span>Pricing</span><ChevronRightIcon /></button>
            <button type="button" className="co-check-row" onClick={() => setSubView("co-10-availability")}><span>Availability</span><ChevronRightIcon /></button>
            <button type="button" className="co-check-row" onClick={() => setSubView("co-09-locations")}><span>Preferred Locations</span><ChevronRightIcon /></button>
            <button type="button" className="co-check-row" onClick={() => setSubView("co-07-merchant")}><span>Merchant Account</span><ChevronRightIcon /></button>
          </div>
        </section>

        <button type="button" className="co-primary-btn" onClick={onExitToMember}>
          Switch to Member Profile
        </button>
      </div>
    );
  }

  // =========================================================================
  // JOURNEY 1: BECOME A COACH ONBOARDING (CO-01 to CO-05)
  // =========================================================================
  const goBackOnboarding = () => {
    keyboard.hide();
    setError("");
    if (onboardingStep === "co-stage1") return setOnboardingStep("co-intro");
    if (onboardingStep === "co-stage2") return setOnboardingStep("co-stage1");
    onExitToMember();
  };

  return (
    <div className="co-shell">
      <header className="co-sticky-header">
        <button type="button" className="co-back-btn" onClick={goBackOnboarding} aria-label="Back">‹</button>
        <strong>Become a Coach</strong>
        <span className="co-step-count">
          {onboardingStep === "co-stage1" ? "Step 1 of 2" : onboardingStep === "co-stage2" ? "Step 2 of 2" : ""}
        </span>
      </header>

      {(onboardingStep === "co-stage1" || onboardingStep === "co-stage2") && (
        <div className="co-progress-bar"><div style={{ width: onboardingStep === "co-stage1" ? "50%" : "100%" }} /></div>
      )}

      {/* CO-01: Intro */}
      {onboardingStep === "co-intro" && (
        <>
          <div className="co-intro">
            <p className="co-eyebrow">BUSINESS OPPORTUNITIES</p>
            <h1>Become a Meetvoy Coach</h1>
            <p>Help people learn, train and connect through activities they love.</p>
          </div>
          <div className="co-benefit-list">
            <div><PlusIcon /><span>Create and publish your own coaching sessions</span></div>
            <div><PersonIcon /><span>Receive session requests from Meetvoy members</span></div>
            <div><GlobeIcon /><span>Offer online or offline coaching</span></div>
            <div><ClockIcon /><span>Set your own pricing and availability</span></div>
            <div><LockClosedIcon /><span>Receive payments through Meetvoy</span></div>
          </div>
          <div className="co-card">
            <p className="co-eyebrow">SIMPLE 2-STAGE APPLICATION</p>
            <p style={{ margin: "4px 0 0" }}><strong>Stage 1 – About You</strong><br /><strong>Stage 2 – Verification &amp; Agreement</strong></p>
          </div>
          {screenNode && createPortal(
            <div className="co-dock">
              <button type="button" className="co-primary-btn" onClick={() => setOnboardingStep("co-stage1")}>
                Get Started
              </button>
            </div>,
            screenNode
          )}
        </>
      )}

      {/* CO-02: Stage 1 – About You */}
      {onboardingStep === "co-stage1" && (
        <>
          <div className="co-intro">
            <p className="co-eyebrow">STEP 1 OF 2 · ABOUT YOU</p>
            <h1>Coach Profile</h1>
            <p>Prefilled from your Meetvoy member account.</p>
          </div>
          {app.verified ? (
            <div className="co-verified-pill"><CheckIcon /> Identity Verified (Meetvoy KYC)</div>
          ) : (
            <button type="button" className="co-soft-btn" onClick={onOpenVerify}>
              Complete Identity Verification First
            </button>
          )}
          <div className="co-form">
            <label className="co-field">Full Name<KeyboardInput value={app.fullName} onChange={(e) => updateApp((o) => ({ ...o, fullName: e.target.value }))} /></label>
            <div className="co-pair">
              <label className="co-field">Mobile Number<KeyboardInput value={app.mobile} onChange={(e) => updateApp((o) => ({ ...o, mobile: e.target.value }))} /></label>
              <label className="co-field">Email Address<KeyboardInput value={app.email} onChange={(e) => updateApp((o) => ({ ...o, email: e.target.value }))} /></label>
            </div>
            <label className="co-field">Professional Biography<KeyboardTextarea rows={3} value={app.bio} onChange={(e) => updateApp((o) => ({ ...o, bio: e.target.value }))} /></label>
            <div className="co-pair">
              <label className="co-field">Years of Experience<KeyboardInput type="number" value={app.experienceYears} onChange={(e) => updateApp((o) => ({ ...o, experienceYears: e.target.value }))} /></label>
              <label className="co-field">Languages Spoken<KeyboardInput value={app.languages.join(", ")} onChange={(e) => updateApp((o) => ({ ...o, languages: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))} /></label>
            </div>

            <span className="co-label">Coaching Categories (select one or more)</span>
            <div className="co-chip-row">
              {(["Sports", "Fitness", "Wellness"] as CoachCategory[]).map((cat) => {
                const active = app.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    className={active ? "active" : ""}
                    onClick={() =>
                      updateApp((o) => ({
                        ...o,
                        categories: active ? o.categories.filter((c) => c !== cat) : [...o.categories, cat],
                      }))
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <span className="co-label">Coaching Disciplines (select multiple)</span>
            {(app.categories.length ? app.categories : (["Sports", "Fitness", "Wellness"] as CoachCategory[])).map((cat) => (
              <div key={cat}>
                <small className="co-muted">{cat}</small>
                <div className="co-chip-row">
                  {COACH_DISCIPLINES[cat].map((disc) => {
                    const active = app.disciplines.includes(disc);
                    return (
                      <button
                        key={disc}
                        type="button"
                        className={active ? "active" : ""}
                        onClick={() =>
                          updateApp((o) => ({
                            ...o,
                            disciplines: active ? o.disciplines.filter((d) => d !== disc) : [...o.disciplines, disc],
                          }))
                        }
                      >
                        {disc}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="co-offer-section">
              <div className="co-offer-head">
                <strong>What offer do you want to provide?</strong>
                <small>Stand out to Meetvoy members discovering coaches for the first time.</small>
              </div>
              <div className="co-offer-list">
                {(
                  [
                    { id: "free_first", title: "Free First Session", desc: "Complimentary 30-min trial or assessment" },
                    { id: "discount", title: "Additional Member Discount", desc: "Offer extra % off for Meetvoy members" },
                    { id: "package", title: "Package Deal", desc: "e.g. 5-Session Bundle or Buy 4 Get 1 Free" },
                  ] as { id: CoachOfferOption; title: string; desc: string }[]
                ).map((opt) => {
                  const currentOffer = app.memberOffer || { offerTypes: ["free_first"], discountPercent: 10, summary: "" };
                  const selected = currentOffer.offerTypes.includes(opt.id);
                  return (
                    <div key={opt.id} className={`co-offer-card ${selected ? "selected" : ""}`}>
                      <button
                        type="button"
                        className="co-offer-toggle"
                        onClick={() =>
                          updateApp((o) => {
                            const prev = o.memberOffer || { offerTypes: ["free_first"], discountPercent: 10, summary: "" };
                            const nextTypes = prev.offerTypes.includes(opt.id)
                              ? prev.offerTypes.filter((t) => t !== opt.id)
                              : [...prev.offerTypes, opt.id];
                            return { ...o, memberOffer: { ...prev, offerTypes: nextTypes } };
                          })
                        }
                      >
                        <span className="co-offer-check">{selected ? <CheckIcon /> : null}</span>
                        <span className="co-offer-copy">
                          <strong>{opt.title}</strong>
                          <small>{opt.desc}</small>
                        </span>
                      </button>
                      {opt.id === "discount" && selected && (
                        <div className="co-offer-pills">
                          {[10, 15, 20].map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              className={currentOffer.discountPercent === pct ? "active" : ""}
                              onClick={() =>
                                updateApp((o) => ({
                                  ...o,
                                  memberOffer: {
                                    ...(o.memberOffer || { offerTypes: ["free_first"], discountPercent: 10, summary: "" }),
                                    discountPercent: pct,
                                  },
                                }))
                              }
                            >
                              {pct}% Off
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <label className="co-field">
                Offer details (shown on your coach profile)
                <KeyboardInput
                  value={app.memberOffer?.summary || ""}
                  onChange={(e) =>
                    updateApp((o) => ({
                      ...o,
                      memberOffer: {
                        ...(o.memberOffer || { offerTypes: ["free_first"], discountPercent: 10, summary: "" }),
                        summary: e.target.value,
                      },
                    }))
                  }
                  placeholder="e.g. Free first 30-min assessment + 15% off 5-session pack"
                />
              </label>
            </div>
          </div>
          {screenNode && createPortal(
            <div className="co-dock">
              {error && <p className="co-error">{error}</p>}
              <button
                type="button"
                className="co-primary-btn"
                onClick={() => {
                  setError("");
                  if (!app.fullName.trim() || !app.mobile.trim() || !app.email.trim() || !app.bio.trim()) {
                    setError("Complete all mandatory profile fields.");
                    return;
                  }
                  if (!app.categories.length || !app.disciplines.length) {
                    setError("Select at least one coaching category and discipline.");
                    return;
                  }
                  setOnboardingStep("co-stage2");
                }}
              >
                Continue
              </button>
            </div>,
            screenNode
          )}
        </>
      )}

      {/* CO-03: Stage 2 – Verification & Agreement */}
      {onboardingStep === "co-stage2" && (
        <>
          <div className="co-intro">
            <p className="co-eyebrow">STEP 2 OF 2 · VERIFICATION &amp; AGREEMENT</p>
            <h1>Qualifications &amp; Declaration</h1>
            <p>Simulated document uploads. Mark Not Applicable where a licence does not apply.</p>
          </div>
          {app.docs.map((doc) => (
            <section key={doc.id} className="co-card">
              <div className="co-card-top">
                <strong>{doc.docType} {doc.required ? "*" : ""}</strong>
                <span className={`co-status-chip ${doc.uploaded ? "active" : ""}`}>
                  {doc.uploaded ? "Uploaded" : doc.notApplicable ? "Not Applicable" : "Pending"}
                </span>
              </div>
              {!doc.notApplicable && (
                <>
                  <small className="co-muted">{doc.uploaded ? doc.fileName : "PDF, JPG or PNG"}</small>
                  <div className="co-doc-actions" style={{ marginTop: 6 }}>
                    <button
                      type="button"
                      className="co-soft-btn"
                      onClick={() =>
                        updateApp((o) => ({
                          ...o,
                          docs: o.docs.map((d) =>
                            d.id === doc.id ? { ...d, uploaded: true, fileName: `${doc.id}_verified.pdf`, notApplicable: false } : d
                          ),
                        }))
                      }
                    >
                      {doc.uploaded ? "Replace" : "Upload"}
                    </button>
                    {doc.uploaded && (
                      <button
                        type="button"
                        className="co-outline-btn"
                        onClick={() =>
                          updateApp((o) => ({
                            ...o,
                            docs: o.docs.map((d) => (d.id === doc.id ? { ...d, uploaded: false, fileName: "" } : d)),
                          }))
                        }
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="co-pair" style={{ marginTop: 8 }}>
                    <KeyboardInput
                      placeholder="Issuing Organization"
                      value={doc.issuingOrg}
                      onChange={(e) =>
                        updateApp((o) => ({
                          ...o,
                          docs: o.docs.map((d) => (d.id === doc.id ? { ...d, issuingOrg: e.target.value } : d)),
                        }))
                      }
                    />
                    <KeyboardInput
                      type="date"
                      aria-label="Expiry Date"
                      value={doc.expiryDate}
                      onChange={(e) =>
                        updateApp((o) => ({
                          ...o,
                          docs: o.docs.map((d) => (d.id === doc.id ? { ...d, expiryDate: e.target.value } : d)),
                        }))
                      }
                    />
                  </div>
                </>
              )}
              <label className="co-checkbox" style={{ margin: "8px 0 0", padding: 8 }}>
                <input
                  type="checkbox"
                  checked={doc.notApplicable}
                  onChange={(e) =>
                    updateApp((o) => ({
                      ...o,
                      docs: o.docs.map((d) =>
                        d.id === doc.id ? { ...d, notApplicable: e.target.checked, uploaded: e.target.checked ? false : d.uploaded } : d
                      ),
                    }))
                  }
                />
                <span>Not Applicable</span>
              </label>
              {doc.notApplicable && (
                <KeyboardInput
                  placeholder="Short explanation (e.g. Independent coach)"
                  value={doc.naReason}
                  onChange={(e) =>
                    updateApp((o) => ({
                      ...o,
                      docs: o.docs.map((d) => (d.id === doc.id ? { ...d, naReason: e.target.value } : d)),
                    }))
                  }
                />
              )}
            </section>
          ))}

          <section className="co-card">
            <h2>Coach Declaration &amp; Partnership Conditions</h2>
            <ul className="co-decl-list">
              <li>Submitted information is accurate.</li>
              <li>You are responsible for delivering coaching services and participant safety.</li>
              <li>You are responsible for relevant licences, offline facilities, and online links.</li>
              <li>Coaching must comply with Meetvoy&apos;s conduct and safety policies.</li>
            </ul>
            <label className="co-checkbox" style={{ marginBottom: 0 }}>
              <input
                type="checkbox"
                checked={app.declarationAccepted}
                onChange={(e) => updateApp((o) => ({ ...o, declarationAccepted: e.target.checked }))}
              />
              <span>I accept the Coach Declaration and Partnership Conditions</span>
            </label>
          </section>

          {screenNode && createPortal(
            <div className="co-dock">
              {error && <p className="co-error">{error}</p>}
              <button
                type="button"
                className="co-primary-btn"
                onClick={() => {
                  setError("");
                  const missing = app.docs.some((d) => !d.uploaded && !d.notApplicable);
                  if (missing) {
                    setError("Upload each document or mark it Not Applicable.");
                    return;
                  }
                  if (!app.declarationAccepted) {
                    setError("Accept the Coach Declaration to submit.");
                    return;
                  }
                  updateApp((o) => ({ ...o, status: "Under Review", submittedAt: new Date().toISOString().slice(0, 10) }));
                  setOnboardingStep("co-status");
                  onNotify("Coach application submitted for Meetvoy Admin review.", "admin");
                }}
              >
                Submit Application
              </button>
            </div>,
            screenNode
          )}
        </>
      )}

      {/* CO-04: Application Submitted */}
      {onboardingStep === "co-status" && (
        <>
          <div className="co-intro">
            <p className="co-eyebrow">STATUS · {app.status.toUpperCase()}</p>
            <h1>Your Coach Application Has Been Submitted</h1>
            <p>The Meetvoy team will review your information and supporting documents.</p>
            {app.adminNote && <p className="co-error">{app.adminNote}</p>}
          </div>
          <ol className="co-timeline">
            <li className="done">Application Submitted</li>
            <li className={app.status === "Admin Approved" ? "done" : "current"}>Admin Review</li>
            <li className={app.status === "Admin Approved" ? "done" : ""}>Approval</li>
            <li>Coach Profile Setup</li>
          </ol>
          <div className="co-action-stack">
            <button type="button" className="co-primary-btn" onClick={onExitToMember}>Back to My Profile</button>
            <button type="button" className="co-outline-btn" onClick={() => setOnboardingStep("co-stage1")}>Edit Application</button>
          </div>
        </>
      )}

      {/* CO-05: Application Approved */}
      {onboardingStep === "co-approved" && (
        <div className="co-success-panel">
          <span className="co-success-icon"><CheckIcon /></span>
          <p className="co-eyebrow">APPLICATION APPROVED</p>
          <h1>Congratulations! Your Coach Application Is Approved</h1>
          <p>Complete your coaching profile, payment setup and availability to start offering sessions on Meetvoy.</p>
          <div className="co-action-stack">
            <button type="button" className="co-primary-btn" onClick={onSwitchToDashboard}>Open Coach Dashboard</button>
            <button type="button" className="co-outline-btn" onClick={onExitToMember}>Return to Member Profile</button>
          </div>
        </div>
      )}
    </div>
  );
}
