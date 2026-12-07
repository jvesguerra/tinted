# Color Your Day — Product Context & v1 Specification

> **Status:** Approved v1 direction (Steps 1–2 strictly: Life Areas + Color-blocking a Day/Week, with guided onboarding and a minimal day-coloring UI). Legacy *Life Time-Vault* journal documents are preserved in [archive/legacy-life-time-vault/](archive/legacy-life-time-vault/).

## 1. Product Vision

**Color Your Day** is a simple, visual, local-first Android app for seeing where your days and week actually go—without long journal entries, complex forms, or guilt-inducing streaks.

- **Core problem:** *"Your days are full, but your life isn't moving."* Busy from morning to night, while the things that actually matter keep getting pushed to "someday."
- **Core insight:** *"Your calendar shows what you really care about."*
- **Core visual:** *"One glance shows where your week really goes. A missing colour is an area you're neglecting."*
- **Core prerequisite:** *"You can't protect your time until you know what it's for."*

## 2. Source Material (Reference Screenshots)

Derived from the `focusedmind.co` Instagram carousel **"How To Organise Your Entire Life With One Calendar System."** (9 slides, Steps 01–07):

- **Included in v1 (Approved):**
  - **01 — Name Your Life Areas:** List the parts of life that matter right now (starter set: Work, Health, Relationships, Personal, Learning).
  - **02 — Give Each Area a Colour:** Assign a distinct, recognizable color to each area so a glance at the day or week immediately reveals balance and missing colors.
- **Deferred to later versions (Post-v1):**
  - **03 — Block Your Non-Negotiables First** (recurring weekly locked templates)
  - **04 — Guard Your First Hour** (dedicated morning focus block / protection rules)
  - **05 — Plan Your Day Around Your Energy** (energy-curve templates)
  - **06 — The 5-Minute Night Check** (evening preview ritual & reminders)
  - **07 — The Sunday Review** (structured weekly reflection questionnaire)
  - Cloud sync, external calendar sync, accounts, widgets, and push notifications.

## 3. v1 User Experience

### Onboarding (First Entry)
When a user opens the app for the first time, a calm, 3-step onboarding gets them coloring in under a minute:
1. **Welcome:** Introduces the core idea (*"Color your day. See what matters."* + visual week preview showing how a missing color stands out). Includes a quick *"Skip with defaults"* escape hatch.
2. **01 — Name Your Life Areas:** Pre-filled starter areas (`Work`, `Health`, `Relationships`, `Personal`, `Learning`) that the user can toggle, rename, or add to.
3. **02 — Give Each Area a Color:** Curated, high-contrast color swatches per area with a live mini day-bar preview. Tapping **"Start coloring my day"** saves the user's setup locally and opens Today.

Users can replay onboarding anytime from the **Areas** screen.

### Core App (Simple Day & Week Coloring)
- **Day View (Default):**
  - Compact 7-day strip (Mon–Sun) with tiny color dots under each day for quick switching, plus `< Today >` navigation.
  - Sticky **Color Brush Bar** at the top: one pill per Life Area (color dot + name) plus an **Erase** brush.
  - Clean **hourly timeline (`6 AM` – `11 PM`)**: tap any hour slot to paint it with the active area color. Tapping an already-painted slot with the same color clears it immediately—no modals or forms.
  - Subtle **Day Summary Bar**: proportional color strip + hours colored today.
- **Week View ("One Glance"):**
  - All 7 days of the active week rendered side-by-side as color columns. Tapping any day jumps directly to that day in Day View.
  - **Week Balance & Missing Color Insight:** Hours per area this week, plus a gentle, non-shaming callout for any life area not yet represented in the week.
- **Life Areas (`/areas`):**
  - Create, rename, recolor, or remove Life Areas at any time.
  - Replay onboarding and view local-only storage info.

## 4. Technical Architecture (Local-First Android + Web Preview)

- **Stack:** React Native (Expo), TypeScript, Expo Router, `expo-sqlite`, `react-native-reanimated` (respecting system reduced motion).
- **Platform Persistence (`src/data/`):**
  - **Native / Android (`createDefaultRepository.ts`, `database.ts`, `repository.ts`):** Local SQLite (`color-your-day.db`, schema version 1, `PRAGMA foreign_keys = ON`):
    - `app_metadata (key, value)` — onboarding state and initialization markers.
    - `life_areas (id, name, color, sort_order, created_at, updated_at)` — user's color-coded life areas.
    - `day_blocks (date_key, hour, area_id, updated_at)` — painted hourly blocks keyed by local `YYYY-MM-DD` and integer hour (`6..23`).
  - **Web Preview (`createDefaultRepository.web.ts`, `webRepository.ts`):** Browser `localStorage` fallback (`color_your_day_v1`) with an in-memory fallback when `window.localStorage` is unavailable, matching SQLite validation and cascade guardrails.
- **Verification (`src/eval/`):** `evaluateColorYourDay()` verifies 8 domain and persistence invariants across both SQLite and web `localStorage` repositories, paired with end-to-end UI, restart persistence, and storage recovery tests (`npm run eval`).
- **Design Language:** Clean, editorial high-contrast minimalism inspired by the reference slides—crisp white paper (`#FFFFFF`), soft warm surface (`#F7F7F5`), deep ink (`#111111`), subtle coral highlight (`#FAD4D4` / `#E53935`), and vivid, accessible area colors paired with text labels.
