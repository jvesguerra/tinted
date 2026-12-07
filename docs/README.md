# Color Your Day — Documentation

**Color Your Day** (repository: [`jvesguerra/tinted`](https://github.com/jvesguerra/tinted.git)) is a simple, local-first Android app (with web preview support) built with React Native, Expo, TypeScript, Expo Router, and SQLite. Users define their Life Areas, assign each area a color, and tap to color their day and week so one glance shows where their time really goes.

## Current Documents

| Document | Purpose | Status |
|---|---|---|
| [Project README](../README.md) | Repository overview, setup, and quick-start commands. | Active. |
| [Color Your Day Context & v1 Spec](color-your-day-context.md) | Product thesis, v1 scope (Steps 1–2: Life Areas + Day/Week color-blocking), onboarding, and technical architecture. | Active source of truth for v1. |
| [Implementation Handoff](../handoff.md) | Current implementation status, storage architecture, verification evidence, and local dev commands. | Up to date. |
| [Legacy Archive](archive/legacy-life-time-vault/) | Superseded *Life Time-Vault* journal specifications, user flows, Mermaid diagrams, and plans. | Archived for historical reference only. |

## v1 Scope Summary

- **In scope (v1):**
  - Guided 3-step onboarding (Welcome → Name Your Life Areas → Give Each Area a Color).
  - Simple Day coloring canvas (select an area brush, tap hour blocks to paint or clear).
  - One-glance Week color grid with area breakdown and supportive missing-color insight.
  - Life Areas management (add, rename, recolor, remove) persisted locally in SQLite on native and `localStorage` on web.
- **Deferred (Post-v1):**
  - Recurring non-negotiables (Step 3), First Hour guard (Step 4), energy templates (Step 5), Night Check (Step 6), Sunday Review (Step 7), external calendar sync, accounts, widgets, and notifications.

## Verification Commands

- `npm run eval` — Runs TypeScript typecheck, ESLint, 8 programmatic domain/persistence eval checks (`src/eval/evaluateApp.ts`), and all Jest test suites.
- `npm run eval:fast` — Runs the headless functional eval and end-to-end UI/restart/recovery suite (`src/eval/app.eval.test.tsx`).
