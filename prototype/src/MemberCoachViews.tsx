import { useState, type Dispatch, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  GlobeIcon,
  LockClosedIcon,
  StarIcon,
} from "@radix-ui/react-icons";
import { KeyboardInput, KeyboardTextarea, useKeyboard } from "./mobile";
import {
  calcCoachCheckout,
  COACH_AREAS,
  COACH_CATEGORIES,
  COACH_DISCIPLINES,
  COACH_PARTNER_VENUES,
  formatCoachOffer,
  type CoachCategory,
  type CoachModuleState,
  type CoachProfile,
  type CoachSession,
  type CoachSessionRequest,
  type CoachTransaction,
  type SessionFormat,
  type SessionMode,
  type SkillLevel,
} from "./coachTypes";
import "./coach.css";

export type MemberCoachScreen =
  | "hub"
  | "session-detail"
  | "coach-profile"
  | "request-session"
  | "request-status"
  | "review-proposal"
  | "checkout"
  | "confirmed"
  | "upcoming-detail";

type Props = {
  state: CoachModuleState;
  setState: Dispatch<SetStateAction<CoachModuleState>>;
  memberName: string;
  memberTier: "Guest" | "Buddy" | "Close Buddy";
  memberPreferences: string[];
  initialScreen?: MemberCoachScreen;
  initialTab?: "sessions" | "coaches";
  initialSessionId?: string;
  initialCoachId?: string;
  initialRequestId?: string;
  onBack: () => void;
  onRequireSetup: () => void;
  onNotify: (text: string, target?: "member" | "coach") => void;
  onFindCompany?: (session: CoachSession) => void;
  onShareSession?: (session: CoachSession) => void;
};

const futureDate = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
};

