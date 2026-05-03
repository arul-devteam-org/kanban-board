# Module Decomposition

## Overview

All source lives under `src/`. Each module is a single TypeScript file (or `index.ts` re-exporting from a directory when noted). Modules are layered: utilities → storage → state → rendering → wiring → bootstrap. No module may import from a layer above it except through explicitly defined interfaces.

```
src/
  utils/
    uuid.ts
    colors.ts
  storage/
    storage.ts
  state/
    types.ts
    store.ts
  render/
    sidebar.ts
    boardView.ts
    column.ts
    card.ts
    modal.ts
    inlineRename.ts
  wiring/
    events.ts
    dragdrop.ts
  main.ts
  style.css
```

---

## Module Specifications

---

### `src/utils/uuid.ts`

**Responsibility:** Generates RFC 4122 UUID v4 strings. Thin wrapper around `crypto.randomUUID()` with a fallback implementation for environments where it is unavailable (jsdom in tests). No dependencies on any other project module.

**Testability:** Unit-testable.

**Exported API:**
```typescript
/** Returns a UUID v4 string, e.g. "110e8400-e29b-41d4-a716-446655440000" */
export function generateId(): string;
```

**Dependencies:** none

---

### `src/utils/colors.ts`

**Responsibility:** Defines the exhaustive list of the eight allowed card color hex values and a sentinel for "no color". Provides a type guard to validate that an arbitrary string is one of the allowed values. Single source of truth for color constants; all other modules import from here rather than hard-coding hex strings.

**Testability:** Unit-testable.

**Exported API:**
```typescript
/** The eight allowed card color hex strings. */
export const CARD_COLORS: readonly [
  '#ef9a9a', '#fff59d', '#a5d6a7', '#90caf9',
  '#ce93d8', '#ffcc80', '#80cbc4', '#f48fb1'
];

/** Union type of the eight hex literals. */
export type CardColor =
  | '#ef9a9a' | '#fff59d' | '#a5d6a7' | '#90caf9'
  | '#ce93d8' | '#ffcc80' | '#80cbc4' | '#f48fb1';

/** Returns true if value is one of the eight allowed colors. */
export function isCardColor(value: unknown): value is CardColor;
```

**Dependencies:** none

---

### `src/state/types.ts`

**Responsibility:** Declares all shared TypeScript interfaces and types for domain entities (Board, Column, Card) and the top-level AppState shape. This file is a pure type declaration — no runtime values. All other modules import entity types from here.

**Testability:** No runtime code; type-checked by `tsc` only.

**Exported API:**
```typescript
import type { CardColor } from '../utils/colors';

export interface Board {
  id: string;
  title: string;
  columnIds: string[];
  createdAt: number;
}

export interface Column {
  id: string;
  boardId: string;
  title: string;
  cardIds: string[];
}

export interface Card {
  id: string;
  columnId: string;
  title: string;
  description: string;
  color: CardColor | null;
}

export interface AppState {
  boards: Board[];
  columns: Column[];
  cards: Card[];
  activeBoard: string | null;
}
```

**Dependencies:** `src/utils/colors.ts`

---

### `src/storage/storage.ts`

**Responsibility:** Owns all interaction with `localStorage`. Implements the four-key persistence contract (`kanban_v1_boards`, `kanban_v1_columns`, `kanban_v1_cards`, `kanban_v1_activeBoard`). Provides load (parse + integrity-check + write-back) and save (synchronous full-write) operations. Contains the startup integrity check that removes orphaned IDs and discards orphaned entities. Catches `QuotaExceededError` on write and calls a provided error callback instead of throwing. Never holds in-memory state itself — it receives state as arguments and returns parsed state.

**Testability:** Unit-testable (jsdom provides `localStorage`).

**Exported API:**
```typescript
import type { AppState } from '../state/types';

/**
 * Reads all four localStorage keys, parses them, runs the integrity
 * check, writes corrected state back to localStorage, and returns
 * the corrected AppState. On any parse failure for a collection key
 * that collection is initialised to []. If activeBoard references a
 * non-existent board after integrity check it is set to the first
 * board id or null.
 */
export function loadState(): AppState;

/**
 * Serialises and writes all four localStorage keys synchronously.
 * If localStorage.setItem throws (e.g. QuotaExceededError), calls
 * onError with a human-readable message and does not rethrow.
 * @param state  Full application state to persist.
 * @param onError Callback invoked with error message if write fails.
 */
export function saveState(
  state: AppState,
  onError: (message: string) => void
): void;

/**
 * localStorage key constants — exported for use in tests.
 */
export const STORAGE_KEYS: {
  readonly boards: 'kanban_v1_boards';
  readonly columns: 'kanban_v1_columns';
  readonly cards: 'kanban_v1_cards';
  readonly activeBoard: 'kanban_v1_activeBoard';
};
```

