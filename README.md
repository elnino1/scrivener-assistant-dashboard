# Scrivener Assistant Dashboard

A local browser dashboard for long-form fiction writers using [Scrivener](https://www.literatureandlatte.com/scrivener) and the [Scrivener Assistant MCP](https://github.com/elnino1/scrivener-assistant). Reads your `.ai-assistant` folder directly in the browser — no server, no uploads, no account.

**Browser requirement:** Chrome or Edge (requires the [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API)).

---

## What it does

| View | What you see |
|---|---|
| **Dashboard** | Stats bar (scene count, word count, review status), collapsible progression tree by narrative thread, full scene table with configurable metadata columns |
| **Viewer** | Rendered Markdown with a collapsible sidebar tree mirroring your binder hierarchy |

---

## Quick start

```bash
npm install
npm run dev        # → http://localhost:5173
```

Open the app, click **Choose a folder…**, and select the `.ai-assistant` folder inside your `.scriv` project. The app remembers the folder between sessions (stored in browser IndexedDB).

---

## User guide

### First launch

1. Open `http://localhost:5173` in Chrome or Edge.
2. Click **Choose a folder…**.
3. Navigate to your Scrivener project (`.scriv` file), then into the `.ai-assistant` subfolder inside it. Click **Select**.
4. Chrome will ask for read permission — click **Allow**.
5. You land on the Dashboard.

On subsequent visits the app shows a **Continue with** button for your last folder. Click it; Chrome may ask for permission again after a browser restart.

### Dashboard

#### Stats bar

Six numbers at the top:

| Stat | Meaning |
|---|---|
| Scenes | Total scene count in the registry |
| Written | Scenes with a Scrivener status that is neither blank nor "To Do" |
| Words | Sum of word counts across all scenes |
| To review | Scenes with no review file yet |
| In progress | Scenes with a review file (status not yet "rewritten") |
| Rewritten | Scenes whose review file has `status: rewritten` in its YAML frontmatter |

#### Progression tree

A collapsible tree that mirrors your binder hierarchy (book → thread → arc). Each node shows the word count and a progress bar of written vs. total scenes. Click any label to collapse/expand it.

#### Scene table

Every scene in one scrollable table. Fixed columns:

- **Scene** — title, links to the Viewer for that scene's review file
- **Narrative thread** — breadcrumb of the binder path (all levels above the scene)
- **Status** — raw Scrivener status label
- **Words** — word count
- **Review** — review status badge + relative date of last update

**Configurable columns:** Click **Displayed columns** to pick which `custom_metadata` fields appear as extra columns. Your selection is persisted between sessions. Click **Reset** to revert to the defaults from your `dashboard.config.json`.

**Thread filter:** If your project has multiple narrative threads (second level of the binder path), a dropdown appears above the table. Pick a thread to hide all other scenes.

**Synopsis tooltip:** Hover over a scene title to read its synopsis without opening the viewer.

### Viewer

Click any scene title in the scene table to open its review file (or summary, if no review exists) in the Viewer.

#### Sidebar

Six collapsible sections mirror the folders in `.ai-assistant`:

| Section | Content |
|---|---|
| Reviews | Review files, organized by book → thread → arc → scene |
| Summaries | Summary files, same hierarchy |
| World | World-building files; `characters/` and `locations/` are grouped |
| State | Flat list of state files |
| Notes | Flat list of note files |
| Prompts | Flat list of prompt files |

Scenes without a file are shown as muted labels (non-clickable). The currently open file is highlighted in blue.

#### Content area

- **File name** is shown as a heading above the content.
- For review and summary files, a **SceneMetaPanel** shows the scene's title, Scrivener status, word count, and synopsis (with a 3-line clamp and an expand button).
- Markdown is rendered with full GFM support: tables, task lists, fenced code blocks, blockquotes.
- YAML frontmatter is stripped and never shown.

#### Prev / Next navigation

When a file is open, **← Previous** and **Next →** navigate within the same section (e.g., through all review files in order). The counter shows your position.

### Changing your project

Click **Change book** in the top bar. This clears the saved folder from IndexedDB and returns to the welcome screen, where you can pick a different `.ai-assistant` folder.

---

## Configuring metadata columns

Create or edit `.ai-assistant/dashboard.config.json`:

```json
{
  "metadata_columns": ["Score", "Characters present", "Location"]
}
```

The keys must match exactly the keys used in your Scrivener custom metadata. The first time the app loads with this file, it seeds the column selection. You can then toggle columns freely in the UI; your changes are stored in IndexedDB and override the file.

---

## Language

The dashboard defaults to English. To switch to French, add a `"language"` field to `dashboard.config.json`:

```json
{
  "metadata_columns": ["Score", "Personnages présents", "Lieu"],
  "language": "fr"
}
```

Supported values: `"en"` (default) and `"fr"`. The setting is persisted in the browser so the Welcome page also reflects your chosen language on subsequent visits. A page reload is required after changing the file.

---

## Review status convention

| Status | How it's determined |
|---|---|
| To review | No review file exists for this scene (`has_review: false` in the registry) |
| In progress | A review file exists but its YAML frontmatter does not have `status: rewritten` |
| Rewritten | Review file has `status: rewritten` (or `status: "rewritten"`) in frontmatter |

---

## Development

```bash
npm run dev          # Vite dev server
npm run build        # TypeScript check + production build
npm run preview      # Serve the production build locally
npm run test         # Vitest in watch mode
npm run test:run     # Single run (CI)
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint
```

### Stack

| Layer | Choice |
|---|---|
| Framework | React 19 + Vite 6 |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS v4 + @tailwindcss/typography |
| Markdown | react-markdown + remark-gfm + rehype-sanitize |
| i18n | i18next + react-i18next |
| File access | File System Access API (browser-native) |
| Persistence | IndexedDB via idb-keyval |
| Routing | React Router v6 |
| Testing | Vitest 3 + React Testing Library |

### Project layout

```
src/
├── components/
│   ├── layout/       # AppShell (layout route), TopBar
│   ├── overview/     # StatsBar, ProgressionTree, SceneGrid, ColumnConfigPanel
│   ├── viewer/       # Sidebar, MarkdownViewer, SceneMetaPanel, FileNav
│   └── ui/           # Badge, Spinner, ProgressBar, EmptyState
├── hooks/
│   ├── useAssistantData.ts   # Loads & parses the entire .ai-assistant folder
│   ├── usePersistedHandle.ts # IndexedDB read/write for the directory handle
│   ├── useColumnConfig.ts    # Column selection with IndexedDB persistence
│   └── useFileSystem.ts      # File System Access API wrappers
├── i18n/
│   ├── index.ts       # i18next init, persistLanguage, formatNumber
│   ├── types.d.ts     # TypeScript module augmentation for type-safe t() keys
│   └── locales/
│       ├── en.ts      # English strings (default)
│       └── fr.ts      # French strings
├── lib/
│   ├── models.ts      # All TypeScript types + DEFAULT_DASHBOARD_CONFIG
│   ├── registry.ts    # Parse scene_registry.json → typed data model
│   ├── parser.ts      # YAML frontmatter extraction, review status inference
│   └── filesystem.ts  # readFile, listEntries (recursive, depth-guarded)
└── pages/
    ├── WelcomePage.tsx    # Folder picker + permission handling
    ├── DashboardPage.tsx  # Overview page
    └── ViewerPage.tsx     # File viewer page
```

### Data flow

```
WelcomePage (pick folder)
    ↓ FileSystemDirectoryHandle saved to IndexedDB
AppShell (layout route)
    ├── usePersistedHandle → loads handle from IndexedDB
    ├── useAssistantData → reads scene_registry.json + all dirs in parallel
    │       ↓ AssistantData passed via Outlet context
    ├── DashboardPage → StatsBar + ProgressionTree + SceneGrid + ColumnConfigPanel
    └── ViewerPage → Sidebar + MarkdownViewer + FileNav
```

### Architecture notes

- **No backend.** All file I/O goes through the File System Access API directly in the browser. The app never sends data to a server.
- **AppShell owns loading.** `useAssistantData` and `usePersistedHandle` are called once in `AppShell` and the result passed via React Router's Outlet context. Child pages do not issue their own file-system requests.
- **Permission is requested in WelcomePage.** `FileSystemHandle.requestPermission` must be called inside a user gesture. The "Choose a folder" and "Continue with" buttons are the correct entry points.
- **Language persistence.** When the app loads a config with `"language": "fr"`, it writes the value to `localStorage`. On the next page load i18next initialises with the persisted language before the first render, so even the Welcome page is already translated.

---

## Limitations

- **Chrome / Edge only** — Firefox and Safari do not implement the File System Access API.
- **Read-only** — the app never writes to your project files.
- **Local only** — designed for a single author on one machine.
- The `.ai-assistant` folder must be regenerated by the Scrivener Assistant MCP for the data to stay current. The dashboard reads `scene_registry.json` as produced by that tool.
