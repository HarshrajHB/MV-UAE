# Plan detail: next design review

Status: **Concept 1 selected and implemented in the local Phase 1 prototype on 27 November 2026.**

Product-owner feedback, 27 November 2026. Preserve the locked Meetvoy logo, palette, shades, typography and bottom navigation. The Create Plan form works; use its fields as the source for what the resulting plan detail can display. The selected reference is `plan-detail-concepts/01-editorial-plan.png`.

## Confirmed plan detail

- Start with the plan name, then show the activity category and selected subcategory. Use a recognizable, theme-colored padel racket/ball image or icon for Padel, not the current ambiguous glyph. Do not lead with a status pill or oversized decorative emoji.
- Show date and time prominently but as distinct pieces of information, followed by the meeting location. Include any useful short description/note when provided in Create Plan without crowding the primary hierarchy.
- Show the confirmed attendees in a single **Who's coming** section. Do not duplicate the count and portraits in a separate summary strip above the attendee list. Each attendee row/portrait should open a compact member profile sheet or page. Use fictional profile data for each person; decide the exact profile content during the next implementation step.
- Remove the **Open to eligible members** and **Public meetup** chips from this confirmed-plan view.
- Keep the plan content scrollable. Pin the plan actions to the bottom above the existing navigation: the primary **Check in at the meeting point** action and clear secondary plan-change actions. A small group-chat icon floats at the lower right of the plan detail, with an unread count when needed. Do not show group chat on the Home dashboard and do not use a full-width Group chat button on plan detail.
- Use friendlier wording for secondary actions. **Can't make it** opens plan chat with a prepared coordination message. Only the plan creator sees the chat action for updating date, time and meeting place; attendees can discuss changes but cannot edit plan details. **Drop plan** replaces **Cancel plan** on the detail screen, with an explicit confirmation explaining the effect on the group.

## Plan created moment

- Replace the plain plan-created confirmation screen with a short celebratory moment: animated tick/check, restrained party-popper motion, and warm copy that recognizes the member's action. Respect reduced-motion preferences. Keep the next action clear, such as viewing the plan or returning Home. Implemented.

## Review deliverable

Multiple mobile plan-detail screenshots were prepared in the existing Meetvoy theme, using the confirmed-plan state and the Create Plan field model. The product owner selected concept 1 and authorized implementation.

Concept screenshots generated for selection, in displayed order:

1. `plan-detail-concepts/01-editorial-plan.png`
2. `plan-detail-concepts/02-people-led-plan.png`
3. `plan-detail-concepts/03-venue-led-plan.png`

The selected concept is a visual reference. The local prototype implements functional member sheets, fixed actions, a plan-only chat icon, time proposals, and the plan-created celebration.
