# MEETVOY V2 — LOGIN, REGISTRATION & MEMBER ONBOARDING

## 1. Build brief and scope
Build a polished, high-fidelity, genuinely interactive mobile frontend prototype for Meetvoy UAE, covering login, new member registration and onboarding only. Meetvoy helps adults find company for everyday activities, build friendships, create circles, discover communities and share experiences. The product must feel like a friendly social companion, not a form or administrative portal.

Brand promise: **Make friends easy. Never do Dubai alone.**

Stop at successful member activation, an appropriate restricted-access endpoint, or a returning-member completion endpoint. The Home reference screens establish visual continuity only: do not implement the full dashboard, plans, Trio Plus/matching engine, opportunities, circles, communities, events, chat, subscriptions, rewards or live meeting widget. No compulsory payment or subscription screen during onboarding.

## 2. Read references before implementation
Open and inspect all files under `references/` before building. Confirm which files can actually be read. Study the 32 individual screenshots at their native proportions and the five review boards, not just thumbnails. Do not substitute a generic design.

Source hierarchy by purpose:
1. `references/approved-screens/individual/` and `references/approved-screens/review-boards/`: approved visual authority (layout, typography, colours, copy, cards, spacing, fixed footers and mobile proportions). Preserve the approved composition.
2. This prompt: implementation scope and UX requirements.
3. `references/requirements/SP - Meetvoy Notes.docx`: baseline application flow, not a final field specification.
4. `references/requirements/meetvoy_Feature_Task_List.xlsx`: detailed fields, validations, functional rules and permissions.
5. `references/requirements/meetvoy_App_Prototype copy.pdf`: original brand identity, conversational personality, existing functionality and supporting requirements.
6. `references/brand-assets/`: raster crops from the approved welcome screen for visual reference; use an original master logo if one becomes available. Do not invent a replacement logo.

The original source documents cover the entire product. Extract only onboarding-relevant requirements. Where sources differ, record the discrepancy and keep the affected behaviour configurable; do not silently discard fields or invent final business decisions. The approved static images do not establish every error state, backend policy or legal claim.

## 3. Global UX and visual standards
- Conversational, interactive, emotionally engaging, safety-focused and easy for adults of different ages. The UI should talk, ask, suggest and respond in context; do not add a compulsory chatbot.
- Use the approved icon-led storytelling cards, interactive selections, feedback, progressive disclosure and short explanations. Avoid mechanical form headings, dense fields and generic stock photography. No activity photos on the Home reference; no emojis as functional icons.
- Reproduce the original Meetvoy UAE logo/wordmark and premium burgundy visual language. Indicative tokens: primary #400C22, berry #A51A4D, warm off-white #FAF7F3, soft pink #F2E4EA, warm beige #F0E9DF, white #FFFFFF, secondary text #795661, safety/success #397258. Match the screenshots where indicative tokens differ. Consistent modern sans-serif typography, line weights and hierarchy.
- Use a single professional SVG icon family (e.g. Lucide). Shopping bag, cutlery, dumbbell, clapperboard, compass, mountain, celebration, clipboard, group/network, ticket, shield, lock, bell, calendar/clock and map pin as appropriate.
- Reference viewport 390 × 844 CSS pixels (screens exported at 780 × 1688). Desktop preview must be centered and constrained to mobile proportions, never stretch to fill desktop width. On real mobile adapt naturally from 320–430 CSS px; respect height, safe areas and keyboard. No horizontal overflow. Consistent 8px-based spacing, readable type, adequate contrast, visible focus and touch targets at least 44px where practical.
- Fixed bottom primary CTA throughout relevant screens; content scrolls independently with enough bottom clearance. Footer must remain accessible with keyboard and safe area. Primary/secondary actions respond to current state. Avoid hidden controls or overlapping footers.
- Subtle transitions (ordinary 150–300ms), card selection, segmented progress, avatar connections, scan animation and verification success. Support reduced motion. No auto-rotating teasers, excessive confetti or animations blocking navigation. Yaar Moment is reserved for genuine social connections, not signup.
- Preserve selections, back navigation, optional skips and interrupted onboarding. Every displayed functional control works; no dead ends. Keep essential safety controls free and clearly worded. Consent, safety and legal copy must be unambiguous, not overly playful.

## 4. Routing and account states
New member: Welcome → country/city → mobile registration → OTP → four teaser cards → Ready to meet new people? → personalization invitation → profile and preferences → pledge/privacy → KYC → notifications → area eligibility → activation.
Returning member: Welcome → Login → phone OTP → restore account state → resume incomplete setup or reach completion endpoint. Do not reveal account existence before verification or require completed steps again.
Explore first: registered user may skip optional storytelling/personalization/KYC and access a restricted endpoint; preserve progress and provide resume/verification action. Participation requires the applicable KYC, age, safety and area checks. Unlaunched area may register interest without unnecessary KYC. Handle pending, failed, duplicate, expired, underage, restricted/suspended and waitlist states with appropriate next actions. Treat area activation and eligibility as configurable.

