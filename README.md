# Kanban Board

A browser-based Kanban board application for organizing tasks across multiple boards and columns. All state is persisted locally in the browser's localStorage — no backend or server required. Built with TypeScript, Vite, and vanilla HTML/CSS.

## Features

- **Multiple boards** — Create, rename, and delete boards via a sidebar
- **Customizable columns** — Add, rename, delete, and reorder columns within each board
- **Task cards** — Create cards with a title, optional description, and color tag; edit and delete as needed
- **Drag-and-drop** — Reorder columns or move cards within/between columns
- **Full persistence** — All data saved to localStorage and restored on page reload
- **Pure frontend** — No server, no backend API, no external runtime dependencies

## Setup

```bash
# Install dependencies
npm install

# Start the development server (runs on http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

## Usage

### Create a Board
Click **+ Add board** at the bottom of the sidebar. Enter a board name and press Enter. The new board becomes active immediately.

### Manage Boards
- **Switch board** — Click a board name in the sidebar to view it
- **Rename board** — Click the rename icon on any board entry; press Enter to save or Escape to cancel
- **Delete board** — Click the delete icon; confirm to remove the board and all its contents

### Manage Columns
- **Add column** — Click **+ Add column** at the right edge of the column row
- **Rename column** — Click the rename icon in the column header; press Enter to save or Escape to cancel
- **Delete column** — Click the delete icon in the column header; confirm to remove the column and all its cards
- **Reorder columns** — Drag any column header to a new position (drag-and-drop)

### Manage Cards
- **Add card** — Click **+ Add card** at the bottom of a column to open the card editor
- **Edit card** — Click a card or the edit icon to open the card editor; modify title, description, and color
- **Delete card** — Click the delete icon on a card; confirm to remove it
- **Move card** — Drag a card to reorder it within the same column or drop it on a different column
- **Set card color** — In the card editor, choose one of 8 colors or "none" (no color)

### Card Editor
The card editor modal appears when you create or edit a card:
- **Title** (required, max 100 characters)
- **Description** (optional, max 2000 characters)
- **Color picker** — 8 color swatches plus a "none" option
- **Save** to persist changes or **Cancel** to discard

## Development

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

Tests are written in Vitest using jsdom for DOM testing. Note: Drag-and-drop interactions are excluded from automated tests and should be verified manually.

### Type Checking
```bash
# Check TypeScript types (if configured)
npm run type-check
```

### Linting
```bash
# Run linter (if configured)
npm run lint
```

## Architecture

The application is structured around three main entities:

- **Board** — A container for columns, with a title and ordered list of column IDs
- **Column** — A container for cards, with a parent board ID and ordered list of card IDs
- **Card** — A task with title, optional description, optional color tag, and parent column ID

All state is stored in the browser's localStorage under four keys (`kanban_v1_boards`, `kanban_v1_columns`, `kanban_v1_cards`, `kanban_v1_activeBoard`). The app loads state once on startup, then works from in-memory state for performance. Every mutation (create, update, delete, reorder) writes all four keys synchronously.

Ordering is maintained by arrays of IDs (`Board.columnIds` and `Column.cardIds`), not by separate position fields. This simplifies reordering logic during drag-and-drop.

On startup, the app performs an integrity check to remove any orphaned IDs (e.g., a card ID in a column that no longer has that card), then writes the cleaned state back.

## Storage

All data is persisted to the browser's localStorage with these keys:

| Key | Content |
|-----|---------|
| `kanban_v1_boards` | JSON array of all Board objects |
| `kanban_v1_columns` | JSON array of all Column objects |
| `kanban_v1_cards` | JSON array of all Card objects |
| `kanban_v1_activeBoard` | ID of the currently active board (or `null`) |

To clear all data, run the following in the browser console:
```javascript
localStorage.removeItem('kanban_v1_boards');
localStorage.removeItem('kanban_v1_columns');
localStorage.removeItem('kanban_v1_cards');
localStorage.removeItem('kanban_v1_activeBoard');
```

Then reload the page.

## Scope and Limitations

This is a v1 MVP. The following are out of scope:

- Due dates, checklists, and subtasks
- Multiple tags/labels (only one color tag per card)
- Search and filtering
- Undo/redo
- Multi-device sync or cloud export/import
- User accounts or authentication
- Keyboard shortcuts beyond standard form inputs
- Responsive mobile layout (desktop only)

## Browser Compatibility

Works in all modern browsers that support:
- ES2020+
- localStorage
- Drag and Drop API
- CSS Grid and Flexbox

Tested on Chrome, Firefox, Safari, and Edge (latest versions).
