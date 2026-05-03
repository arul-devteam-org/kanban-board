# Project Brief: Kanban Board

## Core Goal
A browser-based Kanban board application, pure frontend, with all state persisted in the browser's localStorage. No backend, no frameworks, no external runtime dependencies beyond what Vite provides for the build.

## MVP Scope

### Boards
- Multiple boards, managed via a sidebar
- Create, rename, and delete boards
- Sidebar allows switching the active board

### Columns
- Each board has customizable columns
- Add, rename, delete columns
- Reorder columns within a board (drag-and-drop)

### Cards
- Cards belong to a column
- Card fields: title (required), description (optional), color tag (optional)
- Create, edit, delete cards
- Drag-and-drop: reorder within a column, move between columns

### Persistence
- All state (boards, columns, cards, ordering) persisted to localStorage
- State survives full page reload
- No server, no sync, no export/import in v1

## Tech Stack
- TypeScript
- Vite (dev server via `npm run dev`, production bundle via `npm run build`)
- Vitest + jsdom for testing
- No UI framework (no React, Vue, Svelte, etc.)
- No CSS framework required; plain CSS or CSS modules at the architect's discretion

## Testing Posture
- Unit tests for state management, storage layer, and business logic
- DOM-integration tests via jsdom for rendering and event handlers
- Drag-and-drop interactions are explicitly excluded from automated tests; manual verification only

## Confirmed Constraints
- Pure frontend — no backend code, no API calls
- localStorage is the only persistence mechanism
- TypeScript compiled output, bundled by Vite
- Single-page application; no routing library required (in-app state determines active board)

## Out of Scope for v1
- Due dates
- Labels or tags beyond a single color tag per card
- Checklists or subtasks
- Search or filtering
- Undo/redo
- Multi-device sync or cloud persistence
- Export/import of board data
- User accounts or authentication
- Keyboard-driven interaction beyond standard form inputs

## Key Clarifications from Intake
- Card model is intentionally minimal: title + description + color tag only.
- Drag-and-drop covers three cases: cards within a column, cards across columns, and columns within a board. Boards themselves are not draggable in the sidebar for v1.
- Boards are managed via a sidebar (not a dropdown or separate page) and support rename and delete.
- Build tooling is Vite — full dev server and bundled production output, not bare `tsc`.
- Drag-and-drop is excluded from the automated test suite by explicit decision; the rest of the app should be well-tested.