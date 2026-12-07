# Generic Screens and Data Model

Status: **Approved direction:** Android-first React Native. **Proposed planning defaults:** Expo, Expo Router, TypeScript, and local SQLite. Screen organization and model shapes below are generic implementation starting points requested by the user; they are not final visual designs or final database migrations.

The [design](superpowers/specs/2026-11-05-life-time-vault-design.md) and [user flows](user-flows.md) define product behavior. Core-rule decisions remain **Needs decision**, deliberately postponed. Follow the [single implementation plan](superpowers/plans/2026-11-05-android-mvp.md).

## Screen map

**Revised presentation amendment:** user restored the illustrated icon-card Home with a simple journal link instead of an inline grid. History keeps the fuller fixed-date/scrolling-note-and-activity grid and day details. Memories derive from entry notes; current rows use existing reporting days only. The sample demo is available from About on demand, not automatically. Existing `journal_demo_dismissed_v1` metadata is retained; no entry schema or goal policy changes.

Use a simple stack with Home as the initial screen and History as a second destination. Forms can be presented as modal routes. Reuse one entry form for create/edit. No account or onboarding wizard blocks Home.

| Screen / route | Main content and actions | States |
|---|---|---|
| Home `/` | Visible spent/redirected choice, preset tiles, separate estimated totals, optional goal card, recent entries, History and information links. | Loading, new user with starter presets, populated, no presets, storage error. |
| Quick log `/log` | Selected preset, visible type/goal-credit choice, duration actions, Custom duration and Add details. | Ready, saving, retryable failure, cancel. |
| Entry form `/entry` | Create or edit using an optional `id`; category, duration, type, explicit goal choice, collapsed spending/note/date details. | Create, edit, invalid input, dirty/cancel confirmation, saving, failure, missing entry. |
| History `/history` | Day/week selection, date range, totals and entry list; tap to edit, contextual Explore. | Populated, empty period, loading, storage error. |
| Presets `/presets` | Existing presets, Add, rename, preferred duration, Remove. | Starter set, custom set, empty, saving/failure. |
| Preset form `/preset` | Optional `id` for edit; label and optional preferred duration. Return to manager or originating entry draft. | Create, edit, invalid, dirty, saving/failure. |
| Goal `/goal` | View or create the one goal; edit label and optional target. | No goal, no target, target set, saving/failure. |
| Explore `/explore` | Prefilled total/period, custom amount/basis, comparison and visible assumptions. | Prefilled, edited, invalid assumptions; no entry writes. |
| Information `/information` | Estimates, local storage, recovery limitations, current app version. | Static content matching actual platform behavior. |

Use standard React Native controls and neutral styling first. Keep labels accessible, support larger text, respect safe areas and keyboard layout, and retain list/period context after forms close. A visible banner identifies demo mode during the generic screen stage; demo data must never be inserted into the real database.

## Generic entities

These are conceptual records, not a final SQL schema. IDs are stable strings and references use IDs rather than labels. Use one local database, repositories for storage access, and no remote user/account entities in this MVP.

| Entity | Generic fields | Notes |
|---|---|---|
| Preset | `id`, `label`, `preferredDurationMinutes?`, `createdAt`, `updatedAt` | Removing one preserves historical entry labels; create starter presets only during successful initial database setup. |
| Entry | `id`, `presetId?`, `presetLabel`, `type`, `durationMinutes`, reported date/time, reporting day, `note?`, spending estimate?, `goalId?`, `createdAt`, `updatedAt` | `type` is spent or redirected. Snapshot the preset label; nullable preset reference allows preset removal. Final date, precision and spending representation wait for core decisions. |
| Goal | `id`, `label`, `targetMinutes?`, `createdAt`, `updatedAt` | At most one current goal. Goal replacement/removal lifecycle remains open. |
| Preferences | Stable singleton ID, first-use/prompt flags, last visible type, last explicit goal choice | Initial defaults and remembered behavior are finalized later. |
| Comparison assumptions | Label and minutes-per-activity assumptions, selected basis | Form state initially; persist only if the accepted converter rules require it. |
| Recovery state | Affected entry ID and enough original data to reverse the action | Storage, lifetime, and finalization depend on the unresolved Undo policy. |

```mermaid
erDiagram
    PRESET o|--o{ ENTRY : "source reference; label snapshot retained"
    GOAL o|--o{ ENTRY : "explicit full-duration credit"
    PRESET {
        string id PK
        string label
        number preferredDurationMinutes
    }
    ENTRY {
        string id PK
        string presetId FK
        string presetLabel
        string type
        number durationMinutes
        string goalId FK
    }
    GOAL {
        string id PK
        string label
        number targetMinutes
    }
```

The diagram shows record relationships; enforce the single-goal product limit in storage/services. Optional diagram attributes are described in the table above.

## Derived views and existing invariants

- Derive spent totals, redirected totals, and goal-credited minutes from current entries. Do not store independent increment-only counters that drift after edits or retries.
- Goal credit is a subset of redirected time, never an extra addition to total recorded time. Spent entries have no goal association.
- Changing or removing a preset preserves recorded labels; creating a goal does not change existing entries.
- Save, edit, delete, and reversal must preserve database consistency before showing success. Failures keep existing data and unsaved input recoverable.
- Reopening a successfully initialized empty preset list must not silently recreate starter presets.

## Development contracts

Define `Preset`, `Goal`, `Entry`, and `Preferences` in `src/domain/types.ts`, with draft/query types beside them. For the foundation stages, only `Preset` and basic initialization preferences are durable. Entry, goal and total examples use a separate in-memory demo adapter until their policy-dependent schema is settled.

Use `Result<T> = { ok: true; value: T } | { ok: false; message: string }` for user-facing repository operations. SQL stays in storage modules. Screens do not call SQL directly. Inject repositories so fixtures and a local database can use the same screen components without sharing data.

Final entry date/spending/recovery shapes, validation limits, summary period rules, and converter formulas must be agreed at Task 5 of the implementation plan, then recorded here and in the authoritative design/flows. Do not treat fixtures as approved defaults.
