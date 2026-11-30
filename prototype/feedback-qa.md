# Meetvoy onboarding feedback QA

Product-owner changes implemented on 27 November 2026. The locked theme in `docs/design/THEME_LOCK.md` remains the visual authority.

## Flow

- New registration: OTP → required privacy and terms checkbox → four teasers → Ready → Guest dashboard.
- Returning registered member: OTP → saved Guest or Buddy dashboard state, including older prototype accounts without a consent flag. Privacy and terms appear only during first registration.
- The four teaser segments advance from 1 of 4 to 4 of 4; Ready has no progress indicator and shows three generated fictional member portraits entering from the left, top and right. Reduced-motion settings show the portraits without movement.
- Guest setup: profile → prompt → interests → illustrated activities → six either/or vibe pairs and two lifestyle switches → AM/PM availability → location and women-only switch → adjustable age range, language chips and country dropdown → four required pledge checkboxes → simulated KYC → Buddy dashboard.
- The former social-goals screen and repeat privacy step are absent from the navigable setup route.

## Visual evidence

Playwright captures: `qa-onboarding-privacy.png`, `qa-teaser-1.png` through `qa-teaser-4.png`, `qa-ready-portraits.png`, `qa-feedback-activities.png`, `qa-feedback-vibe.png`, `qa-feedback-lifestyle.png`, `qa-feedback-availability.png`, `qa-feedback-location-switch.png`, `qa-feedback-preferences-country.png`, and `qa-onboarding-pledge.png`. The approved source logo and palette were retained.

## Checks

Chrome/Playwright completed `qa-onboarding-full.mjs` from new registration through Buddy, `qa-auth.mjs` through wrong OTP, consent, Guest and returning login, `qa-guest-dashboard.mjs`, and `qa-dashboard-states.mjs` for Guest, Buddy and Close Buddy previews. No page errors were reported. `npm run build` passed TypeScript, Vite and the 28-file mobile runtime integrity check.

The legal document button currently displays a prototype placeholder because approved legal copy and URLs are not in the project. SMS, KYC, payment and tier enforcement remain simulated frontend behavior.
