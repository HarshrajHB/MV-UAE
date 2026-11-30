# Meetvoy revised entry flow QA

Source visual truth: `reference/Meetvoy-V2-Onboarding/references/approved-screens/individual/10-ready.png` and `30-restricted-home.png`, subject to the product owner's revised Guest/Buddy/Close Buddy flow. The approved PDF remains the theme authority.

Implementation evidence: `qa-ready-to-dashboard.png`, `qa-guest-dashboard.png`, `qa-buddy-dashboard.png`, `qa-close-buddy-dashboard.png`. Normalized side-by-side comparisons: `qa-onboarding-comparison-ready.png` and `qa-onboarding-comparison-guest-dashboard.png`. Source images are 780 × 1688 pixels; implementation captures are 393 × 852 pixels at device scale factor 1. The source images were scaled to 393 × 852 for visual comparison.

States compared: ready screen with “Let’s get started,” new Guest dashboard, saved returning Buddy dashboard, and Close Buddy visual fixture. Browser viewport 1400 × 1200; app screen 393 × 852 CSS pixels.

Full-view comparison: The Ready screen retains the source's avatar cluster, heading, three benefit rows, warm neutral surface, burgundy CTA and mobile proportions. The Guest dashboard keeps the source's wordmark, greeting, hero, category grid and five-item navigation. It intentionally gives the setup gate more prominence and blurs restricted categories, following the later product-owner decision.

Focused comparison: The logo is the approved extracted source asset. Heading type remains the embedded Blinker font; body text remains embedded Plus Jakarta Sans. Burgundy, rose and warm neutrals match the locked visual system. The Ready heading was constrained to two lines to match the source rhythm. Dashboard spacing was tightened after the initial capture so all eight activity categories appear above the bottom navigation at the reference device size. Copy names the Guest state and explains the two steps needed to participate.

Iteration history: The first Guest capture showed only four activity categories above the navigation. The compact dashboard spacing now shows all eight (`qa-guest-dashboard.png`). A returning-member test then found that the Guest gate incorrectly restricted the Account sheet and sign-out. Account and Me remain available at every tier; the corrected auth test passes.

Interaction checks: New registration goes from OTP through required privacy and terms consent, four teasers and Ready directly to Guest. A locked category opens a clear explanation and “Continue setup” action. Completing the profile, preferences, pledge and simulated KYC then changes the dashboard to Buddy. Returning registered members go from OTP straight to their saved dashboard state. The Close Buddy visual fixture renders with `?tier=close-buddy`; it does not activate a subscription. The protected runtime and production build pass. Chrome/Playwright found no page errors. This document records the earlier Ready visual; see `feedback-qa.md` for the latest portrait animation and four-step teaser progress.

Limits: These are frontend role previews, not backend entitlements. SMS, KYC and paid membership are simulated or fixture-only. Full matching, plan, community and event actions remain outside this dashboard change. Real-device accessibility and small-viewport testing remain for production validation.

final result: passed
