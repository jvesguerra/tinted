# Product Design: Life Time-Vault (Reclaim Your Time)

Status: **Approved** MVP direction, with **Needs decision** items tracked in [future improvements](../../future_improvements.md). Start with the [documentation index](../../README.md). Approval of direction does not mean implementation or validation.

## Product summary

**Journal discoverability refinement:** Home's top bar includes a visible Journal link to Colored journal. When History has no records, an explicit Show sample colors action reveals a labeled, isolated example grid; Hide sample colors restores the empty view. Samples are never saved or counted toward progress.

**Revised Home direction (2026-11-07):** The user requested restoration of the earlier icon-card Home. Keep the illustrated header, activity icons, gentle entrance motion, and simple journal link card. Remove the inline Home grid and automatic first-open walkthrough. History retains the fuller scrollable grid with fixed dates, entry-note memories, and day details. Cells distinguish spent and redirected estimates with text and color, never automatic goal credit. Missing records mean unlogged. The prototype shows existing recorded days only; monthly/date policies remain postponed.

The optional sample walkthrough remains available on demand from About; it no longer appears automatically on Home. Sample interaction stays isolated from presets, entries, and goals. Existing local dismissal metadata is retained harmlessly. No account, permission, mandatory setup, or new tracking integration is added.

**Visual direction (2026-11-07):** The user selected a warm journal theme: warm ivory surfaces, terracotta accents, ink-colored body text, serif headings, and a quiet record-oriented presentation. See [app design references](../../design-references.md). This presentation choice does not resolve postponed core rules or imply usability validation.

**Platform decision:** Android-first React Native is approved by the user. Expo, TypeScript, Expo Router and local SQLite are supporting defaults for the current plan. See [tech stack](../../tech-stack.md).

**Planning direction:** Keep screens and the data model generic for now; postpone core-rule decisions until the user returns to them. The [generic screen/model document](../../screens-and-data-model.md) and [single implementation plan](../plans/2026-11-05-android-mvp.md) support this design. Foundations and demo screens can proceed before those decisions; affected durable behavior follows the rule checkpoint.

Life Time-Vault helps people notice time they want to reclaim from habitual distractions and deliberately spend it on personally chosen goals. It should make capture quick, progress concrete, and setbacks easy to recover from. The first release is a personal reflection and planning tool, not a screen-time monitoring or productivity scoring system.

## Target user and core job

**Home presentation refinement:** user requested icons and animation to reduce text density. Use labeled activity icons, a small journal illustration, and brief entrance motion that respects the system reduced-motion preference. Keep logging directly accessible and decorative art outside the accessibility tree. This is presentation only; do not introduce gamification or measured-time claims.

**Initial user:** Someone who regularly loses more time than they intend to scrolling, gaming, shopping, or watching, and wants a lightweight way to redirect some of that time.

**Core job:** “When I notice a distraction pattern, help me record it in seconds, see what I could reclaim, and choose where I want that time to go—without making me feel guilty when I miss a day.”

## Product principles

- **Capture before analysis:** a useful entry takes only a few taps; no setup-heavy tracking routine.
- **Estimates are honest:** user-entered and preset durations are estimates, never presented as device-measured facts.
- **Celebrate chosen progress:** translate time into examples the user selects, without implying a guaranteed outcome.
- **No shame loops:** no lost progress, punitive streak resets, or claims that rest is wasted time.
- **Privacy by default:** Phase 1 data stays on the device unless a later phase explicitly adds sync with clear user control.

## MVP scope and success

The MVP should test whether fast logging plus a personally meaningful time translation makes users return and intentionally redirect time. Build only:

1. Editable starter distraction presets available immediately on home, with no mandatory setup.
2. A fast manual log flow: select a preset, then tap a labeled duration to save. Keep optional estimated spending, notes, custom duration, and backdating under details.
3. A local history view with daily and weekly totals, clearly labeled as user-reported estimates.
4. Contextual time equivalents with an Explore converter, and one optional user-selected goal with an optional time target.

The routine target is two taps from home when the existing preset and visible entry type/goal-credit choice already match the user's intent. Provide Undo and Edit after saving. The detailed flow is in [user flows](../../user-flows.md); rationale and validation scenarios are in [app improvements](../../app-improvements.md).

**Not in MVP:** home-screen widgets, notifications, swipe triage, voice/AI parsing, device Screen Time access, cloud accounts, social sharing, XP, unlocks, and battery-health scoring. These add platform, privacy, or behavior-change complexity before the core loop is validated.

**MVP validation signals:**

- New users can log with a starter preset before setup, and customize it without instruction.
- Returning users can review the week and understand what each total represents.
- Users voluntarily record a destination for reclaimed time and report that the framing feels useful rather than pressuring.

Instrument only the minimum needed to assess onboarding completion, first log, and repeat use; keep personal notes and activity details local. Set numeric targets after a small usability/pilot baseline rather than inventing thresholds now.

## 1. Vision: Reclaim time for what matters

Life Time-Vault helps users reclaim time and understand optional spending patterns without cumbersome admin work, using quick capture and tangible, visual time reframing.

