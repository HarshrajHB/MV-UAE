# Meetvoy Phase 1 plan journey

Product-owner decision, 27 November 2026. This builds on `ACCOUNT_FLOW.md` and preserves `THEME_LOCK.md`.

## One member, several plan paths

A Buddy or Close Buddy can see an invitation, a system suggestion, and their own plan at the same time. Home shows incoming plans in **For you** and joined or created plans in **Your plans**. Notices open the related plan. Passing an invitation, joining a suggested plan, creating a similar plan, leaving, cancelling and rescheduling are represented.

Home presents these plan groups as horizontal swipeable card decks. Tapping or swiping up on a card opens it. Cards fill most of the available width and have no visible View button. Plans uses two views: **For you** for invitations and suggestions, and **My plans** for owned and joined plans. The bottom navigation plus is the single Create entry point.

Create Plan supports an open plan or an existing Circle. The member sets activity, title, date and time, public meeting place, capacity, optional note and women-only preference. The prototype simulates participants responding and reflects that on Home, plan details and notifications. Buddy's illustrated monthly limits are one hosted plan and two joined plans; Close Buddy's preview has higher limits.

Create Plan includes category and dependent subcategory from the onboarding catalogue. For a Circle plan, every Circle member is invited; plan detail distinguishes confirmed people from those awaiting a reply. Group size and women-only controls appear only for plans open to other members. Contextual cards can suggest a movie after a mutual coffee connection or a walk based on a Circle friend's community activity. Tapping Create preloads the relevant category, subcategory, title, venue and, where applicable, Circle. The community card also offers a simulated join action.

The Create Plan page presents these fields in four compact sections: who comes, what sounds fun, when and where, and finishing touches. Activity categories and subcategories each use a horizontal row; a visible swipe cue explains how to browse categories. The duplicate draft preview was removed. The primary Create plan or Invite my Circle action stays fixed above bottom navigation while the form scrolls, and it rises above the keyboard during text entry. Optional notes are collapsed until requested. Changing between new people and My Circle updates the default title while preserving a custom title. Changing activity keeps the chosen meeting place. The creation confirmation uses an animated check, restrained party poppers and a direct link to the new plan.

## During and after the meetup

Checking in turns Home's main card into **Meeting in progress**. The card itself opens the live plan and exposes **I'm okay**, **I'm running late**, and **Meeting over**. The date and time are highlighted; the journey timeline is removed. Selected plan detail follows the editorial concept: title, activity and subcategory, distinct date and time, venue, optional note, and one tappable attendee list. Padel uses a themed racket image. Attendee taps open fictional profile sheets. Check-in, time-change/drop actions and live actions stay fixed above bottom navigation while content scrolls. A demo safety report remains accessible during a live meeting. Meeting over opens private attendance and safety questions. If someone did not attend, the member marks who came and only answers meet-again for attendees.

After joining or creating a plan, a small floating group-chat icon at the lower right of plan detail opens a conversation for confirmed participants. Chat is not shown on Home. The prototype supports emoji, an icon-only send action, fictional replies, persistent local history and per-plan unread counts. The message thread scrolls while its composer stays fixed at the bottom. "Can't make it" opens chat with a prepared coordination message. Only the creator sees controls to update date, time and meeting place; attendees can discuss a change but cannot edit the plan. "Drop plan" requires an explicit confirmation. The plan-created moment uses an animated check and restrained party-popper images, with reduced-motion support.

A Yaar Moment appears only when the member and another attendee both choose thumbs up, and the meeting was marked safe. Private attendance and safety questions keep Yes/No controls on their question rows. A No safety response reveals the optional **Want to Report?** field. A one-sided meet-again choice stays private and appears blurred; a later reciprocal choice can arrive by notification.

The Yaar Moment follows the supplied Word notes and reference hierarchy: a friendship-focused maroon moment, real fictional portraits moving together, and no heart imagery. The movement respects reduced-motion settings. Buddy can select its existing Circle; Close Buddy can choose among existing Circles. **Add to Circle** replaces the named invitation action, and new Circle creation is absent from this moment. The page then presents **Write Reviews. Get Rewards**, with **Write Reviews** and **Review Later**. The review form uses optional Remarks and keeps Review Later. The prototype-only panel outside the app offers a direct Yaar preview and an explicit reset of fictional plan data for repeated review.

## Prototype boundaries

The external Guest/Buddy/Close Buddy selector changes only the demo view. Phone-specific plan, notice, Circle, community-join, chat and mutual-connection state is stored in browser local storage. Invitations, participant replies, reciprocity, notifications, safety reports, reviews, OTP, KYC and payment are simulated; no real messages or reports are sent. Subscription and access rules require a backend for production.
