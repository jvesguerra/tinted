# Future Improvements and Final User Flow Review

Reviewed: 2026-11-05

Status: **Needs decision** for recommendations and next activities; **Deferred** for later candidates; the corrected navigation behavior is **Approved** in the current flow. See [documentation index](README.md) for the overall status.

Sources: [MVP user flow](user-flows.md), [product plan](superpowers/specs/2026-11-05-life-time-vault-design.md), and [adopted friction improvements](app-improvements.md).

## Review outcome

The flow is ready for a small prototype. It covers first use, routine logging, optional details, preset management, history, corrections, one optional goal, contextual conversions, and failure recovery. Starter presets, progressive setup, and visible save labels give the core journey a clear direction.

Several decisions still affect what entries mean, how progress is calculated, and whether mistakes are recoverable. Resolve the items below before implementing the affected behavior. Recommendations in this document are proposals, not approved requirements or measured usability results. No application has been built or tested in this review.

## 1. Confirm before implementing the core flow

**Approved update:** The user selected Android-first React Native and requested generic screens/modeling plus one implementation plan. Core rules remain **Needs decision**, intentionally postponed. See [tech stack](tech-stack.md), [generic screens/model](screens-and-data-model.md), and the [implementation plan](superpowers/plans/2026-11-05-android-mvp.md). Its Tasks 1-4 can build foundations and demo screens; Task 5 is the later decision checkpoint for affected durable behavior.

### Needs decision - P1 — Define redirected time with a concrete example

**Finding:** The flow describes deliberate redirection but does not settle whether an entry means resisting an urge, committing future time, or actually using that time elsewhere. Requiring a distraction preset for every redirection also needs validation: a user may want to record guitar practice without naming a distraction.

**Recommendation:** Count time already redirected by the user's own estimate. Example: “I spent 15 minutes practicing guitar instead of scrolling.” A decision to practice later stays outside recorded totals. The preset identifies the source pattern, such as Scrolling; the goal identifies the destination, such as Guitar. Offer an Other/custom source if this model works for users; consider a direct goal action only if the source requirement proves burdensome.

**Confirm:** Ask pilot users to classify completed redirection, a resisted urge with no duration, and a future intention. Confirm whether they understand goal credit and can describe the source/destination distinction. Do not count the same 15 minutes as both spent scrolling and redirected from scrolling; a mixed session needs separate amounts representing different time.

### Needs decision - P1 — Set explicit defaults for entry type and goal credit

**Finding:** The selected type and goal-credit choice are remembered. A returning user could save under yesterday's mode, and the first goal-credit default after creating a goal is unspecified.

**Recommendation:** Keep the current visible mode and descriptive save labels. Default newly available goal credit to Without goal credit; remember a goal association only after an explicit choice. Ensure the duration panel shows both source and destination, for example “Redirected from Scrolling toward Guitar.”

**Confirm:** Prototype alternating spent and redirected logs, then reopening the app. If users overlook the remembered mode, compare resetting to a clear default with separate labeled entry actions. Measure correct entry meaning alongside speed. The two-tap target applies only when the visible choices already match the user's intent.

### Needs decision - P1 — Define deletion and Undo recovery

**Finding:** Undo is specified without its lifetime or behavior after navigation, another action, or app closure. The earlier wording also implied that editing remained available after deleting an entry; that ambiguity is corrected in the flow.

**Recommendation:** Specify the Undo window and whether deleted entries remain recoverable after it ends before implementing deletion. Keep saved entries editable from History after a save confirmation disappears. A deleted entry can be edited only after restoration. If deletion becomes permanent when Undo expires, make that consequence clear and choose an accessible recovery policy; a simple confirmation may be preferable to adding a full trash feature.

**Confirm:** Walk through save → Undo, delete → Undo, two deletions in succession, navigation during Undo, and app closure. Every reversal must affect exactly one entry and restore its original goal credit. A transient message alone should not make recovery depend on reading or moving quickly.

### Needs decision - P1 — Set dates, periods, and duration rules

**Finding:** Entries have a date/time and duration, but the flow does not define whether that timestamp is an event start, event end, or reporting time. Week boundaries and travel across time zones are also unspecified.

**Recommendation:** Treat the selected date as the reporting day for a duration estimate, with now as the default. Assign the full entry to that day for MVP; avoid implying automatic session tracking or splitting across midnight. Choose a week-start convention, show date ranges, and define whether a saved reporting day stays fixed when the device time zone changes. Permit repeated intentional entries; the duplicate-tap guard only prevents repeated submission of one save.

**Confirm:** Document minute precision, maximum entry duration, future-date handling, and treatment of implausibly large daily totals. Review a backdated Sunday entry, a midnight entry, and a timezone change. Decide whether a suspicious total prompts correction rather than silently changing or rejecting estimates.

### Needs decision - P1 — Choose the first platform and storage expectations

