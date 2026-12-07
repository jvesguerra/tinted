# Android MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans for inline execution, or superpowers:subagent-driven-development if the user selects delegation. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Android-first Life Time-Vault MVP, starting with generic screens and local foundations and completing real logging after the postponed core rules are decided.

**Architecture:** React Native screens use injected repositories and small domain functions. SQLite stores local records; summaries are derived from entries. An isolated in-memory demo adapter enables the screen journey before policy-dependent persistence is implemented.

**Tech Stack:** React Native; TypeScript; Expo, Expo Router and `expo-sqlite` as planning defaults; npm; Jest with `jest-expo` and React Native Testing Library for behavior checks. Android local development build; EAS is optional.

**Spec:** [Product design](../specs/2026-11-05-life-time-vault-design.md), [user flows](../../user-flows.md), [generic screens/model](../../screens-and-data-model.md), and [tech stack](../../tech-stack.md). Read all four before execution.

## Global Constraints

- Platform approved by the user: Android first, React Native. Supporting tools are implementation defaults, not separately confirmed product decisions.
- “Phase 1 data stays on the device unless a later phase explicitly adds sync with clear user control.”
- “Estimates are honest: user-entered and preset durations are estimates, never presented as device-measured facts.”
- “No shame loops: no lost progress, punitive streak resets, or claims that rest is wasted time.”
- “No account, permissions request, notification setup, or tutorial blocks the first log.”
- Existing excluded scope: widgets, notifications, AI/voice parsing, Screen Time access, cloud accounts/sync, sharing, XP, multiple goals and partial allocation.
- Two taps is the routine target only when visible entry type and goal-credit choices already match intent.
- Core rules are postponed at the user's request. Tasks 1-4 can proceed without resolving them. Task 5 records decisions before Tasks 6-8 implement affected behavior. This plan is written now; no application implementation is authorized merely by creating it.
- Do not publish, provision cloud services, introduce telemetry, or assume paid services. Use local builds and explicitly labeled demo data initially.

## Review Focus

1. Restart after deleting every preset must keep the list empty rather than re-seed it: Task 2 integration check.
2. Storage failures and repeated taps must not create success messages or duplicate records: Tasks 3 and 6 behavior checks.
3. A spent entry must never earn goal credit, including after changing types or undoing deletion: Tasks 6 and 7 checks.
4. Backdated entries and converter projections must preserve the selected date range and basis: Tasks 6 and 7 policy checks after Task 5.
5. Dirty-form cancellation, Android Back, missing entries, and keyboard/large-text use must remain navigable: Tasks 4 and 8 device review.

## Execution order and readiness

| Stage | Tasks | Deliverable | Dependency |
|---|---|---|---|
| Foundation | 1-3 | Android shell, local preset storage and management. | No postponed core-rule decisions needed. |
| Generic journey | 4 | Navigable screens using isolated demo records. | Generic design; demo behavior explicitly provisional. |
| Rules checkpoint | 5 | Accepted policy choices and final entry schema/contracts. | User chooses core rules later. |
| Working MVP | 6-7 | Durable logging, history, corrections, goals and converter. | Task 5 for affected behavior. |
| Review build | 8 | Verified local Android build and documented limitations. | Working MVP and acceptance cases. |

## File map

All application paths below will be new. Keep the existing documentation and `AGENTS.md` in place.

| Files | Responsibility |
|---|---|
| `package.json`, `package-lock.json`, `app.config.ts`, `tsconfig.json`, `jest.config.js`, `eas.json` only if used | Build/runtime configuration, pinned compatible packages and check scripts. |
| `src/app/_layout.tsx`, `src/app/index.tsx`, `src/app/log.tsx`, `src/app/entry.tsx`, `src/app/history.tsx`, `src/app/presets.tsx`, `src/app/preset.tsx`, `src/app/goal.tsx`, `src/app/explore.tsx`, `src/app/information.tsx` | Thin Expo Router screens; delegate feature behavior. |
| `src/ui/Screen.tsx`, `src/ui/Field.tsx`, `src/ui/Feedback.tsx` | Reusable layout, accessible fields and visible save/error feedback. |
| `src/domain/types.ts`, `src/domain/coreRules.ts` after Task 5 | Shared records/result types, accepted validation and period policy. |
| `src/data/AppDataProvider.tsx`, `src/data/contracts.ts`, `src/data/demo.ts` | Injected data source, repository interfaces and isolated demo adapter. |
| `src/data/database.ts`, `src/data/migrations.ts`, `src/data/bootstrap.ts` | Open database, transactional versioned migrations and one-time starter setup. |
| `src/features/presets/{repository.ts,PresetList.tsx,PresetForm.tsx}` | Preset CRUD and forms. |
| `src/features/entries/{repository.ts,entryService.ts,EntryForm.tsx,QuickLog.tsx,HistoryList.tsx}` | Durable entry operations, recovery and logging/history interactions. |
| `src/features/goals/{repository.ts,GoalCard.tsx,GoalForm.tsx}` | One-goal persistence and interaction. |
| `src/features/summary/selectors.ts`, `src/features/converter/{calculate.ts,ConverterForm.tsx}` | Derived totals and explicit illustrative calculations. |
| Co-located `*.test.ts` / `*.test.tsx`, `docs/android-validation.md` at Task 8 | Meaningful behavior checks and observed device/build results. |

