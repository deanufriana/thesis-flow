# ThesisFlow Design System (`DESIGN.md`)

A calm, editorial, utilitarian design specification built for **academic & education workflows**. Every page should feel like a modern university registrar / digital library—focused on reading, writing, reviewing, and verifying—not a startup marketing template.

---

## 1. Design Principles

1. **Calm over flashy.** Students and lecturers spend hours reading thesis titles, feedback notes, and dates. Use warm neutral paper tones, generous line height, and one restrained academic accent color.
2. **Structure through hairlines, not shadows.** Separate sections with `1px` borders and clear typographic hierarchy instead of nested floating cards with drop shadows.
3. **Documents are the hero.** Thesis titles, abstracts, revision notes, and guidance entries deserve editorial typography and readable line lengths (`max-w-prose` / `65–72ch`).
4. **Scannable academic data.** Use `tabular-nums` and monospace sparingly for Student/Lecturer IDs, document versions (`v1`, `v2`), dates, and final grades.
5. **Action clarity over clutter.** Each page has **one** primary action in the header or top right. Secondary actions stay quiet (`outline` or `ghost`).

---

## 2. Anti-AI-Slop Rules (Do NOT Do This)

* **No** centered marketing hero with rainbow/blue highlight spans, pill announcement badges, and 3 identical icon-in-card feature boxes.
* **No** neon/electric SaaS blue (`#3B82F6`) buttons everywhere.
* **No** heavy rounded corners (`rounded-2xl` / `rounded-3xl`) or puffy shadows (`shadow-lg` / `shadow-xl`) on static cards.
* **No** wrapping every single piece of text inside its own bordered white card (avoid card-soup dashboards).
* **No** emojis, gradients, glassmorphism, or decorative blur blobs.
* **No** fake KPI vanity counters when a plain action queue or status list is more useful (e.g., *"3 ideas awaiting review"* > a giant `"3"` inside a card).

---

## 3. Color Palette

Warm paper neutrals + **Oxford Slate** primary (dignified, legible, works cleanly in both light and dark modes).

### Light Mode (Default)

| Token | Hex | HSL | Usage |
| --- | --- | --- | --- |
| `--background` | `#FAF9F7` | `40 20% 97%` | Page canvas (warm off-white paper) |
| `--surface` | `#FFFFFF` | `0 0% 100%` | Tables, inputs, sidebar, active panels |
| `--surface-subtle` | `#F3F1ED` | `40 16% 94%` | Table headers, hover rows, subtle callouts |
| `--border` | `#E4E0D8` | `40 15% 87%` | Hairline dividers & input borders |
| `--foreground` | `#1C1B18` | `45 8% 10%` | Primary ink text |
| `--muted-foreground` | `#635F56` | `42 7% 36%` | Secondary labels, timestamps, captions |
| `--primary` | `#1B365D` | `215 55% 24%` | Oxford Navy — primary buttons, active nav marker, links |
| `--primary-foreground` | `#FFFFFF` | `0 0% 100%` | Text on primary buttons |

### Dark Mode

| Token | Hex | HSL | Usage |
| --- | --- | --- | --- |
| `--background` | `#141413` | `60 3% 8%` | Warm charcoal canvas |
| `--surface` | `#1C1C1A` | `60 4% 11%` | Sidebar, panels, tables |
| `--surface-subtle` | `#242320` | `45 6% 13%` | Hover rows, headers |
| `--border` | `#2F2E2A` | `48 6% 17%` | Subtle hairlines |
| `--foreground` | `#F2F0EB` | `43 22% 94%` | Primary text |
| `--muted-foreground` | `#9F9B91` | `43 7% 60%` | Secondary text |
| `--primary` | `#7FA3D4` | `215 50% 66%` | Accessible muted blue-slate ink |

### Semantic Status Colors (Muted, Low-Saturation)

Use small dot indicators or thin bordered pills—never loud saturated blocks.

| Status Group | Dot / Text (Light) | Subtle Background |
| --- | --- | --- |
| `APPROVED`, `COMPLETED`, `ACTIVE`, `ALUMNI` | `#1F5C3F` (Forest) | `#EEF6F1` |
| `PENDING`, `SCHEDULED` | `#8A5A12` (Ochre) | `#FBF5E8` |
| `REVISION` | `#9A3F1A` (Terracotta) | `#FDF1EB` |
| `REJECTED`, `SUSPENDED`, `CANCELLED` | `#8F2323` (Burgundy) | `#FBEEEE` |
| `PROPOSAL`, `RESEARCH`, `DEFENSE` | `#1B365D` (Oxford) | `#EDF2F7` |

---

## 4. Typography

