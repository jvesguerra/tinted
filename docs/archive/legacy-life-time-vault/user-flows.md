# MVP User Flow: Life Time-Vault

This flow implements the friction reductions recorded in `app-improvements.md` and follows `superpowers/specs/2026-11-05-life-time-vault-design.md`. All time and spending values are user-reported estimates. The primary design target is two taps from home for a routine log using an existing preset and the currently visible entry type.

Status: **Approved** friction reductions are incorporated below; unresolved details are **Needs decision** in [future improvements](future_improvements.md). See the [documentation index](README.md).

## 1. Entry meaning

**Journal discoverability:** Home has a persistent top-bar **Journal** link opening History, titled **Colored journal**. Empty History offers **Show sample colors** / **Hide sample colors**, clearly labeled as an example, separate from actual records. This display-only example never saves entries or credits goals.

**Revised presentation update:** user requested the earlier icon-card Home again. Home retains illustrated activity cards, gentle motion, and a simple journal link; no inline grid or automatic demo. History retains the journal grid: fixed dates, horizontally scrolling notes/activities, and selectable full-day details. Spent and redirected labels accompany color. Missing cells are unlogged; cells award no goal credit. Prototype rows use existing `reportingDay` values without finalizing period rules.

**Optional on-demand demo:** About offers the three-step sample walkthrough; Home opens directly to its icon-based design. Sample capture changes only walkthrough-local state. Skip/Finish closes the demo even if its preference write fails. No sample data is seeded into the actual journal.

Home uses labeled activity icons and a small journal illustration to reduce reading before capture. Brief entrance animation respects the system reduced-motion preference; it does not block activity selection or change the logging flow.

Presentation uses the user-selected warm journal direction: ivory surfaces, terracotta accents, readable ink-colored text, and serif headings. See [design references](design-references.md). Visual styling does not change the behavior or resolve the open rules below.

Planning update: Android-first React Native is approved. The user requested [generic screens/data modeling](screens-and-data-model.md) and [one implementation plan](superpowers/plans/2026-11-05-android-mvp.md), with core rules considered later. Use the current flows for the generic journey; do not infer unresolved production rules from demo behavior.

| Entry type | User meaning | Goal effect |
|---|---|---|
| Time spent | Time spent on a distraction pattern. | Never increases goal progress. |
| Time redirected | Time the user reports deliberately redirecting from that pattern. | Counts toward the current goal only when the user explicitly chooses the labeled goal action. |

Redirected time can be saved without a goal. A planned future redirection belongs in the converter, rather than recorded history. Goal progress represents user-reported redirected time; it does not verify that an activity occurred.

## 2. Core journey

Separate Mermaid source files for each use case are indexed in [flows/README.md](flows/README.md). They visualize these flows and inherit the same open decisions.

```mermaid
flowchart TD
    A[Open app] --> H[Home with editable starter presets]
    H --> T[Visible type: Time spent or Time redirected]
    T --> P[Tap preset]
    P --> D[Duration choices with clear save labels]
    D --> S[Tap duration to save immediately]
    D --> X[Optional: Add details or custom duration]
    X --> Y[Explicit Save]
    S --> C[Saved on home: Undo or Edit]
    Y --> C
    C --> H
    H --> R[Tap recent entry or open History]
    R --> E[Edit entry or delete with Undo]
    E --> O[Return to originating list and period]
    H --> G[Goal card: add or edit optional goal]
    G --> H
    H --> V[Time equivalent beside summary]
    V --> W[Explore amounts and assumptions]
    W --> H
```

## 3. First use: reach value before setup

1. Open directly to home with editable starter presets such as Scrolling, Gaming, Watching, and Shopping. Presets are examples, not claims about the user.
2. Show a short, nonblocking explanation: “Log an estimate. Choose what matters to you. Your entries stay on this device.” Keep the storage explanation available from a small information link on home.
3. Start with **Time spent** visibly selected. The user can switch to **Time redirected** before choosing a preset. Keep the selected type visible on the duration panel and save action; remember the last selected type for subsequent logs.
4. The user can log immediately without naming a preset, choosing a goal, setting a target, or entering spending or notes.
5. After the first successful log, offer a dismissible **Choose a goal** prompt with **Later**. Dismissing it leaves goal creation available on the goal card; do not repeat the prompt on every visit.

## 4. Home and routine logging

Home presents quick logging first, followed by a compact goal card, today's recent entries, and separate estimated totals for time spent and time redirected. History opens from a single clear action. Preset management sits beside presets; goal editing sits in the goal card.

### Routine path

1. Tap a preset tile under the currently selected entry type.
2. Tap **15 min**, **30 min**, or **1 hour** to save immediately with the current date/time. The panel explains that tapping a duration saves the entry.

Save labels preserve the entry's meaning, for example:

- Time spent: **Log 15 min spent scrolling**.
- Time redirected without goal credit: **Log 15 min redirected**.
- Time redirected with a goal selected: **Log 15 min toward Guitar**.

When a goal exists, the redirected panel visibly offers **Toward [goal]** or **Without goal credit**. Remember the last choice for convenience, but keep it visible on every save. Changing entry type or goal credit is an additional action beyond the two-tap routine target.

After successful saving, close the panel and show **Saved · Undo · Edit** on home. Update the relevant totals and goal progress once. Prevent repeated taps on the same save action from creating duplicate entries while saving. Do not block intentionally logging another entry afterward.