**Dependencies:** `src/state/types.ts`, `src/utils/colors.ts`

---

### `src/state/store.ts`

**Responsibility:** Owns the singleton in-memory `AppState` and exposes every mutation operation the application needs. Each mutation updates in-memory state then calls `saveState`. Ordering operations (reorder columns, move/reorder cards) manipulate the `columnIds` / `cardIds` arrays directly. Exposes a read accessor for the current state. Does not interact with the DOM. Accepts an `onSaveError` callback at initialisation time that is forwarded to `saveState`.

**Testability:** Unit-testable.

**Exported API:**
```typescript
import type { AppState, Board, Column, Card } from './types';
import type { CardColor } from '../utils/colors';

/**
 * Initialises the store with state loaded from storage and registers
 * the save-error callback. Must be called once before any other
 * store function.
 */
export function initStore(
  initial: AppState,
  onSaveError: (message: string) => void
): void;

/** Returns a read-only snapshot of current in-memory state. */
export function getState(): Readonly<AppState>;

// ── Board mutations ────────────────────────────────────────────────

/** Creates a board, appends it, sets it as activeBoard. Returns new Board. */
export function createBoard(title: string): Board;

/** Updates Board.title. No-ops if board not found. */
export function renameBoard(boardId: string, newTitle: string): void;

/**
 * Deletes the board and all its columns and cards.
 * Updates activeBoard: next remaining board or null.
 */
export function deleteBoard(boardId: string): void;

/** Sets activeBoard. No-ops if id already active. */
export function setActiveBoard(boardId: string): void;

// ── Column mutations ───────────────────────────────────────────────

/** Creates a column, appends its id to Board.columnIds. Returns new Column. */
export function createColumn(boardId: string, title: string): Column;

/** Updates Column.title. No-ops if column not found. */
export function renameColumn(columnId: string, newTitle: string): void;

/**
 * Deletes the column and all its cards.
 * Removes column id from Board.columnIds.
 */
export function deleteColumn(columnId: string): void;

/**
 * Reorders a column within its board.
 * Removes columnId from Board.columnIds at its current position and
 * inserts it at toIndex. No-op if fromIndex === toIndex.
 */
export function moveColumn(boardId: string, columnId: string, toIndex: number): void;

// ── Card mutations ─────────────────────────────────────────────────

/**
 * Creates a card, appends its id to Column.cardIds. Returns new Card.
 * description defaults to ''. color defaults to null.
 */
export function createCard(
  columnId: string,
  title: string,
  description: string,
  color: CardColor | null
): Card;

/**
 * Updates Card fields. Partial — only supplied fields are changed.
 * No-op if card not found.
 */
export function updateCard(
  cardId: string,
  fields: { title?: string; description?: string; color?: CardColor | null }
): void;

/** Deletes the card and removes its id from Column.cardIds. */
export function deleteCard(cardId: string): void;

/**
 * Moves a card to a position within the same or a different column.
 * Removes cardId from sourceColumn.cardIds, inserts at toIndex in
 * targetColumn.cardIds, updates Card.columnId if column changed.
 * No-op if same column and same index.
 */
export function moveCard(
  cardId: string,
  toColumnId: string,
  toIndex: number
): void;
```

**Dependencies:** `src/state/types.ts`, `src/utils/uuid.ts`, `src/storage/storage.ts`

---

### `src/render/inlineRename.ts`

**Responsibility:** Encapsulates the inline rename interaction pattern used by both boards (in the sidebar) and columns (in the board view). Given a container element and callbacks, it replaces the title text node with a focused `<input>`, handles Enter/Escape/blur, and calls the appropriate commit or cancel callback. Purely a DOM utility — it does not call store mutations itself; the caller supplies `onCommit`.

**Testability:** jsdom-integration-testable.

**Exported API:**
```typescript
export interface InlineRenameOptions {
  /** The element whose text content is the current title. */
  titleEl: HTMLElement;
  /** Current title value, pre-filled in the input. */
  currentTitle: string;
  /** Max character length; maps to input maxlength attribute. Default 100. */
  maxLength?: number;
  /**
   * Called with the trimmed new title when Enter is pressed or blur
   * occurs with a non-empty trimmed value.
   */
  onCommit: (newTitle: string) => void;
  /** Called when Escape is pressed or blur occurs with an empty trimmed value. */
  onCancel: () => void;
}

/**
 * Activates inline rename on titleEl. Replaces it with an <input>,
 * focuses it, and sets up Enter/Escape/blur handlers.
 * Returns a cleanup function that restores the original element
 * (called internally on commit or cancel; exposed for forced teardown).
 */
export function activateInlineRename(options: InlineRenameOptions): () => void;
```

