# Meetvoy onboarding prototype QA

Historical QA for the earlier mandatory setup route. The product owner has since replaced that route with teasers → Ready → Guest dashboard. Current flow evidence and results are in `flow-v3-qa.md`.

Source: `reference/Meetvoy-V2-Onboarding/ONBOARDING_PROMPT.md` and the 32 individual approved screen images, with review boards under `reference/Meetvoy-V2-Onboarding/references/approved-screens/`.

Rendered evidence: `qa-onboarding-country.png`, `qa-onboarding-story.png`, `qa-onboarding-profile.png`, `qa-onboarding-pledge.png`, `qa-onboarding-privacy.png`, `qa-onboarding-kyc.png`, `qa-onboarding-verified.png`, `qa-onboarding-welcome.png`. Side-by-side visual comparisons: `qa-onboarding-comparison-{story,profile,pledge,privacy,kyc,verified,welcome}.png`.

Viewport: iPhone template screen 393 × 852 CSS pixels, captured at device scale factor 1. The approved images are 780 × 1688 pixels and normalized to 393 × 852 for comparison. Source and implementation states are the named onboarding screens.

## Findings and decisions

- The first walkthrough exposed retained scroll position and a visible keyboard on later steps (P0 usability). Remounting the scroll surface on each step now restores the top and dismisses the keyboard. The revised pledge, privacy, KYC and welcome captures show the fix.
- The approved screenshots use closely related burgundy, rose and warm neutral surfaces. The new screens use the locked Meetvoy colors and embedded typography from the original PDF. The icon-led compositions and copy are based on the new reference images. Story cards and verification illustrations use a consistent Radix icon family; they are not pixel-identical artwork.
- Profile inputs are blank for a new member, unlike sample-filled reference screens. This is intentional. The header, progress, selection tiles, safety notes and primary actions retain the source hierarchy.
- Consent and verification claims are labeled as simulated. No real ID, face image, notification, SMS, or live account data is collected or transmitted.

## Functional coverage

Chrome/Playwright completed the new-member path from country selection through phone OTP, story skip, profile, interests, availability, location, pledge, privacy, simulated ID verification, notification choice and welcome endpoint. Explore-first restricted access and an inactive-area waitlist were also tested; their captures are `qa-onboarding-restricted.png` and `qa-onboarding-waitlist.png`. Invalid OTP and returning-member sign-in were tested in the existing auth QA. Screenshots were inspected. No page errors were observed. `npm run build` and mobile runtime check passed.

## Open production decisions

Official terms/privacy URLs and final consent copy; live SMS provider and fallback channel; KYC provider, document rules and failure states; approved launch areas and waitlist rules; notification integration; official master logo assets. Those must be decided and integrated before real users can register or be verified. The current deliverable is a frontend prototype, not a deployable identity system.

## Remaining visual polish

The approved illustrations have more detailed icon and avatar compositions than the reusable icon treatment implemented here. A future asset pass can improve that fidelity without changing the locked theme. Screen-reader and 320–430 px device coverage still need dedicated real-device validation before production release.

final result: passed
