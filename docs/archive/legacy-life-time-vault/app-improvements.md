# App Improvements: Reduce MVP Usage Friction

These recommendations came from reviewing `user-flows.md` against `superpowers/specs/2026-11-05-life-time-vault-design.md`. They are now incorporated into the flow specification; implementation evidence is in the [handoff](../handoff.md) and usability validation remains pending.

## Approved journal split and optional demo (2026-11-07)

**Superseding revision:** user preferred the earlier icon-card Home and requested its restoration. Home now opens directly to illustrated activity cards and a simple journal link. The fuller grid remains in History and the sample walkthrough is on demand from About, with no automatic introduction. The initial arrangement below records the earlier rationale, not the current Home behavior.

The user selected a small Home preview with the fuller colored journal grid in History, keeping quick capture accessible while giving recorded days a visual overview. Memories derive from entry notes, and text labels distinguish spent from redirected estimates alongside color. The prototype uses recorded days only; final month/date rules remain postponed.

The user also requested a small initial demo. An inline three-step sample walkthrough can be skipped immediately, remembers dismissal locally, and is replayable from About. Samples never create journal records or goal credit. Its usability benefit remains a hypothesis; developer checks are not observed-user validation.

Status: **Approved** as documentation direction. These entries explain rationale; the [design](superpowers/specs/2026-11-05-life-time-vault-design.md) and [user flows](user-flows.md) define behavior. Exact open decisions are tracked in [future improvements](future_improvements.md).

## Prioritized improvements

| Priority | Friction observed | Adopted change | Expected benefit |
|---|---|---|---|
| 1 | Mandatory preset and goal setup delays the first useful action. | Start on home with editable starter presets. Offer goal creation after the first log, with Later. | Users experience value before configuration. |
| 2 | Log time → choose category → duration → save adds navigation to every entry. | Put presets on home; tapping a preset then a duration saves. Keep entry meaning visible. | Routine logging targets two taps from home. |
| 3 | Allocating already-spent distraction time to a goal creates misleading progress and extra work. | Use explicit Time spent and Time redirected types. Goal credit is chosen within the redirected save action. | Users understand what progress represents without a separate allocation screen. |
| 4 | Notes and spending create repeated optional decisions. | Collapse them under Add details; support adding them later through Edit. | Routine capture needs only preset and duration. |
| 5 | A standalone converter asks users to enter totals the app already knows. | Show equivalents beside summaries and prefill Explore from the selected total/period. | Users see the payoff without repeating data entry. |
| 6 | Six equal home destinations compete for attention. | Lead with preset logging; follow with a compact goal card and recent entries. Place management controls beside their content. | The primary action is easier to find. |
| 7 | Goal targets and partial allocation introduce bookkeeping. | Make the goal and target optional. Credit the whole duration of an explicitly linked redirected entry; defer partial allocation. | Progress remains understandable with less setup. |
| 8 | Fast saving can create mistakes or duplicate entries. | Provide Saved · Undo · Edit, prevent repeated saves during a pending action, and preserve failed form input. | Speed remains recoverable and trustworthy. |
| 9 | Reviewing requires navigating and choosing a period before seeing data. | Show recent entries on home; default History to the current week and open entries directly in Edit. | Review and correction take fewer steps. |
| 10 | Returning after a gap could feel like another task. | Restore normal home, preserve preferences, and avoid catch-up demands or lost progress. | Resuming requires no recovery ritual. |

## Canonical behavior

The accepted interaction rules live in [user flows](user-flows.md): entry meaning, routine logging, optional details, goal credit, and contextual conversions. Update those flows and the design when a recommendation is accepted; this document preserves why the change was made.

## Prototype validation scenarios

| Scenario | What to observe |
|---|---|
| First launch: record 15 minutes scrolling. | Can the person finish without setup or instructions? Do they understand when the duration tap saves? |
| Repeat the same routine entry. | Can they use two taps from home with the correct type already selected? |
| Record redirected time toward a goal. | Can they explain the difference between spent, redirected, and credited time? |
| Log without a goal, then create one. | Is Later easy to find? Do they understand that prior entries are not automatically credited? |
| Add a note/spending estimate or log yesterday's activity. | Are details discoverable without slowing the normal path? |
| Tap the save action twice or correct the wrong duration. | Is there one entry, and can the person use Undo or Edit successfully? |
| Review a week and change an entry's type/duration. | Are date range, separate totals, and resulting goal progress understandable? |
| Explore a time equivalent. | Can the person inspect the assumption and distinguish a total from a recurring projection? |
| Return after a missed week or retry a failed save. | Can they resume without a backlog, repeated setup, or lost input? |

Record time to first log, routine tap count, setup abandonment, correction success, and misunderstandings about goal credit. Treat two taps as a design target; establish other numeric targets after a pilot baseline. Keep any research/measurement proportionate and avoid transmitting personal entry content.

## Scope and status

The documentation changes are adopted in `user-flows.md`, with corresponding rules in `superpowers/specs/2026-11-05-life-time-vault-design.md`. Their expected benefits remain hypotheses until tested with users. Platform choice, backup expectations, and motivating conversion examples remain open product questions. Automation and gamification stay in later phases.


