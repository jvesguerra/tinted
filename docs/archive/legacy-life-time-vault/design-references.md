# Life Time-Vault: app design references

Researched: 2026-11-07. Status: **Approved:** the user selected the warm journal direction and requested implementation. Other reference ideas remain **Needs decision**.

## Selected direction and implementation

Visual refinement requested by the user: make Home easier to scan with icons and animation. Home now has original native line icons for the starter activities (a book for custom labels), a notebook-and-leaf illustration, shorter headings, icon-based secondary links, and brief staggered fade/rise entrances using the existing Reanimated dependency. Motion uses `ReduceMotion.System` and never loops. Controls keep text labels and accessible names; decorative art is excluded from screen-reader traversal. No storage or logging policy changed. Android rendering was inspected; reduced-motion and TalkBack device walkthroughs remain pending.

The user chose warm journal over the suggested quiet nature or clear utility alternatives. The prototype now uses warm ivory paper, terracotta accents, ink-colored body text, system serif headings, activity tiles, and journal-style History records. Shared controls live in `src/ui/journal.tsx`; forms retain their existing operations. No new dependency or illustration asset was added. This selection approves presentation only; core rules and the unfinished MVP remain unchanged. TypeScript and 12 existing tests pass. Android Home was visually inspected; full accessibility and journey acceptance remain outstanding. Full lint still reports a pre-existing provider effect error.

## Recommendation

Start with **Daylio's quick capture, Loop's simple record review, and aTimeLogger's activity grid**. For visual character, consider a restrained nature palette inspired by Forest, with the approachable presentation of Headspace. Keep Life Time-Vault's own identity and language.

This recommendation serves the existing product: fast manual estimates, separate spent/redirected totals, one optional goal, and supportive reflection. The [design](superpowers/specs/2026-11-05-life-time-vault-design.md) and [user flows](user-flows.md) remain authoritative. Core rules remain postponed; references do not settle defaults, dates, Undo, goal credit, or conversion policies.

## Research limits

Sources below are official product pages, documentation, and the Loop repository. They provide product descriptions and linked promotional screenshots. No apps were installed or tested for this research; effectiveness, accessibility, and tap counts were not independently validated. Some linked images failed to load during research. Visual directions below are proposals, not exact measurements of current app typography, colors, or spacing. Marketing screenshots can differ from the installed Android version.

## 1. Daylio — strongest reference for quick capture