**Dependencies:** none

---

### `src/render/modal.ts`

**Responsibility:** Renders and manages the card create/edit modal. Owns the modal DOM element (created once, shown/hidden). Provides `openModal` (create mode) and `openEditModal` (edit mode). Handles internal form validation (empty title guard), color swatch selection, Save and Cancel buttons, and outside-click dismissal. On a successful Save it calls the supplied `onSave` callback with the collected field values; on Cancel/outside-click it calls `onCancel`. Never writes to the store directly — the caller decides what to do with the result.

**Testability:** jsdom-integration-testable.

**Exported API:**
```typescript
import type { Card } from '../state/types';
import type { CardColor } from '../utils/colors';

export interface CardFormValues {
  title: string;
  description: string;
  color: CardColor | null;
}

export interface ModalCallbacks {
  onSave: (values: CardFormValues) => void;
  onCancel: () => void;
}

/**
 * Mounts the modal overlay element into document.body.
 * Must be called once during app bootstrap before open* calls.
 */
export function initModal(): void;

/**
 * Opens the modal in create mode with blank fields and no color selected.
 */
export function openCreateModal(callbacks: ModalCallbacks): void;

/**
 * Opens the modal in edit mode pre-filled with the card's current values.
 */
export function openEditModal(card: Card, callbacks: ModalCallbacks): void;

/**
 * Programmatically closes the modal without firing any callback.
 * Used when external state changes make the modal irrelevant.
 */
export function closeModal(): void;

/** Returns true if the modal is currently open. */
export function isModalOpen(): boolean;
```

**Dependencies:** `src/state/types.ts`, `src/utils/colors.ts`

---

### `src/render/card.ts`

**Responsibility:** Creates and updates individual card DOM elements. Given a `Card` object, renders the color indicator, title, description preview, edit icon, and delete icon. Exposes a factory that returns the card element together with a method to update its content in-place (for post-edit re-render). Does not register drag listeners — those are attached by `dragdrop.ts`. Accepts event callbacks for edit and delete actions rather than importing store or modal directly.

**Testability:** jsdom-integration-testable.

**Exported API:**
```typescript
import type { Card } from '../state/types';

export interface CardCallbacks {
  onEdit: (cardId: string) => void;
  onDelete: (cardId: string) => void;
}

export interface CardElement {
  /** The root <li> element for the card. */
  el: HTMLLIElement;
  /** Re-renders the card's content in-place with updated Card data. */
  update: (card: Card) => void;
}

/**
 * Creates a card DOM element for the given Card.
 * data-card-id attribute is set on the root element.
 */
export function createCardElement(card: Card, callbacks: CardCallbacks): CardElement;
```

**Dependencies:** `src/state/types.ts`, `src/utils/colors.ts`

---

### `src/render/column.ts`

**Responsibility:** Renders a single column: header (title, rename action, delete action), the ordered list of card elements, and the "+ Add card" button. Manages the card element cache for this column (keyed by card ID) so individual cards can be updated or removed without a full column re-render. Delegates inline rename to `inlineRename.ts`. Delegates card element creation to `card.ts`. Accepts all interaction callbacks from the caller rather than importing the store directly. Does not register drag listeners — those are attached by `dragdrop.ts`.

**Testability:** jsdom-integration-testable.

**Exported API:**
```typescript
import type { Column, Card } from '../state/types';

export interface ColumnCallbacks {
  onRename: (columnId: string, newTitle: string) => void;
  onDelete: (columnId: string) => void;
  onAddCard: (columnId: string) => void;
  onEditCard: (cardId: string) => void;
  onDeleteCard: (cardId: string) => void;
}

export interface ColumnElement {
  /** Root <article> element for the column. data-column-id set. */
  el: HTMLElement;
  /**
   * Fully re-renders the card list based on the provided ordered cards.
   * Reuses existing card elements where possible.
   */
  updateCards: (cards: Card[]) => void;
  /** Updates the column header title text. */
  updateTitle: (newTitle: string) => void;
}

/**
 * Creates a column DOM element.
 * @param column  Column data.
 * @param cards   Ordered array of Card objects belonging to this column.
 */
export function createColumnElement(
  column: Column,
  cards: Card[],
  callbacks: ColumnCallbacks
): ColumnElement;
```