## 5. Screen-by-screen implementation
Use the exact filenames below to locate approved individual screenshots. The 32 screenshots include optional screens and endpoint states, not 32 mandatory steps. Retain visual layout and copy as approved; the descriptions below specify interaction and functional intent.

### Entry and authentication
**01-welcome.png — Welcome.** Original logo, city selector, “MAKE FRIENDS EASY”, “Never do Dubai alone.” Supporting copy: “Coffee, shopping, padel, the little things. Find people to share everyday life with.” Fixed Get started / I already have an account, 18+ note.

**02-country-city.png — Where do you call home?** Select country/city using cards; illustrative Dubai live and other locations coming soon per reference. Use configurable country/city catalogue; search if appropriate; Continue. Route unlaunched cities to interest/waitlist without promising launch dates.

**03-sign-up.png — Let's get started.** Phone input with country code, numeric keyboard and validation. “Just your mobile number. No password, no long form.” Privacy note (number not displayed to members), required age confirmation (18+) and terms/privacy agreement with readable links, Send verification code, sign-in link. No email/password/photo at initial signup. Disable submission until valid.

**04-login.png — Good to have you back.** Same phone authentication mechanism, “Your people are waiting. Sign in with your mobile number.” Country code, number validation, support, Send verification code, Get started link. Determine account state only after successful OTP.

**05-otp.png — A little security check.** Six digits, number and change number link, auto focus, paste, backspace, resend countdown, Verify & continue, safety message never share the code. Demo OTP `482719`. Simulate correct/incorrect/expired OTP, resend, retry limits, loading, network failure, account restrictions. Original PDF specifies 10-minute expiry and five incorrect attempts/30-minute pause; verify against workbook and flag conflicts. SMS simulated; WhatsApp vs email backup is unresolved in sources, keep configurable, do not treat either as approved.

### Storytelling and opt-in
**06-teaser-coffee.png — Coffee tastes better with company.** Maya and Priya met on Meetvoy two days ago and are catching up over coffee. Professional coffee icon, avatars, gentle connection animation.

**07-teaser-circle.png — From strangers to your people.** Priya has built a circle of 20 friends sharing her interests. Group icon and animated avatar composition.

**08-teaser-community.png — Find where you belong.** Maya found a community of people who enjoy exploring Dubai. Community/network composition.

**09-teaser-events.png — Good things are better together.** Weekend experiences and special occasions are better shared. Ticket and attendee composition.

Storytelling: horizontal swipe left/right, visible Next/Back, progress indicator, Skip, state preservation. No mandatory auto rotation. Illustrative examples, not verified testimonials. Last CTA “Let's see what's possible.” Use approved icon-led compositions, not generic stock photos.

**10-ready.png — Ready to meet new people?** Benefits: everyday moments, real connections, your comfort comes first. “Yes, let's get started” leads to personalization invitation; “Let me explore first” leads to restricted endpoint.

**11-intro.png — Let's find your kind of people.** Explain why more information helps find compatible company. Four cards: About you, Things you enjoy, Your free time, Real people/real friendships. “Let's get to know you” / “I'll do this later”.

### Personalization
**12-profile.png — Tell us a little about yourself.** Profile photo (demo only), first name, age/DOB, gender where required, bio, languages, optional work/profession and source-required fields. Distinguish required/optional. KYC confirms identity and age; verified identity fields are locked as appropriate. Explain profile photo verification. Continue.

**13-profile-prompt.png — Give your people a little hello.** Choose prompt (perfect Friday, talk for hours, favourite Dubai thing, would love company for, little thing that makes my day), response with character count, show/hide age and work as supported. Continue / Skip for now.

**13a-social-goals.png — What would make life a little more social?** Optional enhancement; multi-select everyday company, lasting friendships, explore Dubai, activity partners, find community, go to events. Icon cards and selected state. Continue / Skip. Do not turn goals into strict matching exclusions.

**14-interests.png — When do you wish you had company?** Eight main categories: Shopping, Food & Drinks, Sports & Fitness, Going Out, Explore Dubai, Day Trips & Outdoors, Festivals & Holidays, Life Admin. Configurable category master, two-column icon tiles, multi-select, selection count, Continue.

**15-activities.png — What sounds like your kind of day?** Show chips for relevant subcategories. Examples: mall day, Gold/Spice Souk, furniture, second opinion; coffee, brunch, dinner, karak/shawarma; padel, gym, running, yoga; cinema, comedy, concert, match screening; Old Dubai, museums/culture; hiking, beach, desert, walks; National Day, Eid, Diwali, Christmas; errands. Use configured catalogue and source rules. “Something else?” custom activity within appropriate main category. Keep main category and subcategory separate; main category matching is a proposal and subcategory refines relevance. Continue.

**16-vibe.png — What's your vibe?** Six pairs: quiet/lively, early bird/night owl, deep talk/easy banter, small groups/the more the merrier, planned ahead/spontaneous, good listener/good talker. Segmented choices, alcohol-free and smoke-free toggles, optional unanswered choices where permitted. Continue / Skip. No unsupported sensitive attribute inference.