**Sources:** [Official overview and screenshots](https://daylio.net/), [activity and mood statistics](https://daylio.net/faq/docs/daylio-faq/about/activity-and-mood-statistics/).

**Documented pattern:** Daylio describes a brief mood-and-activity entry flow, optional notes, list/calendar review, and customizable activity icons and themes. Its statistics connect back to logged records. These features make it relevant to a product where capture should precede analysis. [Source](https://daylio.net/)

**Study:** the selection steps, short labels, recognizable activity symbols, and distinction between recording and reviewing.

**Proposed adaptation:** use icon-plus-text presets for Scrolling, Gaming, Watching, and Shopping. Follow the selected activity with duration actions and collapsed optional details. Keep spent/redirected and goal-credit choices explicit; Daylio's advertised two-tap flow does not prove ours meets that target.

**Avoid importing:** mood scoring, achievements, reminders, advanced correlations, or a requirement to journal. Life Time-Vault is a time-estimate tool.

**Best fit:** Home, Quick log, Entry form.

## 2. Loop Habit Tracker — strongest reference for restrained Android utility

**Sources:** [Official site](https://loophabits.org/), [official repository and screenshots](https://github.com/iSoron/uhabits), [linked screenshot](https://loophabits.org/screenshots/1.png).

**Documented pattern:** Loop emphasizes a minimal interface, habit history, and progress statistics. Its repository describes a habit-strength score that can decline with missed repetitions. This is the Android app by Alinson S. Xavier, distinct from similarly named habit apps. [Source](https://github.com/iSoron/uhabits)

**Study:** the compact record overview, consistent category identity, and separation of the main list from deeper statistics.

**Proposed adaptation:** make History a readable dated list with a visible period and separate estimated totals. Put detailed information behind a deliberate action rather than filling Home with charts.

**Avoid importing:** declining habit scores, streak pressure, or treating a blank day as zero activity. An unlogged day is unknown; prior progress must remain intact.

**Best fit:** History, Preset manager, restrained overall layout.

## 3. aTimeLogger — strongest reference for activity selection

**Sources:** [Official Android Activities guide](https://atimelogger.pro/docs/android/activities.html), [linked activity-grid screenshot](https://atimelogger.pro/docs/android/images/activities-types-grid.webp).

**Documented pattern:** its usual mode presents activity types in a grid. Tapping an activity starts tracking; running activities appear above the grid. The guide also documents editing and optional comments. [Source](https://atimelogger.pro/docs/android/activities.html)

**Study:** recognizable activity shortcuts, the distinction between choosing an activity and inspecting records, and clear activity labels.

**Proposed adaptation:** use a small labeled preset grid with generous touch areas. A tap should lead into Life Time-Vault's estimate flow. Show the selected activity prominently so the person knows what they are saving.

**Avoid importing:** start/stop timers, multiple concurrent sessions, mode selectors, and automation. A timer-style display would imply measurement that Life Time-Vault does not perform.

**Best fit:** Home preset area, Quick log, preset organization.

## 4. Forest — strongest reference for a nature theme

**Source:** [Official site and product imagery](https://www.forestapp.cc/).

**Documented pattern:** Forest represents focus sessions as growing trees and accumulated sessions as a forest. Its site also describes withering a tree when a focus session is interrupted. [Source](https://www.forestapp.cc/)

**Study:** the tangible time metaphor and how a single visual motif gives the product a recognizable identity.

**Proposed adaptation:** a quiet sage/forest-green direction, warm neutral surfaces, and a small original illustration for an empty goal state. Keep time values readable and primary. A static illustration is sufficient; a growing world or reward system would expand scope.

**Avoid importing:** dying trees, punishments, coins, collections, app blocking, or a focus timer. Missing a log must never visually destroy earlier progress.

**Best fit:** palette exploration, optional goal card, empty states.

## 5. Headspace — strongest reference for warmth and approachability

**Source:** [Official app page and screen previews](https://www.headspace.com/app).

**Documented pattern:** the product page presents distinct guided-content areas and illustrated app previews. It is a broad wellness service, so its full navigation and feature set are much larger than this MVP. [Source](https://www.headspace.com/app)

**Study:** how illustration and plain headings can make a reflective tool feel welcoming rather than clinical.

**Proposed adaptation:** warm off-white surfaces, a restrained warm accent, short supportive sentences, and occasional original artwork. Use “Record an estimate” or “Choose where your time goes,” rather than language about failure or wasted days.

**Avoid importing:** a content feed, subscriptions, mandatory onboarding, AI coaching, or therapeutic claims. Do not copy its distinctive characters or branded artwork.

**Best fit:** overall voice, Information, welcoming empty states.

## 6. Bearable — secondary reference for organizing optional detail

**Source:** [Official overview and screen examples](https://bearable.app/).

**Documented pattern:** Bearable supports tracking multiple kinds of self-reported information and presents reports about patterns over time. Its page includes a Home preview and report examples. [Source](https://bearable.app/)

**Study:** how a record can hold several kinds of optional information without making every record identical.

**Proposed adaptation:** group optional note, date, and spending inputs under a clear details section. Keep the ordinary duration-save path short. This is a proposed layout principle, not a claim about Bearable's exact form behavior.

**Avoid importing:** symptom tracking, health interpretations, correlation claims, or a dashboard containing every possible metric.

**Best fit:** Entry details and clear grouping of secondary information.

## Theme directions to compare

All three are **Needs decision**. Color values are original candidate tokens, not sampled brand colors; contrast and states need testing before use.

| Direction | References | Candidate palette | Benefit | Tradeoff |
|---|---|---|---|---|
| Quiet nature — recommended starting point | Forest atmosphere + Loop restraint | Background `#F7F5EF`, surface `#FFFFFF`, text `#24392F`, primary `#245D48`, soft accent `#DCE8DD` | Calm, compatible with the existing prototype's colors, and easy to keep lightweight | Needs distinctive typography and icon treatment to avoid looking generic |
| Warm journal | Daylio capture + Headspace warmth | Background `#FFF8F0`, surface `#FFFFFF`, text `#302923`, primary `#8A442B`, soft accent `#F5DCC8` | Welcoming and personal | Too much illustration could slow capture or feel childish |
| Clear utility | Loop restraint + aTimeLogger selection | Background `#F5F7FA`, surface `#FFFFFF`, text `#202A36`, primary `#315D9B`, soft accent `#DFE8F5` | Strong emphasis on records and readable controls | Could feel like a work timesheet without supportive copy |

For any direction: distinguish spent and redirected with text and selected-state indicators as well as color. Reserve error red for actual errors. Use the Android system font initially, clear duration units, consistent spacing, and minimal motion. Validate large text, TalkBack, keyboard visibility, and ordinary Android Back behavior on-device.

## Suggested reference map for existing screens

| Existing screen | Primary reference | What to explore |
|---|---|---|
| Home | Daylio + aTimeLogger | Presets easy to recognize; logging above secondary analysis |
| Quick log / Entry | Daylio | Selected activity, clear duration actions, optional details |
| History | Loop | Readable records, visible day/week period, restrained summaries |
| Presets | Loop + aTimeLogger | Consistent labels/icons and an obvious Add action, including when empty |
| Optional goal | Forest atmosphere | One quiet card; accumulated minutes remain readable without a target |
| Explore | Life Time-Vault's existing flows | Amount, period, and assumptions visible together; none of these apps establishes our converter policy |
| Information / empty states | Headspace tone | Short reassuring copy matching actual storage behavior |

This map proposes visual emphasis within the [generic screen inventory](screens-and-data-model.md); it does not approve a new navigation system or change product behavior.

## How to use these references next

### User-provided paper journal reference

Status: **Revised / Approved:** user requested restoration of the earlier icon-card Home. The Home grid and automatic demo are removed; History keeps the fuller recorded-day journal and About keeps the optional sample walkthrough. Month/date rules, independent memories, grid painting, and intensity thresholds remain **Needs decision** or outside scope.

Source: [Instagram reel](https://www.instagram.com/reel/DfBausCBtbW/), plus the user's screenshot and local video `C:\Users\Bruu\Downloads\snapgram.io_tiq6rxyjo9y5.mp4`. The local video is about 171 seconds. Review covered sampled frames across the video and denser samples of the grid explanation, not a full audio transcription. The local file is not a repository asset or public deliverable.

**Observed:** a monthly paper spread places dated memories/highlights on the left. Adjacent habit columns align with the daily rows and contain colored squares. Other sections include prayer tracking, a sleep plot, and water intake. The visual appeal comes from a consistent grid, concise labels, and colored records accumulating across the month.

**Proposed adaptation:** explore a journal view with a date column, a short memory/note column, and activity columns with colored cells. On a phone, show a small period at a time, preserve date context during horizontal scrolling, and open a readable day's detail when selected. Small overview cells should not be the only way to enter or edit records. Show text/shape cues alongside color, and distinguish an unlogged day from zero minutes or a missed target.

**Boundaries:** presentation must derive from actual recorded estimates, keep spent and redirected distinct, and never give goal credit merely because a cell is colored. A standalone memory entry, binary habit completion, intensity thresholds, new reporting periods, and direct grid painting would add behavior that needs a decision; do not silently infer them from the reference. Multiple activity columns do not authorize multiple goals. Do not import prayer, sleep, hydration, streaks, or automatic tracking as new MVP features.

**Next visual choice:** compare an overview on Home with a fuller treatment in the existing History route. Keep the fast logging path available. No grid implementation or data-model change was made during this review.

### Next research steps

1. Review Daylio, Loop, and aTimeLogger first using the links above. Compare Android screens where available rather than treating a marketing website as the app layout.
2. Pick a theme direction, then prepare Home and Quick log mockups using the existing flows. Keep all sample durations and goal values explicitly provisional.
3. Compare the mockups for legible labels, discoverable capture, visible entry type, and easy correction. Include empty, storage-error, and large-text states.
4. Record the chosen direction as Approved only after user selection. Incorporate any accepted behavior change into both design and flows; follow the single implementation plan.

Use these apps for pattern study. Create original branding, icons, illustrations, and layouts rather than copying assets or importing unrelated features.