### Optional details

The duration panel includes **Custom duration** and **Add details**. Selecting either opens an editable form with an explicit Save action so duration selection does not save an unfinished form.

- Category/preset and duration are required; duration must be positive.
- Entry type and goal credit remain visible and editable.
- Estimated spending and a note are optional and collapsed during routine logging. Label spending as reported spending, never verified savings.
- Date/time defaults to now and can be changed for backdated entries; future entries are not recorded as completed history.
- Users can create a named preset inline. Saving the preset does not silently create an entry.
- Cancel closes an untouched panel. If a details form has unsaved changes, let the user keep editing or discard them deliberately.
- Invalid fields retain their values and show a specific correction. Failed saves retain the form and allow retry; show success only after the entry is saved.

## 5. Preset management

From the control beside presets, users can add a preset, rename it, edit its preferred/default duration, or remove it. The preferred duration is highlighted without automatically saving an entry.

Removing or renaming a preset preserves existing entry labels and totals. If no presets remain, home offers starter suggestions and **Add preset**, without requiring broader setup. A user may dismiss starter suggestions and create their own preset.

## 6. History and corrections

Today's recent entries are visible on home. Tapping one opens its editable details directly. Opening History defaults to the current week, with daily/weekly switching and previous/next period controls.

- Show separate spent and redirected totals, along with the selected date range and a concise estimate label. Distinguish goal-credited redirected time where applicable.
- Edit category, duration, type, date/time, spending, note, or goal credit; use explicit Save.
- Changing an entry to **Time spent** removes any goal credit. The form shows this effect before saving. Switching to **Time redirected** does not silently assign it to a goal.
- Editing duration/date updates the affected periods and any goal credit. Backdated entries appear under their recorded date.
- Delete a single entry immediately with a visible Undo action; restore its details and contribution if undone. Saved entries remain editable through History after their save confirmation disappears. Deleted entries require restoration before editing; finalize the Undo lifetime and recovery policy before implementation (see `future_improvements.md`).
- After editing or deleting, return to the originating home/history list and preserve its selected period.
- Deleting an entry preserves its preset. Deleting or undoing never creates additional credit.
- An empty period says **No entries recorded** and offers a logging action. A missed day or week creates no catch-up task or penalty.

## 7. One optional goal

Tap **Choose a goal** on the goal card, enter a label, and save. A time target is optional and lives under additional goal details. Without a target, show accumulated credited minutes/hours; with a target, also show progress toward it.

- No goal is required for either entry type, history, or converter exploration.
- Credit the full duration of an explicitly goal-linked redirected entry. Partial allocation and unallocated balances are deferred from MVP.
- Creating a goal does not retroactively credit earlier entries. Users may explicitly link an existing redirected entry through Edit.
- Rename a goal or change/remove its target without clearing history or accumulated credit. This edits the same goal; creating multiple goals or replacing it with a separate goal history is deferred.
- Users can remove goal credit from an entry through Edit without changing its redirected status.
- A goal total is derived from its currently linked redirected entries. It decreases when those entries are shortened, unlinked, changed to spent, or deleted.

## 8. Time reframing in context

Display a simple illustrative equivalent beside the relevant daily/weekly total. For spent time, label it as **Potential time equivalent**; for redirected time, label it as **Reported redirected time equivalent**. Do not require re-entry of a total already shown.

Tap **Explore** to open the converter prefilled with that exact amount and period. The user can change the amount, distinguish a total from a repeating daily amount, choose a comparison, and inspect/edit its assumptions. Show the period and a concise estimate label beside the result; keep detailed assumptions one tap away.

Converter exploration never creates a log or goal credit. Comparisons describe possibilities, with no promised books completed, workouts performed, or language fluency. Returning from Explore preserves the previous history period or home context.

## 9. Recovery, storage, and returning use

- Reopening restores saved presets, entries, the goal, and logging preferences on the same device.
- A failed save preserves input and offers retry. A failed edit/delete leaves the saved entry and totals consistent and reports the failure.
- Returning after a gap opens the regular home screen without setup repetition or a backlog to clear.
- Home's information link explains local-only storage and the absence of cloud backup/cross-device recovery.
- No account, permissions request, notification setup, or tutorial blocks the first log.

## 10. MVP coverage and review criteria

- A new user can log with starter presets before setup.
- An existing preset and visible entry type support a routine two-tap save from home.
- Users can customize presets, use custom durations, backdate entries, and add optional spending/notes.
- Users can distinguish time spent, time redirected, and goal-credited time.
- Users can review daily/weekly entries and edit/delete them with corresponding total updates.
- Users can create/edit one optional goal and explicitly credit redirected entries to it.
- Users can see contextual equivalents and explore custom calculations with visible assumptions.
- Cancellation, Undo, accidental repeated taps, empty states, and save failures have defined recovery paths.

These are design expectations for a prototype and usability review, not results already measured. See `app-improvements.md` for rationale and validation scenarios. Widgets, notifications, automated tracking, voice capture, multiple goals, sharing, XP, and punitive streaks remain outside MVP scope.

Final review findings, decisions to confirm before implementation, and later candidates are recorded in [future_improvements.md](future_improvements.md). The core journey is ready for prototyping; entry semantics, recovery details, period rules, and platform behavior still need the decisions listed there.


