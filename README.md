# Kanban Board

A pure browser-based Kanban board application. Organize tasks across multiple boards, columns, and cards with full state persistence in the browser's localStorage. No backend required — everything runs in the browser.

## Features

- **Multiple Boards** – Create, rename, and delete boards to organize separate projects
- **Columns** – Customize columns for each board; reorder via drag-and-drop
- **Cards** – Add tasks with optional descriptions and color tags; drag between columns to advance work
- **Persistence** – All state saved to localStorage; survives page reloads
- **No Backend** – Pure frontend application; works offline

## Setup

### Prerequisites
- Node.js 18+ and npm

### Install and Run

```bash
# Install dependencies
npm install

# Start the dev server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Run tests in watch mode
npm test -- --watch
```

## Usage

### Creating and Managing Boards
- Click **"+ Add board"** in the sidebar to create a new board
- Click a board name to switch to it
- Use the **rename** icon to change a board's title
- Use the **delete** icon to remove a board (and all its columns and cards)

### Working with Columns
- Click **"+ Add column"** to add a workflow stage
- Rename columns using the **rename** icon in the column header
- Delete columns with the **delete** icon
- Drag column headers to reorder columns within a board

### Creating and Editing Cards
- Click **"+ Add card"** at the bottom of any column
- In the card modal, enter a title (required), description (optional), and pick a color tag if desired
- Click **Save** to create or update the card
- Click a card to edit it; click the **edit** icon for the same effect
- Click the **delete** icon to remove a card

### Reordering Tasks
- Drag a card up or down to reorder it within a column
- Drag a card to a different column to advance it through workflow stages
- Drag a column header left or right to reorder columns

## Development

### Running Tests

```bash
# Run all tests once
npm test

# Watch mode: tests re-run on file changes
npm test -- --watch

# Run a specific test file
npm test -- src/path/to/test.ts
```

Test coverage includes:
- **Unit tests** for state management, storage, and business logic
- **DOM integration tests** via jsdom for rendering and event handlers
- **Drag-and-drop** is manually verified only (not automated)

### Project Structure

```
src/
├── main.ts              # Application entry point
├── storage.ts           # localStorage persistence layer
├── state.ts             # In-memory state management
├── dom.ts               # DOM rendering and event handling
└── __tests__/           # Test files (mirroring src structure)
```

### Tech Stack

- **TypeScript** – Type safety for all business logic
- **Vite** – Fast dev server and optimized production builds
- **Vitest + jsdom** – Unit and integration testing
- **Vanilla JS** – No UI framework; plain HTML, CSS, and TypeScript
- **localStorage** – Single persistence mechanism

## Notes

### Storage
- All state is persisted to `localStorage` under keys prefixed with `kanban_v1_`
- No cloud sync, no export/import, no multi-device support in v1
- Reloading the page restores your boards, columns, and cards exactly as you left them

### Constraints
- Single-page application — no routing library
- Desktop layout only — no mobile responsiveness
- Drag-and-drop is not covered by automated tests; manual testing recommended for reordering flows

### Browser Support
Works in any modern browser with `localStorage` support (Chrome, Firefox, Safari, Edge).

## License

MIT