**17-availability.png — When can we find you some company?** Weekly selectable grid Mon–Sun × morning/afternoon/evening, accessible labels, count, editable later. Continue.

**18-location.png — Where feels close to home?** Home/work area where applicable, preferred distance (proposed configurable enhancement), age range, women-only option where applicable. No exact home address or continuous tracking. Request location only when needed. Continue.

**18a-matching-preferences.png — Who would you feel at home with?** Age range, gender, languages, home country, activity level and other approved source fields. Prefer versus Only where supported by requirements/membership; women-only and essential safety preferences free. Optional settings skippable; Save preferences.

### Trust, safety and verification
**19-pledge.png — Good company starts with respect.** Four required confirmations: friendship not dating, no selling/recruiting/asking for money, turn up or cancel 12 hours ahead, respectful behaviour and report unsafe conduct. Apply documented missed-plan policy only after checking source. Explicit acknowledgement, I promise.

**20-privacy.png — Your privacy. Your choices.** Required terms/community rules/privacy notice; reflect prior consent and allow review. Optional WhatsApp tips/offers and analytics OFF by default. Change anytime. Save & continue. Separate required consent from optional settings.

**21-kyc-intro.png — Real people. Real friendships.** Explain live face scan and ID verification, purpose, data handling and why participation requires verification. Verify me / Explore first. Do not promise provider-specific data deletion/retention until confirmed.

**22-face.png — Let's make sure it's really you.** Alignment guide, lighting, permission explanation, scanning progress/retry. Start face scan. Simulate only; no real biometric capture/transmission/storage.

**23-document.png — One more little step to go.** Select Emirates ID, passport, GCC ID, driving licence as illustrative source-supported types. Configurable actual provider/country requirements. Continue to scan.

**24-document-scan.png — Let's see your ID.** Guide, selected document, front/back if applicable, quality guidance, retake, capture. Demo-only document. Simulate pending, verified, failed, retry, expired, duplicate, underage/ineligible and restricted statuses; give clear next actions/support. Do not collect real IDs.

**25-verified.png — That's you. You're verified!** Shield-check, subtle success animation, verified name/badge, Continue. Verification confirms identity, not absolute safety; no Yaar Moment.

### Activation and endpoints
**26-notifications.png — Don't miss out on good company.** Matches, plan reminders, Yaar moments. Allow notifications / Maybe later. Request permission only after explicit choice; optional, simulate service.

**27-waitlist.png — Good company is coming your way.** Conditional area eligibility, waitlist explanation, invite friends, notification preference, eligible browsing, Explore Meetvoy. No unconfirmed launch promises or invite bypass of safety/actual supply. Rules unresolved/configurable.

**28-welcome-member.png — Hello, [First Name]. Good company awaits.** Warm welcome, logo, social connections, “Start with something you love.” Find my first company / Explore Home. Route both to minimal completion endpoint only.

**29-first-home.png and 30-restricted-home.png — transition references only.** Use as context for a minimal activated or restricted endpoint, including resume verification where relevant. Do not implement the dashboard/feed/plan functions in this onboarding build.

## 6. Implementation and mock services
Use React + TypeScript or equivalent modern frontend architecture. Reusable mobile shell, header, fixed action footer, buttons, progress, selection cards, tiles, chips, toggles, OTP, weekly grid, carousel, bottom sheet, privacy/safety cards, verification status, loading/error states. Centralize tokens, categories, activity catalogue and mock configurations.

Simulate phone OTP, KYC, notifications, waitlist and account state. No live auth, payment, biometric, verification or notification integrations. Do not request real sensitive information in the demo. Support profile photo demo upload without transmission. Store only mock onboarding state locally so refresh/resume works; no real OTP, ID or biometric storage. A demo reset/state selector may exist outside the member-facing app. Provide demo scenarios for new, returning, incomplete, pending verification, restricted and waitlisted accounts. All visible member-facing actions must respond appropriately.

## 7. Acceptance and visual QA
Render and inspect the actual application, compare against approved screenshots, correct discrepancies before handoff. Verify widths 320, 375, 390, 393, 414, 430px plus tablet/desktop, safe areas, mobile keyboard and scrolling. No horizontal overflow, overlap, clipped text, hidden fields/CTAs, oversized desktop mobile shell, inconsistent iconography/spacing or console errors. Test actual gestures plus accessible alternatives, all actions, navigation, OTP errors/resend, invalid input, optional skip, privacy/pledge, KYC outcomes, persistence, returning flow and endpoint routing. Capture actual rendered screenshots and compare visually, not only functional tests.

Deliver the runnable prototype, concise run instructions, visual QA screenshots, tested scenarios and a short list of source conflicts/open business decisions. Distinguish prototype-grade simulated services from production integrations. Do not claim that visual testing proves backend readiness.

Guiding principle: **Don't make the member look for the next action. Bring the next action to the member.** The experience should understand, talk to, look out for and welcome the member. Build only the complete login, registration and onboarding journey.
