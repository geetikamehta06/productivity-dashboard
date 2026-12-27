# Personal Productivity Dashboard

A beautiful, interactive, responsive personal digital planner combining daily task management, journaling, and internet research. Built with a soft pink-and-white Pinterest-inspired aesthetic.

## Features

### Dashboard
- Daily greeting, date, and rotating motivational quote
- Light/dark theme toggle
- Quick stats for tasks, journal, bookmarks, and habits
- Pomodoro / focus timer
- Quick notes scratchpad

### To-Do List
- Add, edit, delete, and mark tasks complete
- Priority levels: High, Medium, Low
- Categories: Work, Learning, Personal, Fitness, Other
- Due dates and reminders
- Pending / completed / overdue filters
- Daily completion percentage with progress bar
- Carry unfinished tasks forward to the next day
- Daily, weekly, monthly summaries

### Journal
- Write and save daily entries
- Gratitude lists, daily highlights, mood tracking
- Tags and search
- Calendar view to browse entries by date
- 5 daily reflection prompts
- Edit and delete entries

### Internet Research & Learning
- Real web search (Serper / Brave / Google CSE) — clearly separated from saved bookmarks
- Save links with title, description, category, tags, and personal notes
- Reading / watch-later list with read/unread toggle
- Topic tracking

### Additional Features
- Habit tracker with streaks
- Monthly calendar view with task/journal density
- Weekly productivity insights (charts)
- Daily and weekly goals

## Tech Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (pink/white design system)
- **Zustand** (state + `localStorage` persistence)
- **React Hook Form + Zod** (form validation)
- **Lucide React** (icons)
- **Recharts** (insights charts)
- **react-calendar** (calendar views)
- **date-fns** (date utilities)
- **sonner** (toasts)

## Architecture

```
src/
  components/ui/        Base UI (Button, Input, Card, Badge, Modal)
  components/layout/    Sidebar, Header, DashboardShell
  features/todos/       To-do list CRUD + summaries
  features/journal/     Entries, tags, search, calendar, prompts
  features/research/    Web search, bookmarks, notes
  features/habits/      Habit tracker + streaks
  features/calendar/    Monthly/weekly/day views
  features/insights/    Weekly productivity charts
  features/dashboard/   Quote, Pomodoro, quick notes, goals
  store/                Zustand store (persisted to localStorage)
  types/                TypeScript interfaces
  lib/                  Utilities
```

All data is persisted to `localStorage` via Zustand's `persist` middleware, so your data survives page refreshes.

## Getting Started

### Prerequisites
- Node.js 18+

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev

# 3. Open http://localhost:5173
```

### Build for Production

```bash
npm run build
npm run preview
```

## Web Search Setup (Optional)

Internet search requires an API key. Without one, bookmarks and notes still work fully offline.

1. Get an API key from one of:
   - [Serper.dev](https://serper.dev) (recommended — Google Search API)
   - [Brave Search API](https://brave.com/search/api/)
   - [Google Custom Search JSON API](https://developers.google.com/custom-search)

2. Create a `.env` file in the project root:

```env
VITE_SEARCH_API_KEY=your_api_key_here
VITE_SEARCH_PROVIDER=serper   # serper | brave | google
# Required only for Google CSE:
VITE_GOOGLE_CSE_ID=your_cse_id
```

3. Restart the dev server. Search results will appear in the Research tab with clear "Web Search" attribution, distinct from your saved bookmarks.

> No fake results are ever shown. If no API key is configured, a setup notice appears in the Research tab.

## Data Persistence & Export

- All data auto-saves to `localStorage`.
- Use **Settings → Export Data (JSON)** to download a backup of everything.
- Use **Settings → Import Data (JSON)** to restore from a backup.

## Project Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run oxlint |

## License

MIT — build your personal planner however you like.
