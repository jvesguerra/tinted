# Tech Stack: Life Time-Vault

Recorded: 2026-11-05

Status: **Approved:** Android-first React Native, selected by the user. **Planning defaults:** Expo, TypeScript, Expo Router and local SQLite. These supporting choices are the proposed basis of the [single implementation plan](superpowers/plans/2026-11-05-android-mvp.md), not separately confirmed product decisions. Core rules are intentionally postponed. Widgets and cloud sync remain deferred. The [design](superpowers/specs/2026-11-05-life-time-vault-design.md) and [user flows](user-flows.md) remain the sources of truth for product behavior.

## Recommendation

Build a mobile-focused application with **React Native, Expo, and TypeScript**, targeting Android first and retaining a path to iOS. Save entries locally so logging and history do not depend on an account or network connection. Add optional cloud services only when their product scope is accepted.

| Layer | Recommended technology | Responsibility |
|---|---|---|
| Application interface | React Native + TypeScript | Preset logging, history, corrections, goal progress, and time equivalents. |
| Mobile tooling | Expo development builds | Development and native integration, including widget-related code. |
| Navigation | Expo Router | Navigation between app screens and future widget entry points. |
| Local database | SQLite through `expo-sqlite` | Persist presets, entries, goal data, and preferences on the device. |
| Android widgets | Kotlin + Jetpack Glance | Native home-screen display and actions, if accepted into scope. |
| Optional cloud services | Supabase Postgres + Auth | Future accounts, cloud backup, and cross-device access. |
| Android builds | Android Studio locally or Expo EAS Build | Produce installable Android builds. |
| Distribution | Direct test builds initially; Google Play for public Android distribution | Deliver the mobile application. |
| Supporting website | Next.js + TypeScript on Vercel | A future landing page or web companion, if needed. |

React Native allows most app work to remain in TypeScript while providing native mobile interface components. Expo supports custom native integrations through development builds. SQLite persists data across app restarts. See [React Native TypeScript](https://reactnative.dev/docs/typescript), [Expo custom native code](https://docs.expo.dev/workflow/customizing/), and [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/).

## Local logging and widget integration

The app should save locally before reporting success. History totals and goal progress derive from saved entries and their explicit goal associations. A future synchronization process should not block routine logging.

A native widget is a separate Android component. TypeScript screens alone do not supply a home-screen widget. Jetpack Glance provides Kotlin APIs for Android widgets; Expo Go cannot host arbitrary custom native code, so widget development requires a development build. See [Android widget overview](https://developer.android.com/develop/ui/views/appwidgets/overview) and [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/).

**Needs decision:** Prove how native widget actions and the React Native application will share durable records, enforce the same logging rules, and refresh displayed totals. Selecting `expo-sqlite` does not automatically provide that integration. A widget action must work with the main interface closed and reconcile correctly when it reopens.

## Vercel and Supabase

**Deferred:** Use Vercel for a supporting website when needed. The mobile application is delivered as an Android build. Vercel is not required to distribute that build.

**Deferred:** Use Supabase when optional accounts and cloud data become approved features. The current MVP remains local-only. Cloud storage would require updated privacy copy, account flows, and a guest-data migration policy. Supabase access should use per-user Row Level Security policies. See [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

Synchronization needs its own design for retries, offline edits, conflicts, deletion propagation, and account changes. A database connection alone does not define those behaviors.

## Previously considered alternative

**Deferred:** Kotlin + Jetpack Compose was considered for an Android-only application. The user has now selected Android-first React Native; do not reopen this choice during routine scaffolding. Kotlin may still be used for a later native widget component if needed.

React Native + Expo is the recommendation when iOS is a realistic next platform. Next.js + Capacitor remains an option when sharing a web interface is the primary requirement; mobile focus and native widget integration are the reasons to prefer the mobile stack here.

## Confirm before implementation

| Decision | Status | Proposed next action |
|---|---|---|
| Android first, React Native | Approved | Implement this direction; iOS is a possible later target. |
| Expo, TypeScript, Expo Router, SQLite | Needs decision | Planning defaults for the requested plan; verify versions during scaffolding. |
| Widget timing | Needs decision | Keep release widgets deferred under the current design, or explicitly amend the MVP scope. |
| Widget/storage feasibility experiment | Needs decision | Prototype one native action before committing to the widget architecture. |
| Local storage and recovery policy | Needs decision | Specify restart, uninstall, backup, and data-clearing expectations. |
| Framework/package versions | Needs decision | Choose compatible supported versions when scaffolding and record them in the implementation plan. |
| Cloud accounts, sync, and supporting website | Deferred | Revisit after core mobile usability is validated. |

The proposed widget experiment is: tap a clearly labeled **15 min redirected** action, persist exactly one local entry while the main app is closed, then open the app and verify the entry and correct goal credit. Also check offline operation and repeated taps. Use demo data and explicit entry semantics from the user flow. The experiment is proposed work; it has not been performed.

See [future improvements](future_improvements.md) for the broader decision register, [screens and data model](screens-and-data-model.md) for the generic structure, and the [single implementation plan](superpowers/plans/2026-11-05-android-mvp.md) for execution order. Core-rule decisions are deferred to its Task 5; foundations and labeled demo screens can precede that checkpoint.
