# Source traceability and decisions

## Authority
Latest product-owner discussion is authoritative for the new Communities & Events scope: free events only, standalone or community-linked, no nested communities, one community chat, invitations and exit, direct plan creation, existing application preserved. Conceptual placement approved; visual treatment not approved as final. The static references are recommendations. Existing Antigravity implementation is the authority for its working design/architecture.

## Original sources (included unmodified)
- `SP - Meetvoy Notes.docx`: paragraphs 32–41 distinguish existing plan Join vs system suggestion Create, one Create Plan option with conditional fields; 47–51 Social items not mandatory UI tabs, search, bifurcate created/joined communities, Yaar links; 62–63 All communities / possibility to add event from chat; 64–68 direct Events access, my and joined events, optional joining approval, Find Me Company after joined/approved, existing Create Plan with event replacing category/subcategory; 72–80 personalized Home, live meeting/events floating card check-in/safety/over/attendance/late -> chat; 69–70 subscription to be defined; 83–86 imagery/animation open questions. Paragraph numbers are positions in the DOCX, including blanks, not printed page numbers.
- `meetvoy_Feature_Task_List.xlsx`, Task list F-079–085: own communities with latest message/unread/next event; city discovery open/approval/women-only, Buddy 3 vs Close Buddy unlimited; community page functionality chat/events/members/about with rules; one text-only screened community chat; start community name/category/area/cover/rules/who can join, Close Buddy only; admins/moderators approve, pin/remove, remove members, up to 5 moderators; report queue. F-029–034 Plan creation/join/public venue/group chat/check-in/change; F-036–045 reviews, two-yes consent/private notes/safety; F-046–048 notifications; F-099–112 original ticketed event requirements (see supersessions below). F-102 guest list/door check-in and message everyone; F-104 category filters/capacity/host; F-109 solo groups of 3–5 and 48h matching notice, F-110 24h no-match notice. F-019–025 matching behavior reused, not redefined. F-126 learning matching from meet-again/repeat meetings.
- `meetvoy_App_Prototype copy.pdf`: printed pp. 36–38, screens 63–68 legacy event listing/details, host creation, confirmation and payout flows; pp. 39–41 screens 69–74 community list, community page and create community. Original community page has Chat/Events/Members/About tabs: rejected as navigation in later discussion; retain the functions via feed/direct actions. The original paid event model is explicitly out of scope. Reference PDF includes legacy content and is not an instruction to implement it.
- `references/continuity/`: selected earlier screenshots for continuity only; actual current Antigravity project has not been inspected here. Do not replace it with these historical images.

## Traceability matrix
| Requirement | Source | Treatment |
|---|---|---|
| All Communities; created vs joined; searchable | SP 48–50; F-079/080 | Social → Your Communities with filters and separate Discover |
| Community name, rules, area, category, cover, join policy | F-083; PDF p41 | One scrollable form; description from original About content; no About tab |
| One community group chat | F-082; latest user | Floating right icon, group-only screened text; no channels |
| Event from community chat | SP 62–63 | + action opens common free Create Event |
| Invite and leave community | latest user; PDF p40 invite | Internal eligible invitation and contextual leave |
| Direct community plan creation | latest user; SP 41 | Existing Create Plan page with community context, no wizard |
| Admin/moderator controls | F-084–085 | Contextual request and people management, existing report service |
| Events direct access, my/joined | SP 65–66 | Events destination, personal list Created/Joined/Past and Discover |
| Event standalone or community linked | latest user | One canonical event service/form, nullable community link |
| Free events only | latest user | No paid-event UI/service branch; paid original requirements superseded |
| Approval choice at event creation | SP 67 | Direct join or organizer approval, capacity-safe |
| Find Me Company | SP 68 | Only after confirmed attendance, common Create Plan with event replacing category/subcategory |
| Group matching | F-109; existing Plan module | Reuse existing Trio Plus service, do not create new algorithm |
| Host guest list and message | F-102 | Organizer contextual actions, attendance and screened announcements |
| Ongoing event/plan widget | SP 76; existing discussion | One unified existing floating widget; check-in/late/safety/over |
| Post-event Yaars | SP 42–45, 51, 60–61; prior approved flow | Reuse real-meet feedback and mutual connection; only people actually met |

## Explicit supersessions / exclusions
- F-099 paid host setup, F-100 fixed ticket price/venue payment fields, F-101 earnings/payout dashboard, F-103 ticket cap, F-104 price, F-105 ticket contents/venue payments, F-106 paid multi-booking, F-107 pay/discount/points, F-108 refunds/ticket transfers, F-110 no-match refund option, F-111–112 payouts/recovery: **exclude all commercial aspects**. Keep compatible nonfinancial event title/category/time/public venue/capacity/host/list/attendance. Do not impose legacy 30-ticket cap as a free-event rule. Do not collect mandatory attendance payments.
- Original community tabs replaced with contextual feed; flat structure, no subgroup creation. Circle polls remain untouched; community polls not included because not explicitly requested. No private DMs/posts/stories.
- Latest user says only one direct plan creation option. Do not add matching-first or proposal branches; normal matching after creation remains existing functionality.

## Open decisions and safe prototype defaults (not approved policy)
| Item | Proposed prototype treatment / escalation |
|---|---|
| Free-event hosting and community creation entitlement | Reuse current entitlement checks; original Close Buddy restrictions noted but subscription still undefined. If absent, use clearly labelled configurable eligibility fixture rather than hardcode new paid rules. |
| Community-linked event visibility | Members-only by default; standalone visible to eligible members. Public community events only via approved configurable policy. |
| Invitations beyond app | Internal eligible invitation first; external links only if existing approved mechanism. |
| Role delegation and ownership | Existing roles; up to 5 mods if existing rules support. No automatic creator ownership transfer. Block orphaning community and flag unresolved transfer. |
| Leaving community with upcoming activity | Show dependency impact and revalidate. Preserve unrelated or still-eligible commitments; don't silently cancel. |
| Free-event capacity | Positive valid capacity; no fixed maximum imported from paid ticket cap. Prototype sample 30 is illustrative only. |
| Required cover/description/end time | Use current field validation or configurable prototype defaults. Reference form includes optional image and descriptive fields. |
| No-match timing | Original 48h/24h legacy timing is a reference, not final for free events; reuse Plan service/scheduler, configure late-booking behavior. No automatic cancellation. |
| Free-event reschedule/cancellation/no-show | Reuse applicable existing policy, don't import paid-event refunds or invent penalties. Material changes require revalidation/reconfirmation where appropriate. |
| Community creation approval, content policy | Existing moderation/verification; no new formal event permit workflow invented for free events. Flag production legal/compliance validation separately. |
| Event-level feedback | Optional if existing support; individual meet-again is core. No extra rewards unless existing rules allow. |
| Direct Events access | Reuse current navigation; if absent, minimal additive entry with documented approval rather than redesign. |
| Visual design | Product owner did not approve preceding concept appearance. Screens are functional reference designs only. Antigravity must review independently and improve using actual design system. |
