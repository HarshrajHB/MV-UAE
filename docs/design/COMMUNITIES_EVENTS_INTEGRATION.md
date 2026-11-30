# Communities and Events integration

The supplied ZIP is a workflow specification and a set of design references. The product owner's latest instruction controls this implementation: keep the locked Meetvoy theme, use one free Create Event form with no event-type chooser, and make Communities and Events feel like the existing app.

## Gap map before implementation

| Needed flow | Existing entry or component | Additive work | Main risk and check |
|---|---|---|---|
| Community discovery and membership | Social overview in `CircleModule.tsx`; Guest gate and shared nav | Community directory, public preview, request/accept/leave | Private data leakage; test Guest, visitor, member and organizer |
| Community feed and conversation | Circle feed, group chat, floating icon pattern | Flat Community feed, one group chat, management | Duplicate chat channels; test one thread and unread count |
| Community plans | Single Create Plan, Plan details and My Plans | Community context and canonical Plan reference | Second plan engine; test one form and one Plan ID |
| Free Events | Home Events feature is currently a placeholder; no Event model | Direct Events entry, list, discovery, one form and detail | Paid controls or a new nav tab; test free-only UI and existing tabs |
| Event attendance | Existing Plan join/check-in is separate | Direct or approval-based Event participation | False attendance and capacity overflow; test pending versus confirmed |
| Find Me Company | Existing Create Plan form | Event context replaces activity/category selection | Unconfirmed event users entering Plan; test gate and no duplicate arrangement |
| Event changes and live state | Existing Home live Plan card and Plan lifecycle | Event schedule, cancellation, dependency updates and one live context | Competing widget or orphaned Plans; test linked and unrelated Plans |

## Provisional prototype rules to surface at handoff

- Events are free only. Standalone Events are discoverable; Community linked Events are visible to active members by default.
- Approval requests and invitations do not reserve seats. Only confirmed attendance counts toward capacity.
- Guests may see public metadata but must complete the existing activation path before joining, creating or opening private content.
- Member and organizer permissions are checked in the client for the local prototype. No real KYC, notification delivery, moderation service or concurrency-safe backend exists.
- Original workbook subscription rules for Community hosting conflict with the later notes. This prototype follows the existing Buddy/Close Buddy preview gate without inventing a new paywall.
- A person can keep Event attendance after leaving a company Plan. A Community departure or Event change must explain any impact on linked commitments.

## Implemented prototype behavior

- Communities open from Social and Home. Members can discover, search, filter, create, join or request access, review requests, invite connected Yaars, view members and profiles, leave, and use one floating group chat. Moderators and organizers have contextual management actions. Buddy membership is capped at three communities in this demo; Close Buddy has no community count cap.
- Community plans launch the existing Create Plan page with community context. The published Plan keeps one Plan ID, appears in the community feed and chat, and remains in My Plans. Members decide whether to join; invited people are not counted as attendees.
- Events open directly from Home with Your Events, discovery, detail, organizer actions, and a single free Create Event form. The same form works for standalone or community linked events. Direct joins and approval requests remain separate from Plan participation. Pending requests and invitations do not consume capacity.
- A confirmed attendee can choose "Find me company" or go alone. Company opens the existing Plan form with the event in place of category and subcategory; the official date and start time are inherited. Event edits flag linked Plans for review; cancellation cancels linked Plans; leaving an event releases that person's linked Plan participation. Home uses the existing live card area for an active Event when no live Plan is taking priority.
- Completed Events offer private safety, met-person and meet-again feedback. A seeded mutual response can enter the existing Yaar moment. The prototype keeps the answers in local state only.
- Guest preview shows public metadata and a contextual setup prompt. Private Community membership, chat, Event attendance and actions are hidden. The return destination is stored for the existing setup flow; the user still chooses whether to join after returning.

## Verification log

- `npm.cmd run build` passed, including the protected mobile runtime integrity check.
- `node qa-community-events.mjs` passed in Playwright. It exercised Community chat, direct Event join, Event linked Plan creation, Community and linked Event creation, edit propagation, cancellation propagation, standalone Event creation, approval privacy, Guest gating, post-Event Yaar feedback, live Event Home card, and layout overflow at 320/360/390/430 widths plus Pixel 10.
- `node qa-circle-consent.mjs` and `node qa-editorial-detail.mjs` passed without browser errors, checking existing Circle consent and Plan detail flows.
- Actual screen captures are under `prototype/qa-community-overview.png`, `prototype/qa-community-chat.png`, `prototype/qa-events-overview.png`, `prototype/qa-event-confirmed.png`, `prototype/qa-event-linked-plan-created.png`, `prototype/qa-community-event-created.png`, `prototype/qa-event-yaar.png`, and `prototype/qa-event-live-home.png`.

## Gaps requiring a product or backend decision

- This is a local prototype. Joining, capacity and approvals are checked in client state. A production service must enforce authorization and atomic capacity, and deliver notifications to other accounts.
- The source conflicts on community creation entitlement. This version lets an active Buddy or Close Buddy create a community, while limiting Buddy to three total memberships. Confirm the final subscription rule before launch.
- Women-only eligibility lacks a verified attribute in the current setup data. The demo blocks new joins to women-only Communities rather than guessing eligibility.
- Ownership transfer is undefined. The demo blocks a Community organizer from leaving their own Community. Removing a member releases their linked Event place, but production must also revalidate every dependent Plan and record an audit trail.
- The source references cover images, distance filtering, automated no-match timing, screened moderation queues and real safety handling. These need asset policy, location data, scheduling and operational services. The prototype does not claim those services exist.
- Event check-in is available early so the live flow can be demonstrated. Production needs an agreed arrival window and, if desired, venue verification. Mutual Yaar responses are seeded demo data, not real consent from another account.