**Dependencies:** `src/state/types.ts`, `src/render/card.ts`, `src/render/inlineRename.ts`

---

### `src/render/boardView.ts`

**Responsibility:** Renders the main content area: the active board title, the horizontal column strip, and the "+ Add column" button. Owns the column element cache (keyed by column ID) so individual columns can be added, removed, or updated without full re-render. Manages the "add column" inline input flow (show input at end of strip, validate, call `onAddColumn`). Shows the empty-state message when no board is active. Delegates column element creation/update to `column.ts`. Does not register drag listeners.

**Testability:** jsdom-integration-testable.

**Exported API:**
```typescript
import type { Board, Column, Card } from '../state/types';

export interface BoardViewCallbacks {
  onAddColumn: (title: string) => void;
  onRenameColumn: (columnId: string, newTitle: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onAddCard: (columnId: string) => void;
  onEditCard: (cardId: string) => void;
  onDeleteCard: (cardId: string) => void;
}

/**
 * Mounts the board view into the provided container element.
 * Must be called once during bootstrap.
 */
export function initBoardView(
  container: HTMLElement,
  callbacks: BoardViewCallbacks
): void;

/**
 * Full re-render of the board view for the given board.
 * Replaces column strip content. Reuses column elements where possible.
 * @param board    Active board, or null to show empty state.
 * @param columns  Ordered Column objects for this board.
 * @param cards    All Card objects (filtered internally by columnId).
 */
export function renderBoard(
  board: Board | null,
  columns: Column[],
  cards: Card[]
): void;

/**
 * Updates a single column's card list without re-rendering the whole board.
 * No-op if columnId is not currently rendered.
 */
export function updateColumnCards(columnId: string, cards: Card[]): void;

/**
 * Updates a single column's header title.
 * No-op if columnId is not currently rendered.
 */
export function updateColumnTitle(columnId: string, newTitle: string): void;

/**
 * Returns the root element of the column strip (used by dragdrop.ts
 * to attach drag-over listeners).
 */
export function getColumnStripEl(): HTMLElement;
```

**Dependencies:** `src/state/types.ts`, `src/render/column.ts`

---

### `src/render/sidebar.ts`

**Responsibility:** Renders the sidebar: the "Boards" heading, the scrollable board list, and the "+ Add board" button. Manages the "add board" inline input flow (validate, call `onAddBoard`). Each board entry shows the title, rename icon, and delete icon; the active board entry carries a CSS class. Handles inline rename for board entries via `inlineRename.ts`. Accepts all interaction callbacks from the caller; does not import the store directly.

**Testability:** jsdom-integration-testable.

**Exported API:**
```typescript
import type { Board } from '../state/types';

export interface SidebarCallbacks {
  onSelectBoard: (boardId: string) => void;
  onAddBoard: (title: string) => void;
  onRenameBoard: (boardId: string, newTitle: string) => void;
  onDeleteBoard: (boardId: string) => void;
}

/**
 * Mounts the sidebar into the provided container element.
 * Must be called once during bootstrap.
 */
export function initSidebar(
  container: HTMLElement,
  callbacks: SidebarCallbacks
): void;

/**
 * Re-renders the board list.
 * @param boards       All boards in display order.
 * @param activeBoardId  ID of the currently active board, or null.
 */
export function renderSidebar(boards: Board[], activeBoardId: string | null): void;
```

**Dependencies:** `src/state/types.ts`, `src/render/inlineRename.ts`

---

### `src/wiring/events.ts`

**Responsibility:** Wires the application together: receives interaction callbacks from render modules, calls store mutations, then calls render functions with updated state. This is the only module that imports both the store and the render modules simultaneously. Also owns the storage-error toast: when `onSaveError` fires, it shows a visible dismissible message to the user. Does not contain DOM-creation logic beyond the error toast element.

**Testability:** jsdom-integration-testable (integration test that exercises store + render together).

**Exported API:**
```typescript
/**
 * Registers all event callbacks between the render layer and the
 * store, and initialises the error toast element.
 * Must be called once after initSidebar, initBoardView, and initModal.
 */
export function wireEvents(): void;
```

**Dependencies:** `src/state/store.ts`, `src/render/sidebar.ts`, `src/render/boardView.ts`, `src/render/modal.ts`

---

### `src/wiring/dragdrop.ts`

