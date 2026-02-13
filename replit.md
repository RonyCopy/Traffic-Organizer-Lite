# Replit Agent Configuration

## Overview

This is **OP_SYS.LITE** — a personal operator dashboard for tracking daily advertising/marketing performance metrics (ROI, CPA, CTR, investment, revenue). It includes a daily task planner, focus timer, daily logging, and performance history visualization. The app is built as a primarily **client-side application** that uses **localStorage** for data persistence, with a minimal Express server that only serves the static frontend. The UI has a dark "operator" aesthetic with a Portuguese/Spanish language focus (Brazilian digital marketing workflow).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query (used even for localStorage reads to provide consistent caching/invalidation patterns)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming, dark mode by default
- **Charts**: Recharts for ROI/revenue trend visualization
- **Forms**: React Hook Form with Zod validation (via @hookform/resolvers)
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js with Express 5
- **Purpose**: Serves the static frontend bundle only — no API routes are implemented
- **Dev Server**: Vite dev server is integrated via middleware for HMR during development
- **TypeScript Execution**: tsx (for running TypeScript directly)

### Data Storage
- **Primary storage**: Browser localStorage (keys: `operator_system_logs` for daily logs, `operator_system_planner` for planner data)
- **Schema definition**: Drizzle ORM with PostgreSQL schema exists in `shared/schema.ts` for type safety, but the database is NOT actively used for data storage
- **Database config**: Drizzle is configured for PostgreSQL (`drizzle.config.ts` requires `DATABASE_URL`), but the app functions without it. The schema push command (`db:push`) is available if database integration is needed later
- **Server storage**: MemStorage class in `server/storage.ts` is a stub — not used for actual data

### Key Pages
1. **Dashboard** (`/`) — Today's task checklist with progress bar, stat cards from latest logs, pending yesterday alerts
2. **Planner** (`/planner`) — 14-day forward planning, create/edit tasks per date, defaults from weekly task templates
3. **Daily Log** (`/log`) — Form to record daily metrics (investment, revenue, ROI auto-calculated, CPA, CTR, decisions, learnings)
4. **Focus Mode** (`/focus`) — 4-hour countdown timer with today's task list
5. **History** (`/history`) — Table and area chart of all logged days, filterable by ROI threshold

### Key Design Decisions

**Client-side only data**: All data lives in localStorage. The server exists solely to serve HTML/JS. This was chosen for simplicity — no auth, no database setup required. The Drizzle schema exists for type safety and potential future migration to server-side storage.

**Weekly task templates**: `client/src/lib/tasks.ts` defines a fixed weekly workflow (Monday=Copy, Tuesday=VSL Production, etc.) that auto-populates the planner if no custom plan exists for a date.

**Planner storage**: `client/src/lib/planner-storage.ts` manages task completion state, including helpers like `hasPendingTasks()` and `getConsecutiveDaysCompleted()` for dashboard alerts and streaks.

**ROI thresholds**: Defined in `shared/schema.ts` — below 1x = PAUSE (red), 1-2x = ADJUST (yellow), 2x+ = VALIDATED (green). These drive color coding throughout the UI.

### Build Process
- **Dev**: `npm run dev` — runs tsx with Vite middleware for HMR
- **Build**: `npm run build` — runs `script/build.ts` which builds frontend with Vite and bundles server with esbuild
- **Production**: `npm start` — serves from `dist/` directory

### Path Aliases
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets` → `attached_assets/`

## External Dependencies

- **PostgreSQL**: Configured via Drizzle but not actively used. `DATABASE_URL` environment variable is expected by `drizzle.config.ts` but only needed if running `db:push`
- **Google Fonts**: Inter and JetBrains Mono loaded via CSS import; Architects Daughter, DM Sans, Fira Code, Geist Mono loaded via HTML link tag
- **No external APIs**: The app makes zero API calls. All data is client-side localStorage
- **Replit plugins**: `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, and `@replit/vite-plugin-dev-banner` are conditionally loaded in development on Replit