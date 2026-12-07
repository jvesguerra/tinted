# Mermaid use-case diagrams

These standalone `.mmd` files visualize the current [user flows](../user-flows.md). Open them in a Mermaid-compatible editor or renderer. Each file contains Mermaid source without Markdown fences.

The [design](../superpowers/specs/2026-11-05-life-time-vault-design.md) and user flows remain authoritative. Diagrams inherit their status: approved MVP direction with unresolved details marked in comments and nodes. Consult [future improvements](../future_improvements.md) before implementing those details. Diagram coverage does not mean implementation or usability validation is complete.

## Use-case index

| Use case | Diagram | User-flow section |
|---|---|---|
| First launch and optional setup | [01-first-use.mmd](01-first-use.mmd) | 3 |
| Quick-log time spent | [02-log-time-spent.mmd](02-log-time-spent.mmd) | 1, 4 |
| Quick-log redirected time | [03-log-time-redirected.mmd](03-log-time-redirected.mmd) | 1, 4, 7 |
| Custom duration, spending, note, or backdated entry | [04-log-with-details.mmd](04-log-with-details.mmd) | 4 |
| Cancel a panel or discard unsaved changes | [05-cancel-unsaved-entry.mmd](05-cancel-unsaved-entry.mmd) | 4 |
| Add a preset, including inline creation | [06-create-preset.mmd](06-create-preset.mmd) | 4, 5 |
| Rename a preset or change its preferred duration | [07-edit-preset.mmd](07-edit-preset.mmd) | 5 |
| Remove a preset | [08-remove-preset.mmd](08-remove-preset.mmd) | 5 |
| Review recent entries and daily/weekly history | [09-review-history.mmd](09-review-history.mmd) | 6 |
| Edit an existing entry and correct its type | [10-edit-entry.mmd](10-edit-entry.mmd) | 6 |
| Delete an entry and undo deletion | [11-delete-entry.mmd](11-delete-entry.mmd) | 6, 9 |
| Undo a newly saved log | [12-undo-saved-entry.mmd](12-undo-saved-entry.mmd) | 4, 9 |
| Create one optional goal | [13-create-goal.mmd](13-create-goal.mmd) | 3, 7 |
| View/rename a goal or change its optional target | [14-manage-goal.mmd](14-manage-goal.mmd) | 7 |
| Add/remove goal credit on an existing redirected entry | [15-change-goal-credit.mmd](15-change-goal-credit.mmd) | 6, 7 |
| Explore contextual time equivalents and assumptions | [16-explore-time-equivalents.mmd](16-explore-time-equivalents.mmd) | 8 |
| Reopen the app or return after a gap | [17-returning-use.mmd](17-returning-use.mmd) | 9 |
| Read local-storage information | [18-storage-information.mmd](18-storage-information.mmd) | 3, 9 |

## Reading and maintenance

- First-use opens directly to the restored icon-card Home; Information offers the optional sample demo on demand. History includes the journal link/full-grid split and day details. Prototype grids use existing recorded days; final period rules remain open.

- Routine quick logs target two taps from home when the visible type and goal-credit choice already match the user's intent. Changing those choices adds actions.
- Save/edit/delete branches show success only after a successful local change. Goal credit is always a subset of redirected time.
- A canceled form, converter calculation, or newly created preset does not create a log. A new goal does not retroactively credit old entries.
- Nodes labeled **Needs decision** identify existing open behavior; they do not choose an implementation default.
- Widgets, cloud accounts, synchronization, multiple goals, and other deferred features have no MVP use-case diagrams. The [tech-stack document](../tech-stack.md) records the proposed widget experiment separately.
- When changing accepted behavior, update the design, user flows, and corresponding diagram together. Keep this index current.
