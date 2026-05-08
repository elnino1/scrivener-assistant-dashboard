# Spec: Scrivener Assistant Dashboard

## Objective

A local browser-based dashboard that reads the `.ai-assistant` folder produced by the
[Scrivener Assistant MCP](https://github.com/elnino1/scrivener-assistant) and gives the author a bird's-eye view of their writing project.

**Target user:** Solo author working on a long-form fiction project in Scrivener,
assisted by the Scrivener Assistant MCP.

**Problems it solves:**
- Hard to see at a glance how much of the book is written vs. planned
- Review files are buried in a deep folder hierarchy — no status overview
- Markdown files are only readable in a text editor, not rendered nicely
- No navigation between related files

**Success looks like:** Open the dashboard, see the writing progression and review status at
a glance, click any scene to read its review or summary as rendered markdown, navigate
between adjacent scenes.

---

## Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | React 19 + Vite | Fast dev, industry standard |
| Language | TypeScript | Type safety on complex file structures |
| Styling | Tailwind CSS v4 | Utility-first, fast to build |
| Markdown | `react-markdown` + `remark-gfm` | Tables, checkboxes, fenced code |
| Frontmatter | `gray-matter` | Parse YAML frontmatter from review files |
| File access | File System Access API (browser-native) | No backend needed; reads local files |
| Persistence | IndexedDB via `idb` | Store `FileSystemDirectoryHandle` across sessions |
| Testing | Vitest + React Testing Library | Standard for Vite projects |

**No backend. No server. The app runs entirely in the browser.**

---

## Commands

```bash
# Development
npm run dev          # Vite dev server at http://localhost:5173

# Build
npm run build        # TypeScript check + Vite production build
npm run preview      # Preview production build locally

# Quality
npm run lint         # ESLint with TypeScript rules
npm run typecheck    # tsc --noEmit

# Tests
npm run test         # Vitest in watch mode
npm run test:run     # Vitest single run (CI)
```

---

## Project Structure

```
scrivener-assistant-dashboard/
├── src/
│   ├── components/
│   │   ├── layout/          # AppShell, Sidebar, TopBar
│   │   ├── overview/        # ProgressCard, ReviewStatusGrid, StatsBar
│   │   ├── viewer/          # MarkdownViewer, FileNav (prev/next)
│   │   └── ui/              # Badge, Button, Spinner, EmptyState
│   ├── hooks/
│   │   ├── useFileSystem.ts       # File System Access API wrappers
│   │   ├── usePersistedHandle.ts  # IndexedDB read/write for dir handle
│   │   └── useAssistantData.ts    # Parse folder tree → typed data model
│   ├── lib/
│   │   ├── filesystem.ts    # readDir, readFile helpers
│   │   ├── parser.ts        # Frontmatter extraction, status inference
│   │   └── models.ts        # TypeScript data models (see below)
│   ├── pages/
│   │   ├── WelcomePage.tsx  # Folder picker + recent folder button
│   │   ├── DashboardPage.tsx
│   │   └── ViewerPage.tsx
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   ├── lib/                 # Unit tests for parser.ts, models.ts
│   └── components/          # Component render tests
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## Data Model

The `.ai-assistant` folder structure:

```
.ai-assistant/
├── scene_registry.json            ← PRIMARY source for all scene data
├── dashboard.config.json          ← optional: configures which metadata to display
├── reviews/{path...}/             → one .md file per AI review
├── summaries/{path...}/           → one .md file per AI summary
├── state/current/                 → narrative state per character/thread
├── world/
│   ├── characters/{name}.md
│   ├── locations/{name}.md
│   ├── bible.md, plan.md, structure.md, style.md, synthesis.md, timeline.md
├── notes/                         → freeform author notes
├── prompts/                       → MCP prompt templates
```

**`scene_registry.json` shape (from MCP):**

```ts
interface RegistryScene {
  uuid: string
  title: string
  type: 'Text' | 'Folder'
  binder_path: string[]          // variable depth, e.g. ["Mère","Célestia","Arc","Scene title"]
  status: string | null          // Scrivener label, e.g. "Draft - 2 - Revue IA", "To Do", null
  word_count: number
  synopsis: string | null
  custom_metadata: Record<string, string>  // key/value pairs; keys vary by scene
  summary: string | null         // short AI-generated text summary
  has_review: boolean
  review_updated_at: string | null  // ISO datetime
}

interface Registry {
  project: string
  generated_at: string
  scene_count: number
  scenes: RegistryScene[]
}
```

**Dashboard TypeScript models (`src/lib/models.ts`):**

```ts
type ReviewStatus = 'todo' | 'in_progress' | 'rewritten'

interface Scene {
  uuid: string
  title: string
  binderPath: string[]           // full path from root
  status: string | null          // raw Scrivener status string
  wordCount: number
  synopsis: string | null
  customMetadata: Record<string, string>
  summaryText: string | null     // short summary from registry
  reviewStatus: ReviewStatus     // derived (see Review Status section)
  reviewUpdatedAt: string | null
}

interface AssistantData {
  rootHandle: FileSystemDirectoryHandle
  projectName: string
  generatedAt: string
  scenes: Scene[]
  config: DashboardConfig
  worldFiles: FileEntry[]
  noteFiles: FileEntry[]
  stateFiles: FileEntry[]
  promptFiles: FileEntry[]
}

interface DashboardConfig {
  metadata_columns: string[]     // which custom_metadata keys to show in the grid
}

interface FileEntry {
  path: string                   // relative path from root, slash-separated
  handle: FileSystemFileHandle
  name: string
}
```

---

## Dashboard Configuration

A `dashboard.config.json` file can live in the `.ai-assistant/` root. The dashboard reads it on
load. It is created and edited manually by the user (or by the assistant). The dashboard
never writes to it.

```json
{
  "metadata_columns": ["Score", "Personnages présents", "Philosophie"]
}
```

**Default when file is missing or `metadata_columns` not set:** show `["Score", "Personnages présents"]`.

The config controls which `custom_metadata` fields appear as columns in the scene grid.
All known keys from the current project (discovered by scanning all scenes) are shown as
options in a "Configure columns" UI panel in the dashboard, so the user can see what's
available without editing JSON manually.

---

## Review Status Convention

Review status is derived from two sources in combination:

| `has_review` | Review file frontmatter | Status displayed |
|---|---|---|
| `false` | — | `todo` |
| `true` | no `status` key | `in_progress` |
| `true` | `status: rewritten` | `rewritten` |

Review files can carry optional YAML frontmatter to mark a scene as rewritten:
```markdown
---
status: rewritten
---

## ANALYSE DE LA SCÈNE ...
```

`review_updated_at` from the registry is shown as a relative date ("il y a 3 jours") next
to the review status badge.

> Dashboard is read-only: it never writes frontmatter back to review files.

---

## Writing Progression

Writing progression is read directly from the `status` field in the registry:

| `status` value | Meaning |
|---|---|
| `null` | Scene not yet assigned a status in Scrivener |
| `"To Do"` | Planned — not yet written |
| `"Draft - 1"` | First draft written |
| `"Draft - 2 - Revue IA"` | Draft reviewed by AI |
| Other non-null values | Treated as "written" for progress counting |

The Overview shows:
- Total scene count (from registry `scene_count`)
- Written vs. planned breakdown (by status)
- Total word count per tree branch (thread/arc)
- Review status breakdown: todo / in progress / rewritten
- Per-branch progress bars (word count + scene count)

---

## Key UI Screens

### 1. Welcome Page
- Large folder picker button: "Choisir le dossier .ai-assistant"
- If a persisted handle exists in IndexedDB: show "Continuer avec : Mere.scriv/.ai-assistant"
- On selection: validate `scene_registry.json` is present; error if not found

### 2. Dashboard Page
- **Stats bar**: total scenes, total word count, % written (status ≠ null and ≠ "To Do"),
  review breakdown (todo / in progress / rewritten)
- **Progression tree**: mirrors `binder_path` hierarchy — each node shows scene count,
  word count, and a mini progress bar. Collapsible.
- **Scene grid**: one row per scene with:
  - Title (clickable → Viewer)
  - `binder_path` rendered as a breadcrumb (all but last element)
  - `status` as a coloured badge (badge colour derived from status string)
  - Word count
  - Review status badge + relative `review_updated_at`
  - Configurable `custom_metadata` columns (from `dashboard.config.json`)
  - Hovering a row shows `synopsis` in a tooltip
- **"Configure columns" panel**: shows all `custom_metadata` keys found in the project,
  lets user toggle which appear as grid columns (saved to IndexedDB, not to the JSON file)

### 3. Viewer Page
- Left sidebar: folder tree of the entire `.ai-assistant` structure
  - Sections: Reviews, Summaries, State, World (with character/location sub-folders),
    Notes, Prompts
  - Tree matches `binder_path` hierarchy where applicable (reviews/summaries)
  - Collapsible sections; active file highlighted
- Main area: rendered markdown of selected file
  - Tables, checkboxes, code blocks, headings all styled
  - If file is a review or summary: show scene metadata panel at top
    (title, status badge, word count, synopsis) sourced from registry
- Prev / Next buttons: navigate between files in the same directory

---

## Code Style

TypeScript strict mode. Functional React with hooks only — no class components.

```tsx
// Good: explicit return type, descriptive name, no magic values
function ReviewBadge({ status }: { status: ReviewStatus }) {
  const label: Record<ReviewStatus, string> = {
    todo: 'À faire',
    in_progress: 'En cours',
    rewritten: 'Réécrit',
  }
  const color: Record<ReviewStatus, string> = {
    todo: 'bg-gray-100 text-gray-600',
    in_progress: 'bg-yellow-100 text-yellow-700',
    rewritten: 'bg-green-100 text-green-700',
  }
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${color[status]}`}>
      {label[status]}
    </span>
  )
}
```

- File names: `PascalCase` for components, `camelCase` for hooks/lib
- Hooks always prefixed with `use`
- No `any` — use `unknown` and narrow
- Tailwind classes only — no CSS files, no inline styles

---

## Testing Strategy

**Framework:** Vitest + React Testing Library

**What to test:**
- `parser.ts` — frontmatter extraction, status inference logic (unit tests, no mocks)
- `models.ts` — data transformation from raw file tree to typed `AssistantData`
- Key components — `ReviewBadge`, `MarkdownViewer`, `ProgressCard` render correctly given props
- `useFileSystem` — tested with a mock `FileSystemDirectoryHandle`

**What not to test:**
- File System Access API itself (browser API, not worth mocking deeply)
- Vite config, Tailwind config

**Coverage expectation:** 80%+ on `src/lib/`. Components tested for key render paths only.

---

## Boundaries

**Always:**
- Run `npm run typecheck && npm run lint` before considering a task done
- Keep the app read-only — never write to the `.ai-assistant` folder
- Validate folder structure on open (check for `reviews/` and `summaries/` subdirectories)
- Persist the `FileSystemDirectoryHandle` in IndexedDB (not localStorage — handles can't be serialized as strings)

**Ask first:**
- Adding a new npm dependency
- Changing the data model (models.ts)
- Any feature that would write files back to disk

**Never:**
- Write to the `.ai-assistant` folder or any Scrivener file
- Send any file content to an external service
- Assume the `.ai-assistant` folder structure is fixed — handle missing subdirectories gracefully

---

## Success Criteria

- [ ] User selects `.ai-assistant` folder via browser picker; handle persisted in IndexedDB
- [ ] On next launch, previous folder shown as a one-click option
- [ ] Dashboard shows: total scenes, total word count, % written, review status counts
- [ ] Progression tree mirrors `binder_path` hierarchy with scene count, word count, and
  progress bar per node — collapsible
- [ ] Scene grid shows: title, breadcrumb, status badge, word count, review status + date,
  configurable metadata columns; synopsis on hover
- [ ] "Configure columns" panel lists all `custom_metadata` keys found in the project and
  lets user toggle which appear as columns (saved to IndexedDB)
- [ ] `dashboard.config.json` in `.ai-assistant/` is read on load and initialises column
  selection if present
- [ ] All `.ai-assistant` sections browsable in sidebar tree (reviews, summaries, state,
  world, notes, prompts)
- [ ] Viewer shows scene metadata panel (title, status, word count, synopsis) at top of
  review/summary files
- [ ] Any `.md` file renders as styled HTML: tables, checkboxes, headings, code blocks
- [ ] Prev/Next navigation between files within the same directory
- [ ] App loads and is usable within 2 seconds of folder selection
- [ ] No data leaves the local machine

---

## Decisions

1. **Primary data source:** `scene_registry.json` is authoritative for all scene data
   (status, word count, synopsis, review flag). Directory walking is used only for
   non-scene files (world, notes, state, prompts, and to resolve review/summary file
   handles by UUID match).

2. **Writing status:** The raw `status` string from Scrivener is displayed as-is as a
   badge. No normalization — the author controls the label values in Scrivener. Null
   status = unassigned (shown as a neutral grey badge).

3. **Column configuration storage:** The "Configure columns" toggle state is stored in
   IndexedDB (keyed by folder path). `dashboard.config.json` initialises the selection on
   first open if present; thereafter the IndexedDB value takes precedence. The file is
   never written by the dashboard.

4. **`rewritten` status write-back:** Dashboard remains read-only for MVP. Deferred.

5. **Multiple books:** One view per book. Folder picker on the Welcome page handles
   switching between books.