**Finding:** Android-first React Native is now approved. Detailed persistence, offline behavior, uninstall/data-clearing expectations and recovery guarantees still need decisions. Expo and SQLite are supporting planning defaults.

**Recommendation:** Use the approved Android-first direction and plan's local-storage defaults for foundations. Finalize recovery guarantees later, including when local data can be lost and whether export or clear-all-data belongs in the first release; cloud sync remains deferred.

**Confirm:** Record the supported environment and expected behavior after restart, app/browser update, storage failure, and clearing local data. Decide whether pilot measurement is observation-only or uses consented events; the product plan's instrumentation should not contradict the local-data promise.

## 2. Settle before implementing the affected feature

| Status | Area | Remaining gap | Recommended starting point | Decision/check |
|---|---|---|---|---|
| Needs decision | Goal lifecycle | Target period, reaching a target, hiding/removing a goal, and changing to an unrelated goal are undefined. | Use a cumulative optional target; keep accumulated minutes visible after reaching it. Rename only the same goal. | Confirm whether one enduring goal is enough for the pilot. Define removal/history behavior before adding removal or replacement. |
| Needs decision | Spending | Currency, decimal precision, and the meaning of spending on a redirected entry are unclear. | Use one explicitly chosen currency, selected only when first adding spending. Record actual estimated spending; blank means unreported and zero means none. | Confirm whether spending belongs in the pilot at all. Never combine different currencies or present avoided purchases as verified savings. |
| Needs decision | Converter | Examples exist, but the first comparison set and formulas are not fixed. | Begin with plain minutes/hours and one chosen activity with an editable minutes-per-session assumption. Clearly distinguish totals from recurring daily projections. | Agree on rounding, zero/invalid assumptions, partial periods, and the initial comparison. A logged weekly total must not silently become a daily projection. |
| Needs decision | Preset defaults | A custom preferred duration may not match the standard 15/30/60-minute buttons. | Surface the preferred duration as a clearly labeled option while retaining access to standard/custom amounts. | Decide ordering and ensure the action count stays predictable. Confirm duplicate/blank names and editing an old entry whose preset was removed. |
| Approved | Navigation | The review found a diagram/list-return inconsistency; the user flow now preserves the originating list and period. | Return to the originating list and selected period after edit/delete; return home when opened from a home entry. | Walk through home and history entry points, back navigation, and cancellation. |

## 3. Work to do before production implementation

1. **Needs decision - Build a small clickable prototype** covering home, the duration panel, optional details, history/edit, goal setup, and Explore. Include a wrong-type correction, delete/Undo, empty state, and failed save. Visual design should keep optional controls discoverable without crowding routine capture.
2. **Needs decision - Run short usability sessions** with people who recognize the target behavior. Use the scenarios in `app-improvements.md`, adding alternating entry types, a missed Undo, a deleted preset, and an unrelated goal change. Record confusion and errors as well as tap count; establish timing benchmarks from observation.
3. **Needs decision - Check accessibility in the prototype:** labeled controls, visible keyboard focus, screen-reader announcements for saved/error states, readable text at larger sizes, and type/credit cues that do not depend on color. Check that custom durations and recovery actions are reachable without gestures or timed precision.
4. **Needs decision - Write a compact decision record** for the P1 items and relevant feature choices above. Put accepted behavior into `superpowers/specs/2026-11-05-life-time-vault-design.md` and `user-flows.md`, keeping this document as the rationale and remaining backlog.
5. **Needs decision - Prepare implementation acceptance cases** for the chosen behavior: create/edit/delete/undo, spent-to-redirected changes, removing goal credit, backdating across periods, retry after failure, and restart persistence. Include the invariant that credited time is a subset of redirected time and never a second addition to the same total.

Completion evidence should be a concrete platform choice, example entries with expected totals, a recovery policy, agreed conversion assumptions, and observed prototype findings. An untested assumption may remain, but record its impact and the behavior chosen for the pilot.

## 4. Revisit after pilot evidence

| Status | Candidate | Evidence that would justify it |
|---|---|---|
| Deferred | Direct logging from the goal card | Users repeatedly want to record redirection without selecting a source pattern. |
| Deferred | Reordering or favoriting presets | Finding the right preset slows repeated logging after users customize the starter set. |
| Deferred | Goal replacement or archived goals | Users reach/change a goal and need to preserve its history separately. |
| Deferred | Partial credit | Users frequently split one redirected block across goal and non-goal activities. |
| Deferred | Local export/import | Users need portability or recovery beyond the first release's agreed storage policy. |
| Deferred | Widgets and optional reminders | Users understand the core flow but forget to open the app or find opening it burdensome. |
| Deferred | Voice and device integrations | Manual capture remains a demonstrated barrier after simpler logging improvements. |

These candidates do not expand the current MVP automatically. Prefer the smallest change supported by pilot findings; retain supportive language and explicit estimates throughout.


