# Circle and Yaar module integration

Source: `reference/Meetvoy-V2-Circles/`, supplied by the product owner on 27 November 2026. The ZIP is a workflow brief and visual reference. The product owner's direct requests and approved Meetvoy theme take precedence.

## Implemented in the prototype

- Social now opens a living overview with an upcoming Circle plan, incoming Circle invitation, created and joined Circle directory, searchable Yaars, and a community handoff.
- A Circle can be created and edited on one page. Eligible Yaars can be selected and invited. Invitations stay pending until accepted; accepted member counts are separate. Buddy can create one Circle; Close Buddy can create more. Joining an existing Circle does not use the creation allowance.
- Circle feed includes a direct Plan card, open polls, accepted member profiles, spontaneous interest, standing plan proposals, contextual management, and a right-side group-chat control with unread count. The fixed primary action opens the existing one-page Create Plan form.
- Circle chat has linked Plan and Poll messages, a composer, and contextual actions to poll, create a Plan, or share an eligible existing Plan. It is separate from the existing Plan coordination chat and from the Home screen.
- Preference polls support multiple or single answers, editing a vote before close, results, no-vote states, a stored tie choice, and a one-time handoff to Create Plan. Attendance polls disclose the activity, date, time, venue, cost, and capacity. In this prototype every voter still confirms the final Plan separately.
- Circle Plans use the existing Plan form, details, joining, chat, check-in, feedback, and My Plans. Creating or sharing a Circle Plan adds one link to the Circle feed and chat. An invitation or poll response never silently becomes confirmed attendance. Hosts can ask another Circle member from Plan details; the member is pending until they accept.
- The existing private meet-again flow still produces a Yaar only when the choice is mutual. The Yaar Moment can invite that person to a Circle, with membership pending. Yaars have a searchable directory, profile context, optional review after a completed shared meet, a private note, and contextual removal and demo block actions. There is no direct message feature.
- Guest Social shows an illustrative gate without private members, messages, polls, or plans. Browser state and all people are fictional.
- The app's approved wordmark, palette, typography, and existing navigation are preserved. Narrow preview controls now collapse so they do not cover the phone.

## Evidence

- Baseline screenshots before implementation: `prototype/qa-circle-before-home.png`, `prototype/qa-circle-before-social.png`, `prototype/qa-circle-before-guest.png`.
- Runtime screenshots after implementation include `qa-circle-overview.png`, `qa-circle-feed.png`, `qa-circle-chat.png`, `qa-circle-poll-results.png`, `qa-circle-plan-created.png`, `qa-circle-guest.png`, and `qa-circle-pixel.png` in `prototype/`.
- `npm run build` passes TypeScript, Vite, and mobile runtime integrity.
- Playwright: `qa-circle-workflow.mjs`, `qa-circle-management.mjs`, `qa-circle-consent.mjs`, and `qa-circle-responsive.mjs` pass with no page errors. Responsive checks cover viewport widths 320, 375, 390, 393, 414, and 430, plus Pixel preview. Existing `qa-auth.mjs`, `qa-plan-journeys.mjs`, and `qa-dashboard-refinement.mjs` also pass after updating their assertions for the agreed Circle workflow.

## Product decisions and implementation gaps

1. **Circle size:** SP Notes mention 20; F-076 mentions 4-8. This demo uses eight total accepted or pending places and allows a quiet Circle to start before four accept. Confirm the real minimum, maximum, and how pending invites reserve space.
2. **Subscription policy:** Prior owner direction says Buddy creates one Circle and Close Buddy creates multiple. This demo counts created Circles only, so a Buddy can also join a Circle. Confirm whether joined-Circle count has a separate limit.
3. **Poll attendance:** Raw notes imply some voters default to attending; the revised brief distinguishes preference and explicit attendance. This demo requires final Plan confirmation for both. Confirm whether an unchanged, fully disclosed attendance poll can carry consent into the Plan, and how changed details or full capacity trigger reconfirmation.
4. **Creator departure and relationship removal:** Ownership transfer, dissolution, and whether removing a Yaar changes shared Circle membership are undefined. The demo blocks silent creator departure and preserves independent confirmed Plans and group memberships.
5. **Reviews and rewards:** Public review consent, moderation, withdrawal expiry, and Friend Points need a service and final rules. The demo keeps a public request pending, permits withdrawal, and does not award fictional points.
6. **Real services:** Member acceptance, chat delivery, read receipts, notifications, search permissions, moderation, block enforcement, private-note encryption, KYC, safety escalation, recurring reminders, and offline conflict handling are local simulations. They require server-backed implementation before real use. The current Circle report explicitly says it is a local demo report.
7. **Adjacent modules:** Communities and Events have only the existing prototype handoff. Cross-entity community search and community or event membership history need those modules; this Circle work does not invent them.
8. **Mobile preview shell:** At narrow browser widths the entire phone preview scales to fit. The Circle content itself has no measured horizontal overflow, but a production mobile build should use the actual device viewport rather than the desktop phone shell.

