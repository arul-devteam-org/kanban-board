# Kanban Board

A browser-based Kanban board application with no backend, no framework, and all state persisted to localStorage. Organize your work into boards, columns, and cards—all within the browser.

## Setup

### Prerequisites
- Node.js 18+ (for `npm`)

### Installation

```bash
npm install
```

This installs all build and test dependencies (TypeScript, Vite, Vitest, jsdom).

## Running

### Development
Start the Vite dev server:
```bash
npm run dev
```
The app opens at `http://localhost:5173` by default. Changes to source files hot-reload automatically.

### Production Build
Bundle the app for deployment:
```bash
npm run build
```
Output is written to `dist/`. Serve the bundled app with any static host.

## Usage

### Boards
- **Create**: Click "+ Add board" in the sidebar to create a new board.
- **Switch**: Click a board entry to make it active.
- **Rename**: Click the rename icon on a board entry and press Enter to commit.
- **Delete**: Click the delete icon on a board entry and confirm.

### Columns
- **Create**: Click "+ Add column" in the active board to add a column.
- **Rename**: Click the rename icon on a column header and press Enter.
- **Delete**: Click the delete icon on a column header and confirm.
- **Reorder**: Drag column headers to rearrange column order (manual verification only; not automated).

### Cards
- **Create**: Click "+ Add card" in a column to open the card modal.
  - Enter a title (required, max 100 characters).
  - Optionally add a description (max 2000 characters).
  - Optionally select a color tag.
  - Click Save to create the card.
- **Edit**: Click a card or its edit icon to open the modal with the card's current data.
- **Delete**: Click the delete icon on a card and confirm.
- **Reorder**: Drag a card to move it within the same column or to a different column (manual verification only).

### Color Tags
Cards support one of eight color options or no color:
- Coral: `#ef9a9a`
- Yellow: `#fff59d`
- Green: `#a5d6a7`
- Blue: `#90caf9`
- Purple: `#ce93d8`
- Orange: `#ffcc80`
- Teal: `#80cbc4`
- Pink: `#f48fb1`

### Persistence
All boards, columns, and cards are automatically persisted to browser localStorage. Your data survives page reloads. localStorage keys are:
- `kanban_v1_boards` — all board objects
- `kanban_v1_columns` — all column objects
- `kanban_v1_cards` — all card objects
- `kanban_v1_activeBoard` — the currently active board ID

## Testing

### Run Tests
```bash
npm run test
```
Runs the Vitest suite with jsdom. Tests cover:
- State management and business logic (create, update, delete, reorder)
- Data persistence to localStorage
- Integrity checks on app startup
- Modal interactions and form validation
- Rendering and DOM event handlers

### Run Tests with Coverage
```bash
npm run test:coverage
```
Generates a coverage report showing line, branch, and function coverage.

### Run Tests in Watch Mode
```bash
npm run test:watch
```
Re-runs tests on file changes; useful during development.

## Type Checking

```bash
npm run type-check
```
Runs the TypeScript compiler in check-only mode to verify type safety.

## Design Decisions

- **No framework**: Pure TypeScript and vanilla DOM APIs for minimal overhead and maximum control.
- **localStorage only**: No backend, no sync. Suitable for single-device workflows.
- **Drag-and-drop exclusion**: Drag-and-drop interactions (reorder columns, reorder/move cards) are tested manually; automated tests focus on create, read, update, delete operations and state persistence.
- **Single-page app**: No routing. The active board is determined by in-memory state, not URL.
- **Desktop-only layout**: UI is optimized for desktop viewports (~240 px sidebar + flexible main area). No responsive design for v1.

## Project Structure

- `src/` — TypeScript source code
  - `index.ts` — Application entry point
  - `state/` — State management and business logic
  - `storage/` — localStorage read/write and integrity checks
  - `dom/` — DOM rendering and event handling
- `src/__tests__/` — Test suites (mirroring source structure)
- `index.html` — HTML entry point (Vite)
- `vite.config.ts` — Vite configuration
- `vitest.config.ts` — Vitest configuration
- `tsconfig.json` — TypeScript configuration

## Limitations

- No due dates, labels, checklists, or subtasks.
- No undo/redo.
- No search or filtering.
- No export/import.
- No multi-device sync.
- No accounts or authentication.
- Single browser, single device only.

## License

MIT
