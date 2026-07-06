# locked-in

A calm, single-user productivity app — tasks, a focus timer, and notes, all in one place. No auth, no cloud: your data lives in a local SQLite file on your machine.

Built with Next.js 14 (App Router), TypeScript, and Tailwind. Light/dark mode, a terminal-flavored aesthetic, and one accent color.

## Features

### `~/today`
- Add tasks with a title, priority (`low` / `med` / `high`), and an optional due date via a themed calendar picker.
- Four auto-sorted sections:
  - **pending** — overdue, carried-over items (pinned, highlighted)
  - **today** — due today or undated
  - **soon** — scheduled ahead
  - **completed** — collapsed done list
- Drag tasks between sections (kanban-style) to reschedule or complete; changes persist.
- Inline edit, delete, and check-off.
- A persistent daily **scratchpad** that autosaves as you type.
- "Today" is always computed from your **local** date, never UTC.

### `~/focus`
- Pomodoro timer with a depleting SVG ring; default 25:00 work / 5:00 break.
- Start / pause / reset, auto-switch between work and break, and a soft chime on completion.
- **Accurate when backgrounded** — the countdown is driven by timestamps, not tick counting, and a running session survives a page refresh.
- Tracks "focus sessions completed today," and adjustable work/break lengths in a settings popover.
- Shows today's open tasks beside the timer so you can pick what to lock in on.

### `~/notes`
- Create note cards with an optional title and body, editable inline with autosave.
- Pick from a small color palette per card.
- Reorderable responsive grid (drag to reorder); the new order persists.
- Delete anytime.

## Tech stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS, CSS variables for theming, `next-themes` for light/dark
- **Persistence:** SQLite via `better-sqlite3`, exposed through Next.js route handlers (`app/api/*`) — no separate backend
- **Drag & drop:** `@dnd-kit/core` + `@dnd-kit/sortable`
- **Calendar:** `react-day-picker`

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The database is created automatically at `data/locked-in.db` on first run (this folder is gitignored). To reset everything, delete the `data/` folder.

```bash
npm run build   # production build
npm run start   # serve the production build
```

## Data model

Two core types (`lib/types.ts`):

```ts
Task = { id, title, priority: 'low'|'med'|'high', date: string|null, done, createdAt }
Note = { id, title, content, order, color, createdAt }
```

SQLite tables: `tasks`, `notes`, a `kv` store (scratchpad, timer settings/session), and `focus_sessions` (the daily focus counter — and the seed for future streak/insight views).

## Project structure

```
app/
  api/            route handlers (tasks, notes, kv, focus-sessions)
  page.tsx        shell + tab switching
components/
  today/  focus/  notes/   per-tab UI
  Sidebar, TabHeader, ThemeToggle, ...
hooks/            useCollection, useTasks, useNotes, usePomodoro, useScratchpad, useKvJson
lib/              types, db, date helpers, dnd sensors
```

## Roadmap

Ideas not yet built:

- **Insights** — a streak counter and a focus-minutes heatmap (data already collecting in `focus_sessions`).
- **Command palette** — `Ctrl/Cmd+K` quick-add and tab switching; keyboard-first navigation.
- **Backup** — JSON export/import of the whole database.
- **End-of-day review** — a shutdown ritual: what got done, what rolls over, a one-line journal.
- **PWA** — installable, offline-friendly.
