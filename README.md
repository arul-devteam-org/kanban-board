# Kanban Board

A browser-based Kanban board application with drag-and-drop support for columns and cards. All state is persisted to the browser's localStorage, with no backend or external frameworks required.

## Features

- **Multiple boards** — create, rename, and delete boards from a sidebar
- **Customizable columns** — add, rename, delete, and reorder columns within each board
- **Task cards** — create and edit cards with a title, optional description, and optional color tag
- **Drag-and-drop** — reorder cards within a column, move cards between columns, or reorder columns
- **Full persistence** — all boards, columns, and cards survive page reloads via localStorage

## Setup

### Prerequisites
- Node.js 16+ and npm

### Installation

```bash
npm install
```

## Development

### Run the dev server
```bash
npm run dev
```

Opens the application at `http://localhost:5173`. The page auto-reloads as you modify source files.

### Run tests
```bash
npm run test
```

Runs all unit and integration tests with Vitest. Tests cover state management, storage operations, and DOM rendering. **Drag-and-drop interactions are excluded from automated tests and must be verified manually.**

### Type check
```bash
npm run type-check
```

### Lint
```bash
npm run lint
```

### Build for production
```bash
npm run build
```

Creates an optimized bundle in `dist/`.

### Preview the production build locally
```bash
npm run preview
```

## Usage

### Creating a Board
Click **"+ Add board"** at the bottom of the sidebar, enter a name, and press Enter or click outside to create. The new board becomes active immediately.

### Managing Boards
- **Click** a board name to switch to it
- **Click the edit icon** (pencil) to rename the board
- **Click the delete icon** (trash) to delete the board and all its columns and cards

### Adding Columns
Click **"+ Add column"** at the right of the column row to add a new column to the active board. Type a name and press Enter to create.

### Renaming and Deleting Columns
- **Click the edit icon** on a column header to rename
- **Click the delete icon** to remove the column and all its cards

### Creating Cards
Click **"+ Add card"** at the bottom of any column. A modal opens where you can:
- Enter a title (required, max 100 characters)
- Enter an optional description (max 2000 characters)
- Select an optional color tag from 8 predefined colors, or leave it unset

Click **Save** to create the card or **Cancel** to discard.

### Editing Cards
Click the **edit icon** on a card or click the card body to open the edit modal. Make changes and click **Save** to persist them.

### Deleting Cards
Click the **delete icon** on a card. A confirmation prompt appears before deletion.

### Drag-and-Drop
- **Reorder columns**: drag a column header to a new position within the row
- **Reorder cards**: drag a card to a new position within the same column
- **Move cards between columns**: drag a card to another column

## Data Persistence

All state is stored in your browser's localStorage under four keys:
- `kanban_v1_boards` — list of all boards
- `kanban_v1_columns` — list of all columns
- `kanban_v1_cards` — list of all cards
- `kanban_v1_activeBoard` — ID of the currently active board

If you clear your browser's local storage or use a private/incognito window, all boards are lost. To preserve your data, use a regular browsing session.

## Architecture

The application is organized into:
- **State management** — in-memory store synchronized with localStorage
- **DOM rendering** — vanilla JavaScript with no framework
- **Event handling** — delegated event listeners for efficiency
- **Storage layer** — handles all localStorage reads/writes with integrity checks on startup

## Testing

Run `npm run test` to execute the test suite. Tests cover:
- **State operations** — creating, updating, deleting boards, columns, and cards
- **Storage integrity** — persistence and restoration across reloads
- **DOM rendering** — sidebar, board view, modals, and form validation
- **Event handling** — button clicks, form submissions, and inline edits

Drag-and-drop interactions are tested manually due to the complexity of simulating native drag events in jsdom.

## Browser Support

Modern browsers (Chrome, Firefox, Safari, Edge) with support for ES2020+ and localStorage.

## License

MIT