Pair one clean UI sans-serif with one editorial serif for academic document content.

* **UI Sans:** `Inter` (fallback: `system-ui, sans-serif`) — nav, buttons, forms, tables, labels.
* **Academic Serif:** `Source Serif 4` or `Newsreader` (fallback: `Georgia, serif`) — landing headline, thesis titles, PDF/guidance card titles.
* **Mono (IDs/Data only):** `JetBrains Mono` / `ui-monospace` — Student/Lecturer IDs, version tags (`v2`), QR tokens.

### Scale
* **Page title:** `24px` (`1.5rem`), weight `600`, tight tracking (`-0.02em`)
* **Section heading:** `15px` (`0.9375rem`), weight `600`
* **Body / notes:** `14px` (`0.875rem`), line-height `1.6`
* **Table cells:** `13.5px`, `tabular-nums` for dates/scores
* **Meta / captions:** `12px`, `--muted-foreground`

---

## 5. Layout, Spacing & Elevation

* **Radius:** Only two values: `6px` (`rounded-md`) for inputs/buttons/badges, and `8px` (`rounded-lg`) for panels/dialogs.
* **Shadows:** None by default on cards/panels. Use `shadow-sm` only for popovers/dropdowns/toasts.
* **Sidebar:** Fixed `228px` left rail on desktop, warm `--surface` with a `1px` right border. Active item uses a subtle left accent bar (`2px` `--primary`) + subtle fill—no loud blue pill.
* **Top bar:** `52px` slim strip with breadcrumb context (`Computer Science / Software Engineering`), theme toggle, and notification icon.
* **Content width:** `max-w-5xl` for reading/detail pages, `max-w-6xl` for tables/lists.

---

## 6. Page-by-Page Blueprints

### A. Landing Page (`/`)
* **Split editorial layout** (left-aligned, no centered marketing template):
  * Left: Serif headline (*"Academic thesis management, without the paperwork."*), 2-line description, `Sign in` primary button + `Student registration` text link.
  * Right: Clean static preview of a **Guidance Card** (paper sheet look with title, two advisor approval ticks, and sample QR block) so visitors immediately understand what the tool does.
* Below: A single horizontal hairline-divided 4-step workflow strip (`01 Idea → 02 Proposal → 03 Guidance → 04 Defense`). No card grid.

### B. Auth Pages (`/login`, `/register`, `/set-password`)
* Centered plain white panel (`max-w-sm`) on warm `--background`, crisp `1px` border, small wordmark above.
* Demo mode buttons sit quietly below a divider as a compact 2×2 role switcher labeled *"Explore demo as:"*.

### C. Role Dashboards (`/student`, `/lecturer`, `/program-head`, `/admin`)
* Replace empty KPI boxes with an **action-first summary**:
  * Top horizontal metric strip separated by vertical hairlines (not 3 separate cards).
  * Main section: **"Needs your attention"** list (pending approvals, unread feedback, upcoming defense) with direct action links.

### D. Thesis Workspace (`/student/thesis`, `/lecturer/theses/[id]`)
* **Two-column document layout** on desktop:
  * **Main column (2/3):** Serif thesis title, horizontal hairline milestone stepper, abstract, chronological **Guidance Log** timeline (looks like a real signed consultation book), and versioned **Documents** table.
  * **Side column (1/3):** Sticky metadata rail — Advisors + approval status, PDF Download button, QR Verify link, and quick actions (upload PDF dropzone / approve / grade).

### E. Tables (Admin Users, Idea Reviews, Schedules, Archive)
* Full-width clean table with `1px` bottom row dividers, subtle `--surface-subtle` header row, compact vertical padding (`py-2.5`), monospace IDs, and inline right-aligned text/outline actions.
* Search & filter bar sits flush above the table in a single row.

---

## 7. Implementation Checklist

When refactoring the existing UI to follow this guide:

1. Update `app/assets/css/main.css` tokens to the warm paper + Oxford Navy palette.
2. Load `Inter` and `Source Serif 4` fonts cleanly in `nuxt.config.ts`.
3. Simplify `app/components/ui/Card.vue` (flat hairline border, `rounded-lg`, no shadow).
4. Update `StatusBadge.vue` to muted dot + low-saturation pill styling.
5. Refactor `app/layouts/default.vue` to the `228px` left rail + slim `52px` top bar with breadcrumbs.
6. Redesign `app/pages/index.vue` to the split editorial layout with Guidance Card preview.
7. Redesign `/student/thesis` and `/lecturer/theses/[id]` into the 2/3 reading column + 1/3 sticky metadata rail.
8. Tighten spacing and remove nested card-soup across Admin, Program Head, Lecturer, and Student dashboards.
