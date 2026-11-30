# Meetvoy account entry and dashboard states

Product-owner decision, 27 November 2026. This flow supersedes earlier onboarding ZIP instructions where they differ.

## New member

Welcome -> phone number -> OTP -> required privacy and terms consent -> four Meetvoy teasers -> Guest dashboard. The four teasers use a four-step progress indicator. The fourth teaser goes straight to the dashboard; there is no separate Ready screen or location selection before phone entry. Optional privacy settings are collapsed beneath the required agreement.

## Returning member

Phone number -> OTP -> dashboard in the saved member state. Returning members do not repeat privacy consent or teasers. Existing Guest, Buddy or Close Buddy status is preserved.

## Guest dashboard

Guest members can browse activities and see an example movie suggestion with two other members. Tapping an activity or other restricted feature opens a setup explanation. The dashboard does not use lock marks, a How Meetvoy Works section, an activity count, or prototype review text. The Circle preview has no lock mark. The example plan invites the member to continue setup.

## Setup from Guest

The setup explainer says identity verification comes first, followed by preferences, and reminds the member to keep an ID ready. Verification starts with a face scan, then an ID check. The prototype simulates these steps; it does not access the camera or collect an ID.

After verification, preferences begin with About You: Name, numeric age (18 or older), location area, optional photo and bio. The separate Location screen and the About You Languages field are removed. Interests and activities use restrained brand-colour icons. Vibe choices are presented as either/or pairs. Alcohol-free plans, smoke-free company and women-only matches are switches together under Lifestyle.

The availability page offers AM and PM choices for each day. Each selected slot has a From and Till time, validated within its period. Optional comfort preferences include an adjustable age range, distance, language chips and home country. All four community pledges are required. The old area waitlist and Good company is coming your way screens are removed. A verified member who completes required preferences and pledges becomes a Buddy.

## Roles and prototype limits

- Guest: Phone verified and consent accepted. Can browse previews; joining or creating plans prompts setup.
- Buddy: Identity, required preferences and community pledges completed.
- Close Buddy: Buddy with paid membership. The prototype provides a visual fixture for review.

The frontend uses fictional local state and simulated OTP and KYC. Production access and paid entitlements require backend enforcement and connected verification services.
