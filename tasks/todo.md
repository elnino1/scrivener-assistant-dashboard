# Task List: Scrivener Assistant Dashboard

## Phase 1: Foundation
- [ ] T1: Project scaffold (Vite + React + TS + Tailwind + routing skeleton)
- [ ] T2: Data models + `registry.ts` + `parser.ts` + `filesystem.ts` + unit tests

### Checkpoint 1
- [ ] Build passes, all lib tests green, types compile

## Phase 2: File Access + Welcome
- [ ] T3: IndexedDB layer + `usePersistedHandle` + `useColumnConfig` hooks
- [ ] T4: Welcome page (folder picker, `scene_registry.json` validation, quick-access, browser compat check)

### Checkpoint 2
- [ ] Folder pick works; reload → quick-access button present; invalid folder → error

## Phase 3: Data Layer
- [ ] T5: `useAssistantData` hook (reads registry + config file + non-scene dir walk + reviewStatus derivation)

### Checkpoint 3
- [ ] Hook returns 163 scenes with correct fields from real folder

## Phase 4: Dashboard
- [ ] T6: Atomic UI components (`ReviewBadge`, `StatusBadge`, `ProgressBar`, `Spinner`, `EmptyState`)
- [ ] T7: `StatsBar` + `ProgressionTree` (binder_path hierarchy, word counts, collapsible)
- [ ] T8: `SceneGrid` (breadcrumb, status badge, word count, review badge + date, configurable metadata, synopsis tooltip)
- [ ] T9: `ColumnConfigPanel` + column config wiring (IndexedDB persistence, seeded from config file)
- [ ] T10: Dashboard page assembly (wires T7–T9, loading/error/empty states)

### Checkpoint 4
- [ ] Dashboard shows real data; progression tree correct; column toggle persists; clicking scene reaches Viewer

## Phase 5: Viewer
- [ ] T11: Sidebar tree (binder_path-aware hierarchy for reviews/summaries; flat for others)
- [ ] T12: `MarkdownViewer` + `SceneMetaPanel` (styled markdown, frontmatter stripped, scene info panel for review/summary files)
- [ ] T13: `FileNav` + Viewer page assembly (prev/next, two-column layout, sidebar nav)

### Checkpoint 5
- [ ] Full viewer flow: sidebar tree → read markdown → SceneMetaPanel → prev/next → back to dashboard

## Phase 6: Integration & Polish
- [ ] T14: `AppShell` + `TopBar` (project name, nav links, "Changer de livre")
- [ ] T15: Error, empty, and loading states audit across all pages

### Checkpoint 6 (Final)
- [ ] All SPEC.md success criteria met
- [ ] Build, typecheck, lint, tests all green
- [ ] Full user flow verified manually