export default function MemberCoachViews({
  state,
  setState,
  memberName,
  memberTier,
  memberPreferences,
  initialScreen = "hub",
  initialTab = "sessions",
  initialSessionId = "",
  initialCoachId = "",
  initialRequestId = "",
  onBack,
  onRequireSetup,
  onNotify,
  onFindCompany,
  onShareSession,
}: Props) {
  const keyboard = useKeyboard();
  const screenNode = document.querySelector<HTMLElement>('[data-testid="device-screen"]');

  const [screen, setScreen] = useState<MemberCoachScreen>(initialScreen);
  const [tab, setTab] = useState<"sessions" | "coaches">(initialTab);
  const [interestMode, setInterestMode] = useState<"interests" | "all">("interests");
  const [filterCat, setFilterCat] = useState<"" | CoachCategory>("");
  const [filterMode, setFilterMode] = useState<"" | SessionMode>("");
  const [filterArea, setFilterArea] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [selectedSessionId, setSelectedSessionId] = useState(initialSessionId);
  const [selectedCoachId, setSelectedCoachId] = useState(initialCoachId);
  const [selectedRequestId, setSelectedRequestId] = useState(initialRequestId);

  const [checkoutTarget, setCheckoutTarget] = useState<{
    kind: "session" | "request";
    id: string;
    title: string;
    coachId: string;
    coachName: string;
    date: string;
    time: string;
    durationMins: number;
    mode: SessionMode;
    location: string;
    price: number;
  } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"Card" | "Apple Pay" | "Google Pay">("Card");
  const [paymentState, setPaymentState] = useState<"ready" | "pending" | "failed">("ready");
  const [confirmedTxn, setConfirmedTxn] = useState<CoachTransaction | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Request Form (CO-21)
  const [reqDraft, setReqDraft] = useState({
    discipline: "Padel",
    date: futureDate(4),
    time: "18:00",
    durationMins: 60,
    mode: "Offline" as SessionMode,
    format: "Individual" as SessionFormat,
    participantsCount: 1,
    skillLevel: "Beginner" as SkillLevel,
    area: "Jumeirah Lake Towers",
    venueName: "Lakeside Padel Club – JLT",
    requirements: "",
  });

  const isGuest = memberTier === "Guest";
  const isCloseBuddy = memberTier === "Close Buddy";
  const firstMemberName = memberName || "Aisha Sharma";

  // Deterministic preference matching (CO-21)
  const normalizedPrefs = memberPreferences.map((p) => p.toLowerCase());
  const matchesMemberPrefs = (cats: string[], discs: string[]) => {
    if (interestMode === "all" || !normalizedPrefs.length) return true;
    return [...cats, ...discs].some((item) =>
      normalizedPrefs.some((p) => p.includes(item.toLowerCase()) || item.toLowerCase().includes(p))
    );
  };

  const activeCoaches = state.coaches.filter((c) => c.status === "Active");
  const publishedSessions = state.sessions.filter((s) => s.status === "Published" || s.status === "Full");

  const filteredSessions = publishedSessions.filter((s) => {
    if (!matchesMemberPrefs([s.category], [s.discipline])) return false;
    if (filterCat && s.category !== filterCat) return false;
    if (filterMode && s.mode !== filterMode) return false;
    if (filterArea && !s.area.toLowerCase().includes(filterArea.toLowerCase())) return false;
    return true;
  });

  const filteredCoaches = activeCoaches.filter((c) => {
    if (!matchesMemberPrefs(c.categories, c.disciplines)) return false;
    if (filterCat && !c.categories.includes(filterCat)) return false;
    if (filterMode && c.mode !== "Both Online and Offline" && !c.mode.startsWith(filterMode)) return false;
    if (filterArea && !c.preferredAreas.some((a) => a.toLowerCase().includes(filterArea.toLowerCase()))) return false;
    return true;
  });

  const selectedSession = state.sessions.find((s) => s.id === selectedSessionId);
  const selectedCoach = activeCoaches.find((c) => c.id === selectedCoachId) || activeCoaches[0];
  const selectedRequest = state.requests.find((r) => r.id === selectedRequestId);

  const openCoachProfile = (coach: CoachProfile) => {
    setSelectedCoachId(coach.id);
    setReqDraft((d) => ({
      ...d,
      discipline: coach.disciplines[0] || "Padel",
      mode: coach.mode === "Online Only" ? "Online" : "Offline",
      area: coach.preferredAreas[0] || "Jumeirah Lake Towers",
      venueName: coach.preferredVenues[0] || "",
    }));
    setNotice("");
    setError("");
    setScreen("coach-profile");
  };

  const startSessionCheckout = (s: CoachSession) => {
    if (isGuest) {
      onRequireSetup();
      return;
    }
    if (s.participants.length >= s.capacity || s.status === "Full") {
      setError("Session Full");
      return;
    }
    setCheckoutTarget({
      kind: "session",
      id: s.id,
      title: s.title,
      coachId: s.coachId,
      coachName: s.coachName,
      date: s.date,
      time: s.time,
      durationMins: s.durationMins,
      mode: s.mode,
      location: s.mode === "Online" ? "Online Session" : `${s.venueName}, ${s.area}`,
      price: s.price,
    });
    setPaymentState("ready");
    setScreen("checkout");
  };

  const completeSimulatedPayment = () => {
    if (!checkoutTarget) return;
    const calc = calcCoachCheckout(
      checkoutTarget.price,
      isCloseBuddy,
      state.closeBuddyDiscountEnabled,
      state.closeBuddyDiscountPct
    );
    const ref = `CO-TXN-${Math.floor(1000 + Math.random() * 9000)}`;
    const txn: CoachTransaction = {
      id: `ct-${Date.now()}`,
      ref,
      title: checkoutTarget.title,
      coachId: checkoutTarget.coachId,
      coachName: checkoutTarget.coachName,
      memberName: firstMemberName,
      originalAmount: calc.original,
      discountAmount: calc.discount,
      finalAmount: calc.finalAmount,
      status: "Paid",
      paymentMethod,
      createdAt: new Date().toISOString(),
    };

    setState((old) => ({
      ...old,
      transactions: [txn, ...old.transactions],
      sessions:
        checkoutTarget.kind === "session"
          ? old.sessions.map((s) => {
              if (s.id !== checkoutTarget.id) return s;
              const updatedParticipants = [...new Set([...s.participants, firstMemberName.split(" ")[0]])];
              return {
                ...s,
                participants: updatedParticipants,
                status: updatedParticipants.length >= s.capacity ? "Full" : s.status,
                paymentStatus: "Paid",
              };
            })
          : old.sessions,
      requests:
        checkoutTarget.kind === "request"
          ? old.requests.map((r) =>
              r.id === checkoutTarget.id
                ? { ...r, status: "Confirmed", paymentStatus: "Paid", transactionRef: ref }
                : r
            )
          : old.requests,
    }));

    setConfirmedTxn(txn);
    setScreen("confirmed");
    onNotify(`Confirmed: ${checkoutTarget.title} (${ref})`, "coach");
  };

  // =========================================================================
  // CO-26: CHECKOUT & CONFIRMATION
  // =========================================================================
  if (screen === "checkout" && checkoutTarget) {
    const calc = calcCoachCheckout(
      checkoutTarget.price,
      isCloseBuddy,
      state.closeBuddyDiscountEnabled,
      state.closeBuddyDiscountPct
    );
    return (
      <div className="co-shell">
        <header className="co-sticky-header">
          <button type="button" className="co-back-btn" onClick={() => setScreen(checkoutTarget.kind === "session" ? "session-detail" : "review-proposal")}>‹</button>
          <strong>Checkout</strong>
          <span className="co-step-count">CO-26</span>
        </header>
        <section className="co-card">
          <span className="co-eyebrow">BOOKING SUMMARY</span>
          <h2>{checkoutTarget.title}</h2>
          <p className="co-muted">Coach: {checkoutTarget.coachName} · {checkoutTarget.date} at {checkoutTarget.time}</p>
          <div className="co-kv-list" style={{ marginTop: 10 }}>
            <div><span>Session Price</span><strong>AED {calc.original.toFixed(2)}</strong></div>
            {calc.discount > 0 && (
              <div>
                <span>Close Buddy Discount ({state.closeBuddyDiscountPct}%)</span>
                <strong className="co-green-text">−AED {calc.discount.toFixed(2)}</strong>
              </div>
            )}
            <div><span>Final Payable Amount</span><strong>AED {calc.finalAmount.toFixed(2)}</strong></div>
          </div>
        </section>

        <section className="co-card">
          <span className="co-label">Payment Method</span>
          <div className="co-chip-row">
            {(["Card", "Apple Pay", "Google Pay"] as const).map((m) => (
              <button key={m} type="button" className={paymentMethod === m ? "active" : ""} onClick={() => setPaymentMethod(m)}>
                {m}
              </button>
            ))}
          </div>
          {paymentState === "failed" && <p className="co-error">Payment failed in simulation. Try again.</p>}
          {paymentState === "pending" && <p className="co-notice-banner">Payment pending confirmation...</p>}
          <div className="co-sim-row">
            <small>Prototype Payment Simulation:</small>
            <button type="button" onClick={completeSimulatedPayment}>Simulate Successful Payment</button>
            <button type="button" onClick={() => setPaymentState("failed")}>Simulate Failed</button>
            <button type="button" onClick={() => setPaymentState("pending")}>Simulate Pending</button>
          </div>
        </section>
      </div>
    );
  }

  if (screen === "confirmed" && confirmedTxn && checkoutTarget) {
    return (
      <div className="co-shell">
        <header className="co-sticky-header">
          <button type="button" className="co-back-btn" onClick={() => setScreen("hub")}>‹</button>
          <strong>Confirmed</strong>
          <span className="co-step-count">CO-26</span>
        </header>
        <div className="co-success-panel">
          <span className="co-success-icon"><CheckIcon /></span>
          <p className="co-eyebrow">BOOKING COMPLETE</p>
          <h1>Coaching Session Confirmed</h1>
          <div className="co-kv-card">
            <div><span>Coach</span><strong>{confirmedTxn.coachName}</strong></div>
            <div><span>Activity</span><strong>{checkoutTarget.title}</strong></div>
            <div><span>Date &amp; Time</span><strong>{checkoutTarget.date} at {checkoutTarget.time}</strong></div>
            <div><span>Duration &amp; Mode</span><strong>{checkoutTarget.durationMins} mins · {checkoutTarget.mode}</strong></div>
            {checkoutTarget.mode === "Offline" && <div><span>Venue</span><strong>{checkoutTarget.location}</strong></div>}
            <div><span>Amount Paid</span><strong>AED {confirmedTxn.finalAmount.toFixed(2)}</strong></div>
            <div><span>Transaction Ref</span><strong>{confirmedTxn.ref}</strong></div>
          </div>
          <div className="co-action-stack">
            <button type="button" className="co-primary-btn" onClick={() => setScreen("upcoming-detail")}>
              View Upcoming Session
            </button>
            <button type="button" className="co-outline-btn" onClick={onBack}>
              Back to Plans / Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // CO-27: UPCOMING SESSION DETAILS (Online Link / Offline Venue)
  // =========================================================================
  if (screen === "upcoming-detail") {
    const s = selectedSession || (checkoutTarget?.kind === "session" ? state.sessions.find((x) => x.id === checkoutTarget.id) : undefined);
    const req = selectedRequest || (checkoutTarget?.kind === "request" ? state.requests.find((x) => x.id === checkoutTarget.id) : undefined);
    const title = s ? s.title : req ? `${req.discipline} Coaching` : "Confirmed Session";
    const coachName = s ? s.coachName : req?.coachName || "";
    const date = s ? s.date : req?.finalDate || req?.date || "";
    const time = s ? s.time : req?.finalTime || req?.time || "";
    const duration = s ? s.durationMins : req?.finalDurationMins || req?.durationMins || 60;
    const mode = s ? s.mode : req?.finalMode || req?.mode || "Offline";
    const link = s ? s.meetingLink : req?.meetingLink;
    const venue = s ? s.venueName : req?.finalVenueName || req?.venueName || "";
    const address = s ? s.address : req?.finalArea || req?.area || "";

    return (
      <div className="co-shell">
        <header className="co-sticky-header">
          <button type="button" className="co-back-btn" onClick={() => setScreen("hub")}>‹</button>
          <strong>Session Details</strong>
          <span className="co-step-count">CO-27</span>
        </header>
        <section className="co-card">
          <span className="co-eyebrow">UPCOMING COACHING SESSION</span>
          <h1>{title}</h1>
          <p className="co-muted">Coach: {coachName}</p>
          <div className="co-kv-list">
            <div><span>Date &amp; Time</span><strong>{date} at {time}</strong></div>
            <div><span>Duration</span><strong>{duration} mins</strong></div>
            <div><span>Mode</span><strong>{mode}</strong></div>
            {mode === "Offline" && (
              <>
                <div><span>Training Venue</span><strong>{venue}</strong></div>
                <div><span>Address</span><strong>{address}</strong></div>
              </>
            )}
          </div>
          {s?.instructions && <p style={{ marginTop: 10 }}><strong>Instructions:</strong> {s.instructions}</p>}
          {s?.equipment && <p className="co-muted"><strong>Equipment:</strong> {s.equipment}</p>}
        </section>

        {mode === "Online" && (
          <section className="co-card">
            <h2>Online Meeting Link</h2>
            {link ? (
              <>
                <p className="co-muted">{link}</p>
                <button
                  type="button"
                  className="co-primary-btn"
                  onClick={() => setNotice(`Simulated opening online meeting: ${link}`)}
                >
                  Join Online Session
                </button>
              </>
            ) : (
              <p className="co-muted">The coach will provide the meeting link before the session starts.</p>
            )}
          </section>
        )}
        {notice && <p className="co-notice-banner" role="status">{notice}</p>}
      </div>
    );
  }

  // =========================================================================
  // CO-20: PUBLISHED SESSION DETAILS
  // =========================================================================
  if (screen === "session-detail" && selectedSession) {
    const spotsLeft = Math.max(0, selectedSession.capacity - selectedSession.participants.length);
    const alreadyJoined = selectedSession.participants.includes(firstMemberName.split(" ")[0]);
    const coachObj = activeCoaches.find((c) => c.id === selectedSession.coachId);
    return (
      <div className="co-shell">
        <header className="co-sticky-header">
          <button type="button" className="co-back-btn" onClick={() => setScreen("hub")}>‹</button>
          <strong>Session Details</strong>
          <span className="co-step-count">CO-20</span>
        </header>
        <section className="co-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span className="co-eyebrow">{selectedSession.discipline} · {selectedSession.mode} · {selectedSession.format}</span>
            <button
              type="button"
              className="co-icon-share-btn"
              aria-label="Share session"
              title="Share with Circle, Yaars or external"
              onClick={() => {
                if (onShareSession) {
                  onShareSession(selectedSession);
                } else {
                  setNotice(`Shared "${selectedSession.title}" invite link.`);
                }
              }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            </button>
          </div>
          <h1>{selectedSession.title}</h1>
          <div className="co-mini-row" style={{ marginTop: 8 }}>
            <img src={selectedSession.coachPhoto} alt={selectedSession.coachName} />
            <div>
              <strong>{selectedSession.coachName}</strong>
              <small>Verified &amp; Certified Coach</small>
            </div>
            {coachObj && (
              <button type="button" className="co-text-link" onClick={() => openCoachProfile(coachObj)}>
                View Coach
              </button>
            )}
          </div>
          <p style={{ marginTop: 10 }}>{selectedSession.description}</p>
          <div className="co-kv-list" style={{ marginTop: 10 }}>
            <div><span>Date &amp; Time</span><strong>{selectedSession.date} at {selectedSession.time}</strong></div>
            <div><span>Duration</span><strong>{selectedSession.durationMins} mins</strong></div>
            <div><span>Location</span><strong>{selectedSession.mode === "Online" ? "Online" : `${selectedSession.venueName} · ${selectedSession.area}`}</strong></div>
            <div><span>Skill Level</span><strong>{selectedSession.skillLevel}</strong></div>
            <div><span>Remaining Places</span><strong>{spotsLeft} of {selectedSession.capacity} spots left</strong></div>
            <div><span>Price</span><strong>AED {selectedSession.price} per participant</strong></div>
          </div>
          {selectedSession.equipment && <p className="co-muted" style={{ marginTop: 8 }}>Preparation: {selectedSession.equipment}</p>}
        </section>

        {notice && <p className="co-notice-banner" role="status">{notice}</p>}
        {error && <p className="co-error" role="alert">{error}</p>}

        <div className="co-action-stack">
          <button
            type="button"
            className="co-outline-btn"
            onClick={() => {
              if (onFindCompany) {
                onFindCompany(selectedSession);
              } else {
                setNotice(`Creating a plan to find company for "${selectedSession.title}"...`);
              }
            }}
          >
            Find me Company
          </button>
        </div>

        {screenNode && createPortal(
          <div className="co-dock">
            {alreadyJoined ? (
              <button type="button" className="co-primary-btn" onClick={() => setScreen("upcoming-detail")}>
                You&apos;re In · View Session Details
              </button>
            ) : (
              <button
                type="button"
                className="co-primary-btn"
                disabled={spotsLeft === 0 || selectedSession.status === "Full"}
                onClick={() => startSessionCheckout(selectedSession)}
              >
                {spotsLeft === 0 || selectedSession.status === "Full" ? "Session Full" : `Join Session · AED ${selectedSession.price}`}
              </button>
            )}
          </div>,
          screenNode
        )}
      </div>
    );
  }

  // =========================================================================
  // CO-16: COACH PROFILE DETAILS
  // =========================================================================
  if (screen === "coach-profile" && selectedCoach) {
    const coachPubSessions = publishedSessions.filter((s) => s.coachId === selectedCoach.id);
    return (
      <div className="co-shell">
        <header className="co-sticky-header">
          <button type="button" className="co-back-btn" onClick={() => setScreen("hub")}>‹</button>
          <strong>Coach Profile</strong>
          <span className="co-step-count">CO-16</span>
        </header>
        <div className="co-profile-hero">
          <img src={selectedCoach.photo} alt={selectedCoach.name} />
          <div>
            <h1>{selectedCoach.name}</h1>
            <p className="co-muted">{selectedCoach.disciplines.join(" · ")}</p>
            <div className="co-badge-row">
              {selectedCoach.verified && <span className="co-status-chip active">Identity Verified</span>}
              {selectedCoach.certified && <span className="co-status-chip active">Certified</span>}
            </div>
          </div>
        </div>

        <section className="co-card">
          <h2>About the Coach</h2>
          <p>{selectedCoach.bio}</p>
          <div className="co-kv-list">
            <div><span>Experience</span><strong>{selectedCoach.experienceYears} years</strong></div>
            <div><span>Languages</span><strong>{selectedCoach.languages.join(", ")}</strong></div>
          </div>
        </section>

        <section className="co-card">
          <h2>Coaching Information</h2>
          <div className="co-kv-list">
            <div><span>Categories</span><strong>{selectedCoach.categories.join(", ")}</strong></div>
            <div><span>Skill Levels</span><strong>{selectedCoach.skillLevels.join(", ")}</strong></div>
            <div><span>Mode</span><strong>{selectedCoach.mode}</strong></div>
            <div><span>Formats</span><strong>{selectedCoach.sessionFormatPref}</strong></div>
          </div>
        </section>

        <section className="co-card">
          <h2>Indicative Pricing</h2>
          {selectedCoach.pricing.map((p) => (
            <div key={p.id} className="co-kv-row">
              <span>{p.discipline} ({p.mode} · {p.format})</span>
              <strong>AED {p.price} {p.unit} · {p.durationMins}m</strong>
            </div>
          ))}
        </section>

        {formatCoachOffer(selectedCoach.memberOffer, selectedCoach.additionalOffer) && (
          <section className="co-card">
            <h2>Additional Offers</h2>
            <p style={{ margin: 0, color: "#a51a4d", fontWeight: 700 }}>
              {formatCoachOffer(selectedCoach.memberOffer, selectedCoach.additionalOffer)}
            </p>
          </section>
        )}

        {selectedCoach.mode !== "Online Only" && (
          <section className="co-card">
            <h2>Preferred Locations</h2>
            <p className="co-muted">{selectedCoach.preferredAreas.join(", ")}</p>
            {selectedCoach.preferredVenues.length > 0 && <small>{selectedCoach.preferredVenues.join(" · ")}</small>}
          </section>
        )}

        <section className="co-card">
          <h2>General Availability</h2>
          {selectedCoach.availability.filter((d) => d.active).map((d) => (
            <div key={d.day} className="co-kv-row">
              <span>{d.day}</span>
              <strong>{d.ranges.map((r) => `${r.from}–${r.till}`).join(", ")}</strong>
            </div>
          ))}
          <small className="co-muted">General working preferences only, not confirmed booking slots.</small>
        </section>

        {coachPubSessions.length > 0 && (
          <section className="co-section">
            <h2>Published Sessions</h2>
            {coachPubSessions.map((s) => (
              <div key={s.id} className="co-card">
                <div className="co-card-top">
                  <strong>{s.title}</strong>
                  <span>AED {s.price}</span>
                </div>
                <p className="co-muted">{s.date} at {s.time} · {s.mode}</p>
                <button type="button" className="co-soft-btn" onClick={() => { setSelectedSessionId(s.id); setScreen("session-detail"); }}>
                  View Session
                </button>
              </div>
            ))}
          </section>
        )}

        {screenNode && createPortal(
          <div className="co-dock">
            <button
              type="button"
              className="co-primary-btn"
              onClick={() => {
                if (isGuest) { onRequireSetup(); return; }
                setScreen("request-session");
              }}
            >
              Request a Session
            </button>
          </div>,
          screenNode
        )}
      </div>
    );
  }

  // =========================================================================
  // CO-21: REQUEST A SESSION
  // =========================================================================
  if (screen === "request-session" && selectedCoach) {
    return (
      <div className="co-shell">
        <header className="co-sticky-header">
          <button type="button" className="co-back-btn" onClick={() => setScreen("coach-profile")}>‹</button>
          <strong>Request a Session</strong>
          <span className="co-step-count">CO-21</span>
        </header>
        <div className="co-mini-row" style={{ marginBottom: 12 }}>
          <img src={selectedCoach.photo} alt={selectedCoach.name} />
          <div>
            <strong>{selectedCoach.name}</strong>
            <small>Indicative rate from AED {selectedCoach.indicativePrice}</small>
            {formatCoachOffer(selectedCoach.memberOffer, selectedCoach.additionalOffer) && <small style={{ color: "#a51a4d", fontWeight: 700, display: "block" }}>{formatCoachOffer(selectedCoach.memberOffer, selectedCoach.additionalOffer)}</small>}
          </div>
        </div>
        <div className="co-form">
          <label className="co-field">
            Discipline
            <select value={reqDraft.discipline} onChange={(e) => setReqDraft((d) => ({ ...d, discipline: e.target.value }))}>
              {selectedCoach.disciplines.map((disc) => <option key={disc} value={disc}>{disc}</option>)}
            </select>
          </label>
          <div className="co-pair">
            <label className="co-field">Preferred Date<KeyboardInput type="date" value={reqDraft.date} onChange={(e) => setReqDraft((d) => ({ ...d, date: e.target.value }))} /></label>
            <label className="co-field">Preferred Time<KeyboardInput type="time" value={reqDraft.time} onChange={(e) => setReqDraft((d) => ({ ...d, time: e.target.value }))} /></label>
          </div>
          <label className="co-field">
            Mode
            <select value={reqDraft.mode} onChange={(e) => setReqDraft((d) => ({ ...d, mode: e.target.value as SessionMode }))}>
              {selectedCoach.mode !== "Online Only" && <option value="Offline">Offline</option>}
              {selectedCoach.mode !== "Offline Only" && <option value="Online">Online</option>}
            </select>
          </label>
          <div className="co-pair">
            <label className="co-field">Duration (mins)<KeyboardInput type="number" value={String(reqDraft.durationMins)} onChange={(e) => setReqDraft((d) => ({ ...d, durationMins: Number(e.target.value) || 60 }))} /></label>
            <label className="co-field">
              Skill Level
              <select value={reqDraft.skillLevel} onChange={(e) => setReqDraft((d) => ({ ...d, skillLevel: e.target.value as SkillLevel }))}>
                {selectedCoach.skillLevels.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
              </select>
            </label>
          </div>
          {reqDraft.mode === "Offline" && (
            <>
              <label className="co-field">
                Preferred Area
                <select value={reqDraft.area} onChange={(e) => setReqDraft((d) => ({ ...d, area: e.target.value }))}>
                  {(selectedCoach.preferredAreas.length ? selectedCoach.preferredAreas : COACH_AREAS).map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </label>
              <label className="co-field">
                Preferred Venue (optional)
                <KeyboardInput value={reqDraft.venueName} onChange={(e) => setReqDraft((d) => ({ ...d, venueName: e.target.value }))} placeholder="e.g. Lakeside Padel Club" />
              </label>
            </>
          )}
          <label className="co-field">Additional Requirements<KeyboardTextarea rows={2} value={reqDraft.requirements} onChange={(e) => setReqDraft((d) => ({ ...d, requirements: e.target.value }))} placeholder="Goals or notes for the coach" /></label>
        </div>
        <p className="co-notice-banner" style={{ marginTop: 10 }}>
          Indicative price: AED {selectedCoach.indicativePrice}. The coach will review your request and confirm the final session details and price.
        </p>
        <button
          type="button"
          className="co-primary-btn"
          style={{ marginTop: 10 }}
          onClick={() => {
            keyboard.hide();
            const newReq: CoachSessionRequest = {
              id: `cr-${Date.now()}`,
              memberName: firstMemberName,
              memberTier: isCloseBuddy ? "Close Buddy" : "Buddy",
              coachId: selectedCoach.id,
              coachName: selectedCoach.name,
              coachPhoto: selectedCoach.photo,
              discipline: reqDraft.discipline,
              date: reqDraft.date,
              time: reqDraft.time,
              durationMins: reqDraft.durationMins,
              mode: reqDraft.mode,
              format: reqDraft.format,
              participantsCount: reqDraft.format === "Group" ? reqDraft.participantsCount : 1,
              skillLevel: reqDraft.skillLevel,
              area: reqDraft.area,
              venueName: reqDraft.venueName,
              requirements: reqDraft.requirements,
              indicativePrice: selectedCoach.indicativePrice,
              status: "Awaiting Coach Response",
              paymentStatus: "Not Started",
              createdAt: new Date().toISOString(),
            };
            setState((o) => ({ ...o, requests: [newReq, ...o.requests] }));
            setSelectedRequestId(newReq.id);
            setScreen("request-status");
            onNotify(`New ${newReq.discipline} session request from ${firstMemberName}`, "coach");
          }}
        >
          Send Session Request
        </button>
      </div>
    );
  }

  // =========================================================================
  // CO-22: REQUEST STATUS
  // =========================================================================
  if (screen === "request-status" && selectedRequest) {
    return (
      <div className="co-shell">
        <header className="co-sticky-header">
          <button type="button" className="co-back-btn" onClick={onBack}>‹</button>
          <strong>Request Status</strong>
          <span className="co-step-count">CO-22</span>
        </header>
        <div className="co-intro">
          <p className="co-eyebrow">{selectedRequest.status.toUpperCase()}</p>
          <h1>Session Request Sent</h1>
          <p>Waiting for {selectedRequest.coachName} to respond.</p>
        </div>
        <div className="co-kv-card">
          <div><span>Coach</span><strong>{selectedRequest.coachName}</strong></div>
          <div><span>Discipline</span><strong>{selectedRequest.discipline} ({selectedRequest.format})</strong></div>
          <div><span>Preferred Date &amp; Time</span><strong>{selectedRequest.date} at {selectedRequest.time}</strong></div>
          <div><span>Mode</span><strong>{selectedRequest.mode}</strong></div>
          <div><span>Status</span><strong>{selectedRequest.status}</strong></div>
        </div>
        <div className="co-action-stack">
          {(selectedRequest.status === "Coach Accepted" || selectedRequest.status === "Alternative Proposed") && (
            <button type="button" className="co-primary-btn" onClick={() => setScreen("review-proposal")}>
              Review Coach Response
            </button>
          )}
          <button type="button" className="co-outline-btn" onClick={onBack}>Back to Plans</button>
          {selectedRequest.status === "Awaiting Coach Response" && (
            <button
              type="button"
              className="co-danger-outline-btn"
              onClick={() => {
                setState((o) => ({
                  ...o,
                  requests: o.requests.map((r) => (r.id === selectedRequest.id ? { ...r, status: "Withdrawn" } : r)),
                }));
                onBack();
              }}
            >
              Withdraw Request
            </button>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // CO-25: MEMBER REVIEWS COACH RESPONSE / COUNTERPROPOSAL
  // =========================================================================
  if (screen === "review-proposal" && selectedRequest) {
    const isAlt = selectedRequest.status === "Alternative Proposed" && selectedRequest.proposal;
    const fDate = isAlt ? selectedRequest.proposal!.date : selectedRequest.finalDate || selectedRequest.date;
    const fTime = isAlt ? selectedRequest.proposal!.time : selectedRequest.finalTime || selectedRequest.time;
    const fDur = isAlt ? selectedRequest.proposal!.durationMins : selectedRequest.finalDurationMins || selectedRequest.durationMins;
    const fMode = isAlt ? selectedRequest.proposal!.mode : selectedRequest.finalMode || selectedRequest.mode;
    const fLoc = isAlt
      ? (fMode === "Online" ? "Online" : `${selectedRequest.proposal!.venueName || selectedRequest.proposal!.area}`)
      : (fMode === "Online" ? "Online" : `${selectedRequest.finalVenueName || selectedRequest.venueName || selectedRequest.area}`);
    const fPrice = isAlt ? selectedRequest.proposal!.price : selectedRequest.finalPrice || selectedRequest.indicativePrice;

    return (
      <div className="co-shell">
        <header className="co-sticky-header">
          <button type="button" className="co-back-btn" onClick={onBack}>‹</button>
          <strong>Coach Response</strong>
          <span className="co-step-count">CO-25</span>
        </header>
        <div className="co-intro">
          <p className="co-eyebrow">{isAlt ? "ALTERNATIVE PROPOSED" : "REQUEST ACCEPTED"}</p>
          <h1>Your Coach Has Responded</h1>
          <p>Review the final details below before proceeding to payment.</p>
        </div>
        <div className="co-kv-card">
          <div><span>Coach</span><strong>{selectedRequest.coachName}</strong></div>
          <div><span>Discipline</span><strong>{selectedRequest.discipline}</strong></div>
          <div>
            <span>Final Date &amp; Time</span>
            <strong>{fDate} at {fTime} {isAlt && (fDate !== selectedRequest.date || fTime !== selectedRequest.time) ? "(Updated)" : ""}</strong>
          </div>
          <div><span>Duration</span><strong>{fDur} mins</strong></div>
          <div><span>Mode &amp; Location</span><strong>{fMode} · {fLoc}</strong></div>
          <div>
            <span>Final Price</span>
            <strong>AED {fPrice} {isAlt && fPrice !== selectedRequest.indicativePrice ? "(Updated)" : ""}</strong>
          </div>
        </div>
        <div className="co-action-stack">
          <button
            type="button"
            className="co-primary-btn"
            onClick={() => {
              setCheckoutTarget({
                kind: "request",
                id: selectedRequest.id,
                title: `${selectedRequest.discipline} with ${selectedRequest.coachName}`,
                coachId: selectedRequest.coachId,
                coachName: selectedRequest.coachName,
                date: fDate,
                time: fTime,
                durationMins: fDur,
                mode: fMode,
                location: fLoc,
                price: fPrice,
              });
              setPaymentState("ready");
              setScreen("checkout");
            }}
          >
            Accept &amp; Proceed to Payment
          </button>
          <button
            type="button"
            className="co-danger-outline-btn"
            onClick={() => {
              setState((o) => ({
                ...o,
                requests: o.requests.map((r) => (r.id === selectedRequest.id ? { ...r, status: "Cancelled" } : r)),
              }));
              setScreen("hub");
            }}
          >
            Decline
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // CO-15 & CO-19: COACHES & TRAINING HUB (Sessions | Find a Coach)
  // =========================================================================
  return (
    <div className="co-shell">
      <header className="co-sticky-header">
        <button type="button" className="co-back-btn" onClick={onBack} aria-label="Back">‹</button>
        <strong>Coaches &amp; Training</strong>
        <button type="button" className="co-text-link" onClick={() => setFiltersOpen((v) => !v)}>
          {filtersOpen ? "Hide" : "Filter"}
        </button>
      </header>

      <div className="co-tab-row" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "sessions"} className={tab === "sessions" ? "active" : ""} onClick={() => setTab("sessions")}>
          Sessions
        </button>
        <button type="button" role="tab" aria-selected={tab === "coaches"} className={tab === "coaches" ? "active" : ""} onClick={() => setTab("coaches")}>
          Find a Coach
        </button>
      </div>

      <div className="co-interest-bar">
        <div className="co-chip-row" style={{ marginBottom: 0 }}>
          <button type="button" className={interestMode === "interests" ? "active" : ""} onClick={() => setInterestMode("interests")}>
            My Interests
          </button>
          <button type="button" className={interestMode === "all" ? "active" : ""} onClick={() => setInterestMode("all")}>
            All Activities
          </button>
        </div>
        {isCloseBuddy && state.closeBuddyDiscountEnabled && (
          <span className="co-status-chip active">Close Buddy · {state.closeBuddyDiscountPct}% Off</span>
        )}
      </div>

      {filtersOpen && (
        <section className="co-card" style={{ marginBottom: 12 }}>
          <div className="co-pair">
            <label className="co-field">
              Category
              <select value={filterCat} onChange={(e) => setFilterCat(e.target.value as "" | CoachCategory)}>
                <option value="">All Categories</option>
                {COACH_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </label>
            <label className="co-field">
              Mode
              <select value={filterMode} onChange={(e) => setFilterMode(e.target.value as "" | SessionMode)}>
                <option value="">All Modes</option>
                <option value="Offline">Offline</option>
                <option value="Online">Online</option>
              </select>
            </label>
          </div>
          <label className="co-field">
            Area
            <KeyboardInput value={filterArea} onChange={(e) => setFilterArea(e.target.value)} placeholder="e.g. JLT, Marina" />
          </label>
        </section>
      )}

      {tab === "sessions" ? (
        filteredSessions.length ? (
          filteredSessions.map((s) => {
            const spotsLeft = Math.max(0, s.capacity - s.participants.length);
            return (
              <div key={s.id} className="co-card">
                <div className="co-card-top">
                  <span className="co-eyebrow">{s.discipline} · {s.mode}</span>
                  <strong>AED {s.price}</strong>
                </div>
                <h2>{s.title}</h2>
                <div className="co-mini-row" style={{ margin: "6px 0" }}>
                  <img src={s.coachPhoto} alt={s.coachName} />
                  <div>
                    <strong>{s.coachName}</strong>
                    <small>{s.date} at {s.time} · {s.durationMins}m</small>
                  </div>
                </div>
                <p className="co-muted">
                  {s.mode === "Online" ? "Online Session" : `${s.venueName}, ${s.area}`} · {spotsLeft} spots left
                </p>
                <button
                  type="button"
                  className="co-primary-btn"
                  style={{ marginTop: 8 }}
                  onClick={() => { setSelectedSessionId(s.id); setScreen("session-detail"); }}
                >
                  View Session
                </button>
              </div>
            );
          })
        ) : (
          <p className="co-empty">No sessions match your current interests. Switch to All Activities to explore more.</p>
        )
      ) : filteredCoaches.length ? (
        filteredCoaches.map((c) => (
          <div key={c.id} className="co-card">
            <div className="co-coach-list-row">
              <img src={c.photo} alt={c.name} />
              <div>
                <div className="co-card-top">
                  <strong>{c.name}</strong>
                  <span>From AED {c.indicativePrice}</span>
                </div>
                <small className="co-muted">{c.disciplines.join(" · ")} · {c.experienceYears} yrs</small>
                <div className="co-badge-row" style={{ margin: "4px 0" }}>
                  {c.verified && <span className="co-status-chip active">Verified</span>}
                  {c.certified && <span className="co-status-chip active">Certified</span>}
                  {formatCoachOffer(c.memberOffer, c.additionalOffer) && <span className="co-status-chip offer">{formatCoachOffer(c.memberOffer, c.additionalOffer)}</span>}
                </div>
                <small className="co-muted">
                  {c.mode} {c.preferredAreas[0] ? `· ${c.preferredAreas[0]}` : ""}
                </small>
              </div>
            </div>
            <p style={{ margin: "8px 0" }}>{c.bio}</p>
            <button type="button" className="co-primary-btn" onClick={() => openCoachProfile(c)}>
              View Coach
            </button>
          </div>
        ))
      ) : (
        <p className="co-empty">No coaches match your current interests. Switch to All Activities to explore all coaches.</p>
      )}
    </div>
  );
}
