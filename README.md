# Kanban Board

A lightweight, browser-based Kanban board application. Create and manage multiple boards with customizable columns and cards, all persisted to the browser's localStorage. No backend, no external UI frameworks—pure TypeScript and vanilla DOM.

## Features

- **Multiple Boards** — create, rename, and delete boards; switch between them instantly
- **Customizable Columns** — add columns to organize workflow stages, reorder them via drag-and-drop
- **Task Cards** — create cards with a title, description, and optional color tag; edit or delete as needed
- **Drag-and-Drop** — reorder cards within a column, move cards between columns, or rearrange columns
- **Persistent Storage** — all state survives page reloads via localStorage
- **No Backend** — runs entirely in the browser; no server or API calls required

## Setup

### Prerequisites
- Node.js 16+ and npm

### Installation
```bash
npm install
```

### Development Server
```bash
npm run dev
```

Opens a local dev server (typically at `http://localhost:5173`). The app reloads automatically as you edit source files.

### Production Build
```bash
npm run build
```

Generates a bundled, optimized build in the `dist/` directory. Serve the contents of `dist/` with any static file server.

## Usage

### Creating a Board
Click **"+ Add board"** at the bottom of the sidebar. Enter a board name and press Enter. The new board becomes active immediately.

### Managing Boards
- **Switch boards** — click a board name in the sidebar
- **Rename** — click the rename icon next to a board name; press Enter to save or Escape to cancel
- **Delete** — click the delete icon; confirm in the prompt

### Creating Columns
Within an active board, click **"+ Add column"** at the right end of the column row. Enter a column name and press Enter.

### Managing Columns
- **Rename** — click the rename icon in the column header; press Enter to save or Escape to cancel
- **Delete** — click the delete icon; confirm the prompt
- **Reorder** — drag a column header to move it left or right

### Creating Cards
Click **"+ Add card"** at the bottom of a column. The card modal opens with fields for:
- **Title** (required, max 100 characters)
- **Description** (optional, max 2000 characters)
- **Color tag** (choose one of 8 colors or leave untagged)

Click **Save** to create the card or **Cancel** to discard.

### Managing Cards
- **Edit** — click a card or its edit icon to open the card modal with current values pre-filled
- **Delete** — click the delete icon on a card; confirm the prompt
- **Reorder** — drag a card up or down within its column
- **Move to another column** — drag a card from one column and drop it in another

### Storage & Persistence
All data is automatically saved to your browser's localStorage whenever you create, edit, or delete any item. Reload the page—your boards and cards will be exactly as you left them.

## Development

### Running Tests
```bash
npm run test
```

Runs the test suite once.

### Watching Tests
```bash
npm run test:watch
```

Runs tests in watch mode; re-runs on file changes.

### Type Checking
```bash
npm run type-check
```

Checks TypeScript types without emitting code.

### Linting
```bash
npm run lint
```

Runs ESLint on the source directory.

### Code Structure
- `src/` — TypeScript source files
- `src/main.ts` — entry point
- `src/dom/` — DOM rendering and event handlers
- `src/storage/` — localStorage persistence layer
- `src/types/` — TypeScript type definitions
- `src/utils/` — utility functions

### Test Coverage
Tests cover:
- **State management** — board, column, and card CRUD operations
- **Storage** — localStorage persistence and integrity checks
- **Business logic** — validation, ID generation, ordering semantics
- **DOM rendering** — card, column, and board rendering; event binding

Drag-and-drop interactions are excluded from automated tests and verified manually.

### Building Documentation
Documentation is maintained in plain Markdown files throughout the codebase. No generated docs are built; inline comments explain non-obvious logic.

## Architecture Notes

### Data Model
The app models three entities:
- **Board** — contains an ordered list of columns
- **Column** — contains an ordered list of cards
- **Card** — contains a title, description, and optional color

Order is determined by arrays of IDs (`columnIds` in a board, `cardIds` in a column), not positional integers.

### Storage Contract
State is persisted across four localStorage keys:
- `kanban_v1_boards` — all boards
- `kanban_v1_columns` — all columns
- `kanban_v1_cards` — all cards
- `kanban_v1_activeBoard` — the currently active board ID (or null)

The `_v1_` segment enables future schema migrations without breaking existing data. On startup, the app performs an integrity check to remove orphaned references and corrupt data.

### No Frameworks
The DOM is built and updated via vanilla JavaScript. Event handlers are attached via `addEventListener`. State is managed in memory with explicit writes to localStorage after each mutation.

## Limitations

- **Desktop only** — no responsive layout for mobile or tablet
- **Single device** — no multi-device sync; data is local to the browser
- **No undo/redo** — deletions are final
- **No advanced features** — no due dates, checklists, search, or filtering in v1

## License

MIT
