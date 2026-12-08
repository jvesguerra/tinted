# Repository Guidance — Color Your Day

## Session Start Reminder

At the start of every new session, read [handoff.md](handoff.md) and briefly remind the user of any pending items, open verification checks, or deferred next steps before proceeding with the request (unless the user explicitly asks to skip it).

## Product Context

This repository contains **Color Your Day**, a simple, local-first Android app (React Native + Expo + TypeScript + Expo Router + SQLite) for coloring your day and week by Life Area.

Start with [docs/README.md](docs/README.md) and [docs/color-your-day-context.md](docs/color-your-day-context.md) for the active v1 specification, and [handoff.md](handoff.md) for current build and verification state.

## Scope & Product Principles

- **v1 scope is strictly Steps 1–2:**
  1. Name Your Life Areas
  2. Give Each Area a Color + simple Day/Week color-blocking
- **Good onboarding + ultra-simple daily UI:** First-time users get a clear, fast 3-step onboarding to name and color their life areas, then land in a frictionless tap-to-color Day/Week interface.
- **Post-v1 items stay deferred** unless explicitly requested: recurring non-negotiables (Step 3), guarded First Hour (Step 4), energy templates (Step 5), Night Check (Step 6), Sunday Review (Step 7), external calendar sync, accounts, cloud sync, widgets, and notifications.
- **Supportive, non-shaming tone:** Missing colors are framed gently as an opportunity to make room for what matters, never as failure or broken streaks.
- **Accessibility:** Always pair color with clear text labels and maintain comfortable touch targets (≥ 48px) and high text contrast.
- **Local-first dates:** Always compute `date_key` (`YYYY-MM-DD`) in the user's local timezone, never UTC slicing.
- **Personal user only:** Single personal user; no multi-role or marketplace workflows.

## Verification & Functional Eval

Run `npm run eval` after meaningful changes to cross-check TypeScript, ESLint, domain/persistence invariants (`evaluateColorYourDay()` in `src/eval/evaluateApp.ts`), and end-to-end UI + restart persistence flows (`src/eval/app.eval.test.tsx`). Use `npm run eval:fast` for quick iteration on functional flows.

## Legacy Reference

Superseded *Life Time-Vault* journal documents are archived in `docs/archive/legacy-life-time-vault/`. Do not reintroduce journal-era routes, spent/redirected logging, goals, or converters into the active app.
