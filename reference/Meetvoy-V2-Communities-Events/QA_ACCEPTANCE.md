# Antigravity acceptance and regression test matrix

**Not executed here:** runtime checks must be run in the actual existing workspace. Record evidence, result, and any unresolved failure; do not tick a row based on screenshots alone.

| ID | Scenario | Acceptance criterion |
|---|---|---|
| R01 | Baseline prior to changes | Existing build/lint/tests and screenshot baseline recorded; working changes preserved |
| R02 | Onboarding/login/KYC | Same routes, fields, state and theme; no regression |
| R03 | Guest standard Home | Same baseline; browse eligible public content only; activation resumes intent without autojoin |
| R04 | Existing Plan creation/management | Still works as before, single common form reused, reschedule/leave/cancel/check-in unchanged |
| R05 | Circles, Yaars and circle polls | Existing flows/chat/poll-to-plan work unchanged; no new community channels or regressions |
| R06 | Existing Home/nav/live widget | No unrelated redesign; direct Events entry integrated minimally; no second widget or timeline |
| C01 | Social community section | Created and joined discoverable, search across types, empty state, existing sections preserved |
| C02 | Community list and filters | Correct created/joined statuses, no duplicated owner, search/filter/reset, permitted message/unread/next event |
| C03 | Discover community | Category/area/search, eligible public metadata only; no private member/chat leaks |
| C04 | Create community | All fields on one page, validate, persist once, one chat, no nested relationship |
| C05 | Open community join | Eligible verified user joins once; membership state updates immediately |
| C06 | Approval join | Pending request, withdraw; organizer approve/decline; no private access until active |
| C07 | Women-only/audience gate | Ineligible user cannot join via deep link, invite, search or approval |
| C08 | Community feed | Direct event/plan/avatar/identity taps; no Chat/About/Events/Members tabs; CTA actions permission-based |
| C09 | Floating chat | One group-only conversation, real unread count, scroll restoration, keyboard safe, no overlap |
| C10 | Chat text moderation | Screening/pending/blocked/error/retry, report, role-only pin/remove |
| C11 | Create plan from feed or chat | Direct existing one-page form with community prefilled; no matching-first wizard |
| C12 | Publish and join community plan | Canonical record in feed/chat/My Plans; normal eligibility/capacity/join; no duplicates |
| C13 | Create event from chat/feed | Same common form, community prefilled, all free; event appears in Events and community |
| C14 | Share activity | Reference only, permission check both sender and recipient, canceled/full status refreshed |
| C15 | Community invitations | Eligible internal recipients, no existing member duplicates, accept/decline, approval not bypassed |
| C16 | Community organizer | Requests, member search, edit, manage moderators, permissions enforced server/service |
| C17 | Ordinary member | No organizer-only controls or deep link access; invite/leave/mute/report as allowed |
| C18 | Leave community | Confirm impact; revoke private access; preserve Yaars/unrelated records; dependent commitments revalidated |
| C19 | Owner leaves | No orphaned community; current ownership policy or documented safe block |
| C20 | Remove member | Revoke access, audit, notify and handle dependent activities; blocked member cannot rejoin incorrectly |
| E01 | Direct Events access | Discoverable without navigating through a community; actual nav remains intact |
| E02 | Your Events listing | All authored community/standalone, joined, pending and past; confirmed vs pending distinct; search |
| E03 | Discover Events | Free events only, category/date/area/distance search, visibility filters, no paid inputs |
| E04 | Standalone create | One form, no required community, title/category/time/venue/capacity/join policy valid |
| E05 | Community create | Same form/service, community association verified and prefilled |
| E06 | Free-only invariant | No paid event toggle, tickets, fees, checkout, discounts, financial actions or refund branches in new module |
| E07 | Direct join | Atomic eligibility/capacity, confirmed attendance immediately visible, no extra steps |
| E08 | Approval-required join | Request pending, host approves/declines, withdraw, no company access pending; capacity rechecked |
| E09 | Capacity race and duplicate requests | Concurrent join/approve never exceeds cap; idempotent retry, clear stale-state handling |
| E10 | Full/cancelled event | No join, clear state, discover alternatives; no fabricated waitlist |
| E11 | Find Me Company | Only confirmed attendee; opens existing single-page Plan, event replaces category/subcategory, official schedule inherited |
| E12 | Event-linked plan creation | Direct creation, confirmed attendees of same event eligible, no duplicated event participation |
| E13 | Already has active arrangement | Open canonical existing plan, no duplicate company arrangement |
| E14 | Company confirmed/no match | Real acceptance/group status only; no-match preserves event registration; no refunds |
| E15 | Go alone | Remains registered; optional company; no forced group |
| E16 | Event invitations | No forced join, no approval bypass, no capacity consumption until confirmed |
| E17 | Organizer guest list | Capacity correct, pending approvals, attendance, message all, no private DM or finance |
| E18 | Edit event | Same form, preserve attendance/community, validate capacity, permissions |
| E19 | Reschedule event | Material change notifies, linked plans revalidated/reconfirmed, old data preserved until commit |
| E20 | Leave linked plan | Event remains joined; no unintended cancellation |
| E21 | Leave event | Release seat, adjust own linked participation and notifications, others unaffected unless group rules require |
| E22 | Cancel event | Organizer only, impact confirmation, all affected notified, dependent plans updated, unrelated plans intact |
| E23 | Attendance and live widget | Unified widget for event + linked plan, safety/late/check-in/over, no double credit, no timeline |
| E24 | Post-event feedback | Actual met people only, optional feedback and mutual Yaar flow reused, private choices protected |
| X01 | Screen sizes and long copy | 320/360/390/430 widths; 200% text where supported; no clipping/overlap; fixed bottom CTA accessible |
| X02 | Interaction | All visible controls work; correct route, focus, back, sheets, scroll, keyboard, empty/loading/error/retry |
| X03 | Accessibility | Contrast, touch targets, labelled icons, keyboard focus, reduced motion, semantics; no action based only on color |
| X04 | Safety and privacy | No private group data for guest/removed/blocked; report/block available; enforce permission on deep links/search |
| X05 | Data consistency | Restart/reload persists correctly, canonical records, no duplicate writes, notification dedupe |
| X06 | Design review | Compare current actual app style, independently improve reference layouts; explain deviations without scope changes |
| X07 | End-to-end regression | Run existing and new tests; record before/after screenshots and failures; no claim of production readiness if unverified |

## Representative end-to-end walkthroughs
A. Aisha discovers Weekend Explorers → joins → opens floating chat → creates a community plan directly → Maya opens real plan and joins → check-in → Yaar feedback.
B. Organizer creates community-linked free event from chat → eligible member requests → organizer approves → member sees confirmed state → Find Me Company → existing Create Plan with event field → group confirms → unified live widget → completion.
C. Standalone event created via Events → direct join → user chooses go alone → attendee check-in → event completion. No payment screens anywhere.
D. Event-linked plan created → member leaves company plan → attendance retained → organizer reschedules event → notified/revalidated → organizer cancels → dependent plan canceled, unrelated circle plans unchanged.
E. Community member invites another member → recipient requests admission when required → moderator approves → user leaves → private chat access revoked while individual Yaar remains.
F. Guest opens public event → contextual activation → completes existing onboarding → returns to same event → fresh capacity and consent check → join only when user confirms.
