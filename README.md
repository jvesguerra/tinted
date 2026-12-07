# Color Your Day (`tinted`)

**Color Your Day** is a simple, local-first Android and web-previewable app built with React Native (Expo, TypeScript, Expo Router, SQLite). Define your Life Areas, give each area a distinct color, and tap hourly blocks to color your day and week so one glance shows where your time really goes.

## Features (v1)

- **3-Step Onboarding:** Welcome preview, name/customize your Life Areas, and choose an accessible color for each area (replayable anytime from **Areas**).
- **Day Coloring Canvas:** Compact Mon–Sun dot strip, `< Today >` navigation, sticky Life Area color brush bar (+ **Erase**), proportional daily summary bar, and one-tap painting/clearing for hourly slots (`6 AM` – `11 PM`).
- **One-Glance Week View:** Side-by-side 7-day color grid, per-area weekly hour breakdown, and a supportive **Not on your week yet** highlight for missing colors.
- **Local-First Storage:** Persisted locally in SQLite (`color-your-day.db`) on Android/native and `localStorage` (`color_your_day_v1`) on web—no accounts or cloud sync required.

## Getting Started

```powershell
npm install
npm start          # Start Expo Metro dev server
npm run web        # Preview in browser
npm run android    # Build & run on Android
```

## Verification

```powershell
npm run eval       # Typecheck + ESLint + 8/8 functional eval invariants + all Jest suites
npm run eval:fast  # Quick functional eval + end-to-end UI/restart/recovery tests
```

## Documentation

- [Documentation Index](docs/README.md)
- [Product Context & v1 Specification](docs/color-your-day-context.md)
- [Implementation Handoff](handoff.md)
- [Legacy Archive](docs/archive/legacy-life-time-vault/)