Instead of treating time as a cold metric, the app turns user-reported estimates into **Life Currency**—visual examples tied to the user's goals. These are possibilities, not promises about what a person will accomplish.

## 2. Capture and logging

The MVP uses manual quick logging. Each entry records a category, duration estimate, date/time, explicit type (Time spent or Time redirected), and optional estimated spending/note. Time spent records distraction time and never increases goal progress. Time redirected records time the user reports deliberately redirecting; goal credit requires an explicit visible choice in the save action. Redirected time can also be saved without goal credit, including when no goal exists.

Use starter presets on home and keep the selected entry type visible. Offer goal setup after the first log with Later. Users can edit/delete entries, add details, and backdate them; future intentions belong in the converter rather than recorded history. Preserve historical entry labels when presets are renamed/removed. Provide Undo and Edit, prevent duplicate submissions from repeated taps during saving, and preserve input after failures.

### A. One-Tap Home Screen & Notification Widgets (Phase 2)

- **Preset action tiles:** user-configured 4–6 frequent patterns (for example, doomscrolling, impulse shopping, or binge watching).
- **Single-tap logging:** a quick action records a selected default duration. Clearly label whether it records a distraction or a successful redirection.

### B. End-of-Day Triage (Phase 2; validate before shipping)

- **Optional check-in:** user-selected time; notifications are opt-in and easy to disable.
- **Swipe review:** summarizes user-entered or explicitly connected activity blocks. Do not imply automatic detection unless a supported integration is active.
  - Swipe right: mark as redirected/focus time.
  - Swipe left: acknowledge as passive distraction.
  - Tap: split or edit the block.

### C. Voice Quick-Capture (Phase 3)

- **Voice-to-Vault:** optional transcription and category suggestions. Require user confirmation before saving; disclose any external processing and avoid sending sensitive notes without consent.
- **Smart estimation:** preset buckets (15 minutes / 30 minutes / 1 hour) support uncertain recall.

## 3. Visual time reframing

### A. Life Currency converter

Convert time into illustrative equivalents, with assumptions visible and editable. Examples:

Show an equivalent beside the relevant daily/weekly summary, labeled as potential time for spent entries or reported redirected time for redirected entries. Explore opens with that total and period already filled in; exploration never creates a log or goal credit.

| Time estimate | Illustration |
|---|---|
| 30 minutes/day | About 3.5 hours/week; show as time available for a chosen activity. Book equivalents require an explicit reading-speed assumption. |
| 1 hour/day | About 365 hours/year; roughly nine 40-hour work weeks of available time. |
| 2 hours/day | About 730 hours/year; do not promise language fluency—learning outcomes depend on many factors. |

Calculations must state their period and assumptions, handle partial weeks/years consistently, and avoid presenting illustrative equivalences as guaranteed outcomes. Let users choose or edit goal labels and avoid prescribing which activities are more valuable.

### B. Goal progress

- **Progress display:** show the full duration of redirected entries explicitly linked to the goal. Spent entries never count. Editing/deleting/unlinking a credited entry recalculates progress; creating a goal does not retroactively credit old entries.
- **Optional setup:** start with one optional goal and an optional target. A goal can show accumulated time without a target. Renaming it or editing its target preserves its credit history. Partial allocation and multiple goals are deferred.

## 4. Retention and habit support (later phases)

### A. Forgiving progress model

Do not treat missed logs as evidence of failure or drain a score. If a return prompt is tested later, make it optional, supportive, and focused on resuming rather than repairing a deficit.

### B. Weekly review (Phase 3 candidate)

Offer an in-app review; notifications and shareable cards require opt-in. Highlight:

- Total user-reported time redirected or reclaimed, with the definition shown.
- Patterns the user chose to track.
- Optional user-entered spending estimate, clearly distinguished from verified savings.
- A personal milestone framed as an illustration, not proof of productivity.

### C. Gamification (defer pending validation)

XP, willpower labels, and unlocks are out of initial scope. Revisit only if users ask for them and testing shows they support motivation without creating pressure or encouraging over-logging.

## 5. Phased roadmap

1. **Phase 1: Validate the core loop**
   - Editable presets and fast manual duration logging; spending is optional.
   - One goal and a transparent time converter.
   - Local history with daily/weekly summaries and edit/delete controls.
   - Small usability test before adding reminders or integrations.
2. **Phase 2: Reduce capture friction**
   - Mobile home-screen quick action tiles.
   - Optional end-of-day review.
   - Optional, user-scheduled check-in only if pilot feedback supports it; no punitive streak mechanics.
3. **Phase 3: Optional automation**
   - Investigate platform permissions, data availability, and privacy implications before any Screen Time integration; proceed only where supported and user-authorized.
   - Weekly review and voice capture, both opt-in.

## 6. Open product decisions

The decision register is maintained in [future improvements](../../future_improvements.md). Android-first React Native is **Approved**. Detailed storage guarantees, entry interpretation/defaults, Undo, date rules, goal lifecycle, currency, and conversion details remain **Needs decision** and are intentionally postponed. Automation and expanded goal features are **Deferred**. Incorporate accepted decisions here and in the [user flows](../../user-flows.md).

