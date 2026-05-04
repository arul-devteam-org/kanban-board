# Kanban Board

A browser-based Kanban board application with no backend. All state is persisted in the browser's `localStorage`, allowing your boards, columns, and cards to survive page reloads. Built with vanilla TypeScript, Vite, and tested with Vitest.

## Setup

1. **Install dependencies:**
   ```sh
   npm install
   ```

2. **Start the dev server:**
   ```sh
   npm run dev
   ```
   The application will open in your browser at `http://localhost:5173` (or the next available port).

3. **Build for production:**
   ```sh
   npm run build
   ```
   Output is in the `dist/` directory.

## Usage

### Creating a Board
- Click **"+ Add board"** in the sidebar to create a new board.
- The new board becomes active immediately.

### Managing Boards
- Click a board entry to switch to it.
- Click the **rename** icon to edit its title (press Enter to save, Escape to cancel).
- Click the **delete** icon to remove it (with confirmation); all columns and cards are deleted.

### Creating Columns
- Click **"+ Add column"** in the main area to add a column to the active board.
- Columns appear as vertical stacks; you can have as many as you want.

### Managing Columns
- Click the **rename** icon in a column header to edit its title.
- Click the **delete** icon to remove it and all its cards.
- **Drag-and-drop** the column header to reorder columns.

### Creating and Editing Cards
- Click **"+ Add card"** at the bottom of a column to create a new card.
- Click any card (or its **edit** icon) to open the card editor.
- In the editor:
  - Set a **title** (required, max 100 characters).
  - Add an optional **description** (max 2000 characters).
  - Pick a **color tag** from the 8 available colors, or leave it unset.
- Click **Save** to persist changes, or **Cancel** (or click outside) to discard.

### Managing Cards
- Click the **delete** icon on a card to remove it.
- **Drag and drop** cards to:
  - Reorder them within a column.
  - Move them to a different column.

## Data Persistence

All state is stored in `localStorage` under four keys:
- `kanban_v1_boards` — all board objects
- `kanban_v1_columns` — all column objects
- `kanban_v1_cards` — all card objects
- `kanban_v1_activeBoard` — the currently active board ID

State is written to storage on every mutation (create, update, delete, reorder). On startup, any orphaned references are cleaned up automatically, and storage is restored to a consistent state.

**Clearing storage** will reset the app to an empty board list. You can do this via your browser's developer tools (Application > Local Storage) if needed.

## Development

### Run Tests
```sh
npm test
```

Run tests with coverage:
```sh
npm test -- --coverage
```

### Code Quality
- **Type check:** `npm run type-check`
- **Lint:** `npm run lint` (if configured)
- **Format:** `npm run format` (if configured)

### Project Structure
- **`src/`** — TypeScript source code
  - **`store/`** — State management and localStorage persistence
  - **`ui/`** — DOM rendering and event handling
  - **`types/`** — TypeScript type definitions
  - **`main.ts`** — Application entry point
- **`tests/`** — Test files (mirrors `src/` structure)
- **`index.html`** — HTML template

### Testing Notes
- Unit tests cover state management, storage, and business logic.
- DOM-integration tests use jsdom for rendering and event handlers.
- **Drag-and-drop interactions are manual-only** and not automated; verify them manually in the browser.

## Browser Compatibility

Requires a modern browser with support for:
- ES2020+
- localStorage
- CSS Grid / Flexbox

Tested on Chrome, Firefox, Safari, and Edge (latest versions).

## Limitations (v1)

The following are intentionally out of scope:
- Due dates
- Multiple tags or labels per card (only one optional color tag)
- Checklists or subtasks
- Search and filtering
- Undo/redo
- Cloud sync or multi-device persistence
- Export/import
- User accounts or authentication
- Mobile / responsive design (desktop only)

---

## License

[Add your license here, e.g., MIT]
