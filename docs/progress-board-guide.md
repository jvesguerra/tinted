# How to Build a Reusable `progress.html` Ticket Board

A lightweight, single-file HTML/CSS/JS dashboard that gives any repository both:
1. **A holistic wide view** — overall progress bar, clickable KPIs, phase roadmap strip, and a left-to-right Kanban board + grouped list view.
2. **Single-ticket singularity** — a focused Ticket Inspector drawer for inspecting one ticket at a time (goal, interactive acceptance criteria, key files, clickable dependencies, status/priority controls, and local notes).

Because it is a single self-contained `.html` file with zero external dependencies, it works offline, opens directly in any browser, and lives right inside your repo alongside `README.md` and `handoff.md`.

---

## 1. Core Design Principles

- **Left-to-right workflow:** Columns progress from backlog/later on the left to completed work on the right:
  `Postponed (Last)` → `Planned` → `Next Up` → `In Progress` → `Done`
- **Progress bar readability:** Even though Kanban columns flow left-to-right toward `Done`, the top summary bar reverses the segment order so green (`Done`) fills naturally from the left.
- **Ticket-based granularity:** Every task has a unique ID (e.g., `CYD-001`, `PROJ-001`), a single clear goal, a concrete acceptance criteria checklist, related file paths, and explicit dependencies.
- **Safe `localStorage` persistence:** Edits (status changes, checked acceptance criteria, personal notes) are saved to `localStorage` under a unique project key and **merged** onto `DEFAULT_TICKETS` on load—so adding new tickets in code never wipes your saved progress.

---

## 2. Data Model

Every project's `progress.html` is driven by three arrays in the `<script>` tag:

### A. `PHASES` (Your project's high-level milestones)
```js
const PHASES = [
  { id: "P1", name: "Phase 1 · MVP Core", color: "var(--p1)", short: "MVP Core" },
  { id: "P2", name: "Phase 2 · Quality & Polish", color: "var(--p2)", short: "Polish" },
  { id: "P3", name: "Phase 3 · Feature Expansion", color: "var(--p3)", short: "Features" },
  { id: "P4", name: "Phase 4 · Backend & Sync", color: "var(--p4)", short: "Backend" },
  { id: "P5", name: "Phase 5 · Deployment & Release", color: "var(--p5)", short: "Deploy" }
];
```

### B. `STATUSES` (Left-to-right Kanban columns)
```js
const STATUSES = [
  { id: "postponed", label: "Postponed (Last)", color: "#64748b" },
  { id: "planned", label: "Planned", color: "#7c3aed" },
  { id: "next_up", label: "Next Up", color: "#d97706" },
  { id: "in_progress", label: "In Progress", color: "#2563eb" },
  { id: "done", label: "Done", color: "#16a34a" }
];
```

### C. `DEFAULT_TICKETS` (Ticket schema)
```js
{
  id: "PROJ-001",                  // Unique ticket ID
  phase: "P1",                     // Matches a PHASES id
  status: "next_up",               // Matches a STATUSES id
  priority: "P0",                  // P0 (Critical) | P1 (High) | P2 (Medium) | P3 (Later)
  size: "M",                       // S | M | L
  platform: "Web",                 // e.g. Web, Mobile, Backend, Shared
  title: "Short imperative ticket title",
  summary: "1–2 sentence description of the problem or goal.",
  files: ["src/example.ts"],       // Key files or directories touched
  dependencies: ["PROJ-000"],      // Clickable ticket IDs this depends on
  tags: ["auth", "mvp"],           // Searchable tags
  acceptance: [
    { text: "Concrete verifiable outcome 1", done: false },
    { text: "Concrete verifiable outcome 2", done: false }
  ],
  notes: ""                        // Optional default notes
}
```

---

## 3. UI Building Blocks

1. **Sticky Top Bar:** Project title, Board/List segmented view switcher, `Export JSON` (downloads current state), and `Reset` (clears `localStorage` back to `DEFAULT_TICKETS`).
2. **Holistic Summary Grid:**
   - **Overall Progress Card:** Percentage (`Done / Total`), multi-segment horizontal bar, and clickable KPI tiles that filter by status.
   - **Roadmap Phases Card:** Interactive phase chips with color dots, `done/total` counts, and mini progress bars.
3. **Filter Toolbar:** Live search (matches ID, title, summary, file paths, tags, notes), Status dropdown, Priority dropdown, and `Clear Filters`.
4. **Dual Views:**
   - **Board View:** 5-column horizontal Kanban where each card has a left border colored by its Phase, showing ID, priority pill, title, tags, and `✓ done/total` checklist progress. Supports **drag-and-drop** for both moving tickets between status categories and dragging category headers (`⋮⋮`) to reorder columns.
   - **List View:** Dense table grouped by Phase for fast scanning.
5. **Single-Ticket Inspector Drawer:**
   - Slides in from the right when clicking any card or table row.
   - Includes **Prev / Next** buttons + keyboard shortcuts (`←`, `→`, `Esc`).
   - Allows live editing of **Status**, **Priority**, **Acceptance Criteria checkboxes**, and **Notes** (all auto-saved to `localStorage`).
   - Renders **Dependencies** as clickable buttons that jump straight to the referenced ticket.

---

## 4. Quick Reuse Checklist (Manual)

To port [progress.html](../progress.html) into another repository:

1. Copy `progress.html` into the root of your new project.
2. Update `<title>` and the header brand text (`<h1>` and `<p>`).
3. Change `STORAGE_KEY` to a unique name (e.g., `"my_project_progress_v1"`) so it never collides with another local file's `localStorage`.
4. Update `PHASES` to match your new project's milestones.
5. Replace `DEFAULT_TICKETS` with your project's tickets using your own prefix (e.g., `APP-001`).
6. Open `progress.html` directly in your browser.

---

## 5. Copy-Paste AI Prompt (For Any Other Project)

Paste this prompt into your AI coding assistant in any repository to generate a tailored `progress.html` automatically:

```text
Inspect this repository's README, docs, handoff/plan files, and current codebase, then create a single-file, zero-dependency `progress.html` at the repo root that tracks the entire project as a ticket board.

Requirements:
1. Holistic wide view:
   - Top summary panel with overall completion %, multi-segment progress bar (filling green/Done from the left), clickable KPI counters per status, and clickable Phase roadmap cards with mini progress bars.
   - Dual view switcher: Kanban Board View and Phase-grouped List View.
   - Kanban columns must flow left-to-right toward completion:
     Postponed (Last) -> Planned -> Next Up -> In Progress -> Done
   - Support HTML5 drag-and-drop on the Kanban board: drag ticket cards between status columns to update status, and drag column headers to reorder categories (both persisted in localStorage).
   - Filter toolbar: live search (ID, title, files, tags, notes), Status filter, Priority filter, Clear Filters.

2. Single-ticket focus (Inspector Drawer):
   - Clicking any ticket opens a right-side drawer showing Ticket ID, Phase, Platform, Size, interactive Status & Priority dropdowns, Goal & Scope summary, interactive Acceptance Criteria checkboxes, Key Files, clickable Dependency jump buttons, Tags, and an auto-saved Notes textarea.
   - Support Prev/Next ticket navigation and keyboard shortcuts (ArrowLeft, ArrowRight, Escape).

3. Persistence & portability:
   - Use a project-specific localStorage key that merges saved edits onto DEFAULT_TICKETS so newly added tickets in code still appear.
   - Include Export JSON and Reset buttons in the top bar.
   - Clean, editorial, high-contrast minimalist design with color-coded phases and no external runtime dependencies.
```
