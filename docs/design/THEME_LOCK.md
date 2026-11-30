# Meetvoy Theme Lock

Status: **Locked by product owner on 27 November 2026**

## Authoritative source

The visual source of truth is:

`C:\Users\hb\Downloads\meetvoy_App_Prototype copy 2.pdf`

The theme displayed in that document was selected after multiple iterations. It must be reproduced faithfully throughout the Phase 1 prototype.

The UX and accessibility companion reference is:

`C:\Users\hb\Downloads\Meetvoy_UX_Accessibility_Prototype_Standards 1 (1).md`

Use its 27 November 2026 version 1.0 standards when designing, building, and reviewing Meetvoy flows. It governs usability, accessibility, states, safety, privacy, and prototype behavior while the PDF remains the authority for the approved visual theme. Explicit product-owner decisions take precedence over either reference.

## Locked visual system

The following are protected and must not be changed, reinterpreted, or replaced without the product owner's explicit approval:

- Meetvoy name, wordmark, logo treatment, and associated brand assets
- Primary, secondary, accent, neutral, background, surface, border, text, status, and interaction colors and their shades
- Typography family, scale, weights, hierarchy, and casing treatment
- Component appearance, including buttons, cards, fields, chips, tabs, navigation, badges, lists, sheets, dialogs, and feedback states
- Corner radii, borders, shadows, spacing rhythm, icon treatment, and overall visual tone
- Mobile-screen composition and the established relationship between brand, content, and controls

## Implementation rule

All new screens and states must extend the existing design language. They may reuse and combine established components, but must not introduce a competing palette, logo, type system, component style, or visual direction.

If the source does not provide an exact production-ready asset or measurable token, implementation must pause on that item and request the original asset or explicit approval for a proposed value. Approximation is not approval.

## Change control

A theme change is permitted only when the product owner explicitly approves it. Any approved exception must be recorded in this file before it is applied broadly.

## Prototype quality gate

For each screen or flow, record the role, entry and exit, primary action, data visibility, relevant states, and accessibility behavior. Target WCAG 2.2 AA on web and equivalent accessible behavior on mobile. Represent loading, empty, error, denied, retry, and success states where applicable. Use fictional data and clearly identify mocked external operations. Preserve safety and verification gates and make financial commitments explicit. Keep the standards document's open product decisions unresolved until the product owner decides them; do not silently turn working examples into policy.