Use plain React Native styling first. No separate state library or backend is required for this scope.

## Task 1: Android shell and navigation

**Files:** Configuration files above, `src/app/_layout.tsx`, `src/app/index.tsx`, `src/ui/Screen.tsx`, `src/app/information.tsx`.

**Interfaces:** Produces `Screen({ children }: { children: React.ReactNode }): React.ReactElement` and a Home route `/`. No persistence or core-rule policy is consumed.

- [ ] **Step 1:** Check Node LTS, npm, JDK/Android SDK and an emulator/device. Recheck [Expo project setup](https://docs.expo.dev/get-started/create-a-project/) for the supported SDK, scaffold in an empty staging directory, and bring generated files into the repo without overwriting docs. Record exact versions and commit the lockfile; do not guess a React Native/Expo version combination.
- [ ] **Step 2:** Add compatible packages with `npx expo install expo-router expo-sqlite expo-dev-client`. Add Jest/`jest-expo` and React Native Testing Library following the [Expo test guide](https://docs.expo.dev/develop/unit-testing/). Define `typecheck` as `tsc --noEmit`, `test` as `jest`, and use the template's lint setup.
- [ ] **Step 3:** Implement a Home shell and Information route with estimate/local-storage copy, safe-area handling, readable text, and ordinary Android Back navigation. Do not request accounts or permissions.
- [ ] **Step 4:** Run `npm run typecheck`, `npm run lint`, and `npx expo-doctor`; resolve compatibility findings. Run `npx expo run:android` and observe Home opening on Android and returning from Information. These are setup checks; no snapshot-only test is needed.
- [ ] **Step 5:** Record the scaffold/package choices in `docs/tech-stack.md`. If a Git repository is available, commit this coherent stage; otherwise leave files reviewable and report that Git is not initialized.

## Task 2: Local database and initialization

**Files:** `src/domain/types.ts`, `src/data/{contracts.ts,database.ts,migrations.ts,bootstrap.ts,AppDataProvider.tsx}`, `src/features/presets/repository.ts`, related storage checks.

**Interfaces:** Define `Result<T>` from the generic model; `Preset = { id: string; label: string; preferredDurationMinutes: number | null; createdAt: string; updatedAt: string }`; `PresetInput = { label: string; preferredDurationMinutes: number | null }`. Produce `openDatabase(): Promise<SQLiteDatabase>`, `bootstrap(db: SQLiteDatabase): Promise<Result<void>>`, and `PresetRepository` with `list(): Promise<Result<Preset[]>>`, `create(input: PresetInput): Promise<Result<Preset>>`, `update(id: string, input: PresetInput): Promise<Result<Preset>>`, `remove(id: string): Promise<Result<void>>`. Inject the repository through `AppDataProvider`; screens do not import SQL.

- [ ] **Step 1:** Define those contracts and implement a versioned, transactional initial schema for presets and an initialization marker. Seed Scrolling, Gaming, Watching and Shopping once, within the successful bootstrap transaction. Do not create final entry/spending/recovery tables yet.
- [ ] **Step 2:** Add native integration checks that assert first bootstrap yields four starters, repeated bootstrap keeps their IDs, and deleting all presets then bootstrapping yields `[]`. Inject a transaction failure during initial setup and assert neither a completed initialization marker nor partial starters remain.
- [ ] **Step 3:** Execute the checks on Android SQLite; repeat after reopening the database. An in-memory JavaScript mock is insufficient evidence of SQLite migration/transaction behavior. Capture expected/actual record counts in the development notes.
- [ ] **Step 4:** Wire boot loading/failure/retry into the provider. Retry must not erase stored records or seed duplicates. Verify Home becomes available after successful setup, including an intentionally empty preset collection.
- [ ] **Step 5:** Run typecheck and relevant checks; commit the stage if Git is available.

## Task 3: Preset management

**Files:** Preset feature components, `src/app/presets.tsx`, `src/app/preset.tsx`, co-located behavior tests, `src/ui/{Field.tsx,Feedback.tsx}`.

**Interfaces:** Consumes `PresetRepository`. Produces `PresetList` and `PresetForm`; route `/preset` accepts an optional string `id`. A created preset returns its ID to the originating screen without writing an entry.

- [ ] **Step 1:** Write behavior tests with a controllable fake repository. Assert rejected saves retain typed text, pending save disables repeated submission, and explicit Save calls `create` once. Assert creating a preset never calls an entry writer and an empty list exposes Add preset.
- [ ] **Step 2:** Run `npm test -- --runInBand src/features/presets`; expect failures for the missing interactions before implementation.
- [ ] **Step 3:** Implement list/create/rename/preferred-duration/remove, visible loading/error states, and cancellation. Keep duration optional; apply only already accepted basic positive-duration/nonempty-label validation. Do not choose unresolved maximum lengths, precision, duplicate-name policy or preferred-button ordering.
- [ ] **Step 4:** Run the focused tests and typecheck. On Android, save a custom preset, restart, edit it and remove it. Confirm preset removal will use nullable entry references and label snapshots when entry tables are added in Task 6.
- [ ] **Step 5:** Commit the stage if Git is available.

## Task 4: Generic screen journey with isolated demo records

**Discoverability refinement:** visible top-bar Journal link opens Colored journal; empty History offers explicitly labeled sample colors without inserting records. Keep the restored icon-card Home and all postponed policies unchanged.

**Latest visual revision:** user requested the previous icon-card Home again. Restored illustrated header, activity icons, entrance motion, and simple journal link; removed automatic Home demo and inline Home grid. History grid and About demo remain. Typecheck, targeted Home ESLint, and 6 suites/16 tests passed. This supersedes the earlier Home preview/first-open demo placement below; core rules stay postponed.

**2026-11-07 approved journal/demo amendment:** user chose Home preview + fuller History grid and an initial demo. Implemented a derived recorded-day grid, note-based memories, separate spent/redirected cell estimates, day selection, and isolated three-step sample walkthrough. Store only dismissal in existing metadata and allow About replay. No final month/date rules, independent memories, goal credit changes, or durable entry tables. Typecheck, targeted lint, and 6 suites/16 tests pass. Android verified the initial demo, dismissal flag in native SQLite, and no repeat after process restart. Full grid navigation, large-text/TalkBack, and all original Task 4 acceptance remain outstanding until separately checked.

**Home visual refinement:** user requested less text, icons, and animation. Add native activity icons, an original journal illustration, and short Reanimated entrances with `ReduceMotion.System`; retain labels and navigation, avoid loops and new data policies. Android layout and activity navigation require inspection; full reduced-motion and screen-reader checks remain part of unfinished device acceptance.

**2026-11-07 visual amendment:** User selected and authorized the warm journal theme. Apply shared ivory/terracotta styling, serif headings, activity tiles, and journal-style records to the existing routes, preserving demo behavior and postponed policies. Verify TypeScript, existing tests, lint, and Android rendering. Initial Home screenshot inspection passed; full Task 4 acceptance remains outstanding. Full lint currently reports `react-hooks/set-state-in-effect` in the existing provider.

**Files:** Remaining routes, `src/data/demo.ts`, initial `EntryForm`, `QuickLog`, `HistoryList`, `GoalCard`, `GoalForm`, `ConverterForm` and feature type declarations.

**Interfaces:** Consume the generic screen/model document. Produce navigable routes from its screen map. Demo entry/goal types mirror the conceptual fields only; final durable contracts are set in Task 5. Keep real presets in their own database adapter; a clearly selected demo mode must use demo presets as well, without mixing fixture entries with real records.

- [ ] **Step 1:** Implement an isolated in-memory demo adapter with labeled sample entries and one sample goal. Display **Demo data - not saved** persistently. Demo state resets deliberately; never seed demo entries/goals into SQLite or claim restart persistence for them.
- [ ] **Step 2:** Build neutral generic Home, quick-log panel, entry form, History, Goal and Explore screens. Keep optional details collapsed and goal/target optional. Add demo loading, empty, invalid and failed-save states via a development-only scenario control.
- [ ] **Step 3:** Write navigation behavior checks: cancel an unchanged form returns to the origin; discard keeps saved data untouched; keep-editing retains draft text; opening an unknown entry ID shows a recoverable missing-entry state. Return from History editing preserves the selected period.
- [ ] **Step 4:** Run the focused navigation checks, typecheck, and an Android walkthrough. Cover all 18 diagram entry points as applicable using demo state; label unresolved policy behavior as provisional rather than presenting it as accepted.
- [ ] **Step 5:** Review layout with keyboard visible, large text and TalkBack; record issues for correction. Commit the generic journey if Git is available. At this point the app is a demo shell, not the completed MVP.

## Task 5: Core-rule checkpoint, when the user returns to it

**Files:** Authoritative design/flows, relevant Mermaid files, `docs/future_improvements.md`, `docs/screens-and-data-model.md`, this plan's remaining task interfaces, `src/domain/{types.ts,coreRules.ts}`.

**Interfaces:** Consumes the existing decision register. Produces accepted definitions for `Entry`, `EntryDraft`, `EntryPatch`, `Goal`, `GoalInput`, `Preferences`, `DateRange`, `Summary`, `RecoveryAction`, `ConversionInput` and `ConversionResult` in `types.ts`. Define `validateEntry(draft: EntryDraft): string[]`, `reportingDay(reportedAt: string): string`, `rangeFor(anchorDay: string, view: 'day' | 'week'): DateRange` and `calculateEquivalent(input: ConversionInput): ConversionResult` only after inputs, periods and assumptions are accepted.

- [ ] **Step 1:** Resume decisions only when the user is ready: entry interpretation, remembered defaults, goal credit, Undo lifecycle, reporting date/time and week boundaries, duration limits, spending/currency, target lifecycle, comparison formulas and local recovery expectations. Keep widgets and cloud services deferred unless scope explicitly changes.
- [ ] **Step 2:** Record concrete accepted examples with expected records/totals, including a type change, backdate across a week, deletion/reversal, unlinked redirected entry, and total-versus-daily projection. Update design, flows and diagrams together.
- [ ] **Step 3:** Finalize the generic model into exact durable types, SQL constraints, migration strategy and public repository signatures. Record chosen numeric defaults in the spec and reference them in this plan; do not leave fixture values as implicit production policy.
- [ ] **Step 4:** Write focused domain tests from those examples, using literal accepted inputs and expected outputs. Run `npm test -- --runInBand src/domain` and confirm they fail for the unimplemented functions, then implement accepted pure policies and rerun to pass.
- [ ] **Step 5:** Mark only decided items Approved. The checkpoint is satisfied when concrete accepted rules and matching tests exist; time elapsed, a polished demo, or this plan's creation does not satisfy it. Commit the decision set if Git is available.

## Task 6: Durable logging, history, editing and recovery

**Files:** Entry feature files, `src/features/summary/selectors.ts`, entry migrations, provider, `src/app/{index.tsx,log.tsx,entry.tsx,history.tsx}`, focused tests.

**Interfaces:** After Task 5, add `EntryRepository` methods `create(draft: EntryDraft): Promise<Result<Entry>>`, `update(id: string, patch: EntryPatch): Promise<Result<Entry>>`, `get(id: string): Promise<Result<Entry | null>>`, `list(range: DateRange): Promise<Result<Entry[]>>`, `delete(id: string): Promise<Result<RecoveryAction>>`, and `undo(action: RecoveryAction): Promise<Result<void>>`. Implement `summarize(entries: Entry[]): Summary` and an entry service enforcing accepted validation/recovery rules. Finalize create/edit types in Task 5; use the same types here, not screen-specific duplicates.

- [ ] **Step 1:** Add literal-example tests from Task 5 for spent entries with zero credit, explicit redirected credit, type changes clearing credit, preserved label snapshots after preset removal, backdated period movement, deletion and reversal restoring exactly the original contribution.
- [ ] **Step 2:** Run the entry/domain/summary focused tests and observe expected failures. Implement the migration, repository and service using local transactions and accepted schema constraints. Keep totals derived rather than increment-only stored counters.
- [ ] **Step 3:** Connect real Home/quick-log/entry/history screens to the durable adapter. Add tests asserting rapid double-save invokes one write, a rejected save keeps the draft and shows no success, and editing/deleting failures preserve saved values and totals. Keep successful save, Undo and Edit visibly available under the accepted policy.
- [ ] **Step 4:** Run focused behavior tests and Android SQLite integration checks. Log real test entries in airplane mode, force-close/reopen, edit/backdate/delete/undo and verify the expected stored rows and separate totals. Check all entry-related Mermaid paths with real storage, not demo fixtures.
- [ ] **Step 5:** Ensure cleared/removed presets do not reappear after restart. Preserve origin and selected history period during corrections. Commit the stage if Git is available.

## Task 7: Durable optional goal, preferences and time converter

**Files:** Goal and converter feature files, preferences storage/migration, summary selectors, relevant routes and tests.

**Interfaces:** Consume Task 5's `Goal`, `GoalInput`, `Preferences`, `ConversionInput`, `ConversionResult` and Task 6's entries. Produce `GoalRepository.get(): Promise<Result<Goal | null>>`, `GoalRepository.save(input: GoalInput): Promise<Result<Goal>>`, `PreferencesRepository.get(): Promise<Result<Preferences>>`, `PreferencesRepository.save(value: Preferences): Promise<Result<void>>`, `goalMinutes(entries: Entry[], goalId: string): number`, and the accepted `calculateEquivalent` implementation.

- [ ] **Step 1:** Write tests asserting goal creation does not change old entries; only explicitly linked redirected entries count; reducing/unlinking/deleting an entry reduces goal progress; renaming a goal or editing its target preserves associations. Assert first-use prompts and remembered choices follow the accepted defaults after restart.
- [ ] **Step 2:** Write converter examples from Task 5 for zero input, invalid assumptions, explicit total/daily basis and the selected partial period. Assert Explore writes no entries or goal credit and opens with the exact selected total/range.
- [ ] **Step 3:** Run the focused tests to observe failures; implement local goal/preferences storage, derived progress, contextual equivalents and Explore. Enforce the single-goal constraint. Store no independent accumulating credit counter.
- [ ] **Step 4:** Rerun tests and typecheck. On Android confirm no-goal logging works, goal setup remains optional, edits preserve progress correctly, and reopening persists preferences without re-showing a dismissed invitation.
- [ ] **Step 5:** Commit the stage if Git is available.

## Task 8: Android review build and acceptance walkthrough

**Files:** `docs/android-validation.md`, relevant app/config fixes, index/decision status updates; `eas.json` only if EAS is deliberately chosen.

**Interfaces:** Consumes the real local app and all accepted rules. Produces a locally installable Android review build and an evidence record naming device/emulator, Android version, package versions, commands, passed scenarios and unresolved issues.

- [ ] **Step 1:** Run `npm run typecheck`, `npm run lint`, `npm test -- --runInBand`, and `npx expo-doctor`. Resolve relevant failures; avoid redundant reruns without new changes.
- [ ] **Step 2:** Produce a local Android build with `npx expo run:android`; confirm the app operates independently of a development server using an appropriate standalone release/review build as documented for the chosen Expo SDK. Do not count a Metro-dependent debug session as offline acceptance.
- [ ] **Step 3:** Walk all 18 Mermaid use cases on Android. Cover airplane mode/relaunch, save failure, duplicate submission, no presets, no goal, missing/deleted entries, selected-period preservation, Android Back, TalkBack, keyboard and large text. Run native SQLite migration checks against populated data and confirm failed migrations do not destroy it.
- [ ] **Step 4:** Confirm demo controls/data cannot appear in the review build and no personal entry contents are transmitted. Verify all previously deferred features remain outside the build. Record results and known limitations in `docs/android-validation.md`; prototype/observation tasks are not automatically marked user-validated by developer checks.
- [ ] **Step 5:** Update documentation status, link the evidence record from the index, and commit if Git is available. A review build is the deliverable; public Play distribution remains a separate authorized action.

## Completion and handoff

Documentation self-review: scope is mapped as follows. Presets and empty initialization belong to Tasks 2-3; all generic screens and cancellation/navigation belong to Task 4; real entry CRUD/history/recovery belong to Task 6; goal/preferences/converter belong to Task 7; cross-cutting Android persistence/accessibility acceptance belongs to Task 8. All 18 diagram use cases are covered across those tasks. Unknown numeric/period/recovery rules are deliberately assigned to Task 5, not invented as final requirements. Final entry-related interface shapes and policy-specific test literals must be added there before their dependent tasks execute.

Tasks 1-4 produce foundations and a clearly labeled generic demo. Completing the working MVP requires Task 5 decisions followed by Tasks 6-8; do not report the demo as complete production behavior. This is the one plan to follow, amended in place after decisions rather than supplemented by competing plans.

No tasks have been executed by creating this document. Native inline execution is the suggested approach; delegation is an option only if selected by the user. Review this plan before starting application work.