**Responsibility:** Implements all drag-and-drop behaviour for columns (US-012) and cards within/between columns (US-013, US-014) using the HTML Drag and Drop API. Attaches `dragstart`, `dragover`, `drop`, `dragend` listeners to column and card elements post-render. After a successful drop, calls `moveColumn` or `moveCard` from the store directly, then triggers a re-render via `renderBoard`. Re-registers listeners whenever `renderBoard` is called (via a hook registered with `boardView.ts` or by being called explicitly from `events.ts` after each render). Does not contain business logic; all ordering is delegated to store mutations.

**Testability:** Excluded from automated tests (manual verification only per spec).

**Exported API:**
```typescript
/**
 * Attaches drag-and-drop listeners to all current column and card
 * elements within the board view. Must be called after every
 * renderBoard call.
 */
export function attachDragListeners(): void;
```

**Dependencies:** `src/state/store.ts`, `src/render/boardView.ts`

---

### `src/main.ts`

**Responsibility:** Application entry point. Orchestrates bootstrap in order: (1) load state from storage, (2) initialise the store, (3) mount render modules into their DOM containers, (4) wire events, (5) perform the initial render of sidebar and board view, (6) attach drag listeners. Contains no business logic; delegates everything to the modules above.

**Testability:** Excluded from automated tests (bootstrap orchestration; tested indirectly via integration tests on individual modules).

**Exported API:** none (side-effect entry point, imported by Vite as entry)

**Dependencies:** `src/storage/storage.ts`, `src/state/store.ts`, `src/render/sidebar.ts`, `src/render/boardView.ts`, `src/render/modal.ts`, `src/wiring/events.ts`, `src/wiring/dragdrop.ts`

---

## Dependency Graph (summary)

```
utils/uuid          ← (none)
utils/colors        ← (none)
state/types         ← utils/colors
storage/storage     ← state/types, utils/colors
state/store         ← state/types, utils/uuid, storage/storage
render/inlineRename ← (none)
render/modal        ← state/types, utils/colors
render/card         ← state/types, utils/colors
render/column       ← state/types, render/card, render/inlineRename
render/boardView    ← state/types, render/column
render/sidebar      ← state/types, render/inlineRename
wiring/events       ← state/store, render/sidebar, render/boardView, render/modal
wiring/dragdrop     ← state/store, render/boardView
main.ts             ← storage/storage, state/store, render/sidebar,
                       render/boardView, render/modal,
                       wiring/events, wiring/dragdrop
```

---

## Testability Summary

| Module | Test type |
|---|---|
| `utils/uuid.ts` | Unit |
| `utils/colors.ts` | Unit |
| `state/types.ts` | Type-check only (no runtime) |
| `storage/storage.ts` | Unit (jsdom localStorage) |
| `state/store.ts` | Unit |
| `render/inlineRename.ts` | jsdom integration |
| `render/modal.ts` | jsdom integration |
| `render/card.ts` | jsdom integration |
| `render/column.ts` | jsdom integration |
| `render/boardView.ts` | jsdom integration |
| `render/sidebar.ts` | jsdom integration |
| `wiring/events.ts` | jsdom integration |
| `wiring/dragdrop.ts` | **Excluded — manual verification only** |
| `main.ts` | **Excluded — bootstrap entry point** |

---

## Key Design Decisions

1. **Render modules accept callbacks, never import the store.** This keeps render modules independently testable: tests can supply stub callbacks without needing a live store.

2. **`events.ts` is the single integration seam.** It is the only file that imports both store mutations and render functions. This means the entire data-flow path can be integration-tested by constructing a real DOM in jsdom, calling `wireEvents()`, and simulating user events.

3. **No per-module state.** Render modules maintain a DOM-element cache (not application state). The store in `store.ts` is the single in-memory truth; render modules are always called with fresh data after every mutation.

4. **`dragdrop.ts` is fully isolated.** It is the only module excluded from tests. Isolating it means that every other module can be tested without triggering or mocking drag-and-drop behaviour.

5. **`inlineRename.ts` is shared.** Both sidebar (boards) and board view (columns) use the same inline rename interaction; extracting it avoids duplication and gives it a single test surface.

6. **`modal.ts` is a singleton.** One modal DOM element is created at init and shown/hidden. This matches the spec requirement that only one modal can be open at a time, and avoids repeated DOM creation/destruction on every card action.

7. **CSS is a single `style.css` file.** The spec does not require CSS Modules, and a plain CSS file is simpler to maintain for a project of this scale. Component-specific selectors use `data-*` attributes and BEM-style class names for specificity management.
