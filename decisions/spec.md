# Project Spec

## Data Model

### Entity: Board
```
{
  id: string,          // UUID v4, immutable after creation
  title: string,       // 1–100 characters, trimmed
  columnIds: string[], // ordered array of Column IDs belonging to this board
  createdAt: number    // Unix timestamp ms
}
```

### Entity: Column
```
{
  id: string,       // UUID v4, immutable after creation
  boardId: string,  // parent Board ID
  title: string,    // 1–100 characters, trimmed
  cardIds: string[] // ordered array of Card IDs belonging to this column
}
```

### Entity: Card
```
{
  id: string,           // UUID v4, immutable after creation
  columnId: string,     // parent Column ID
  title: string,        // 1–100 characters, trimmed
  description: string,  // 0–2000 characters, may be empty string
  color: string | null  // one of the 8 allowed hex values, or null
}
```

### Allowed Card Colors
Exactly eight options the user may choose from, plus "none":
`#ef9a9a` `#fff59d` `#a5d6a7` `#90caf9` `#ce93d8` `#ffcc80` `#80cbc4` `#f48fb1`

### Ordering Semantics
- Column order within a board is defined by `Board.columnIds` array.
- Card order within a column is defined by `Column.cardIds` array.
- When an item is moved, the source array has its ID removed and the destination array has the ID inserted at the correct index.
- These arrays are the single source of truth for order; no separate `position` integer field exists.

---

## localStorage Persistence Contract

### Keys
| Key | Value |
|-----|-------|
| `kanban_v1_boards` | JSON array of all Board objects |
| `kanban_v1_columns` | JSON array of all Column objects |
| `kanban_v1_cards` | JSON array of all Card objects |
| `kanban_v1_activeBoard` | string — ID of the currently active board, or `null` |

### Schema Versioning Hook
- The `_v1_` segment in every key name is the version discriminator.
- If a future version changes the schema, new keys with `_v2_` are written; old `_v1_` keys are left untouched until an explicit migration is run.
- For v1, no migration logic is required; the app simply reads `_v1_` keys on startup.

### Write Timing
- Every mutation (create, update, delete, reorder) writes all four keys synchronously to localStorage before the function returns.
- Reads occur only once at application startup; thereafter the app works from in-memory state.
- On startup, if any key is missing or its JSON fails to parse, that collection is initialised to an empty array (or `null` for activeBoard) and immediately written back to localStorage.

### Startup Integrity Check
- After loading, any `columnId` in `Board.columnIds` that has no matching Column object is silently removed from that array.
- Any `cardId` in `Column.cardIds` that has no matching Card object is silently removed.
- Any Column whose `boardId` does not match a loaded Board is discarded.
- Any Card whose `columnId` does not match a loaded Column is discarded.
- The corrected state is written back to localStorage before first render.

---

## UI Layout

### Application Shell
- The viewport is divided into two regions: a fixed-width sidebar on the left (~240 px) and a main content area that fills the remainder.
- The sidebar is always visible on desktop. No responsive/mobile layout is required for v1.

### Sidebar
- Heading "Boards" at the top.
- Below the heading: a scrollable list of board entries, one per board, showing the board title.
- The active board entry is visually distinguished (e.g., highlighted background).
- Clicking a board entry sets it as the active board.
- Each board entry shows an inline **rename** icon/button and a **delete** icon/button.
- At the bottom of the sidebar list: an **"+ Add board"** button.

### Main Content Area — Board View
- Shows the title of the active board at the top.
- Below the title: a horizontal row of columns, each rendered as a vertical card stack.
- At the right end of the column row: a **"+ Add column"** button.
- If no board is active (no boards exist), shows an empty-state message and a prompt to create a board.

### Column Rendering
- Each column has a header showing the column title, a **rename** action, and a **delete** action.
- Below the header: a vertically stacked list of cards in order.
- At the bottom of the card list: a **"+ Add card"** button.
- Columns have a fixed width (~280 px) and scroll vertically if cards overflow the viewport.

### Card Rendering
- Each card shows: a colored left border or top bar if `color` is set (no color indicator if `color` is null), the card title, and (if non-empty) a truncated one-line preview of the description.
- Each card has an **edit** icon and a **delete** icon, visible on hover or always visible on touch.
- Clicking the card body (not the icons) opens the card edit modal.

### Modal: Create / Edit Card
- Triggered by "+ Add card" (create) or clicking a card / edit icon (edit).
- Contains:
  - Text input for title (required, max 100 chars)
  - Textarea for description (optional, max 2000 chars)
  - Color picker: 8 color swatches + a "none" option (clears color)
  - **Save** button and **Cancel** button
- Modal closes on Cancel or successful Save.
- Modal does not close if Save is attempted with an empty title.
- Clicking outside the modal dismisses it (same as Cancel — no save).

### Inline Rename Flow (Boards and Columns)
- Clicking the rename action replaces the title text with an `<input>` pre-filled with the current title.
- Pressing **Enter** or blurring the input commits the rename (if the trimmed value is non-empty).
- Pressing **Escape** cancels and restores the original title.
- If the trimmed value is empty, the rename is not committed; the original title is restored.

---

## User Stories

### US-001: Create a Board
**As** a user **I want** to create a new board **so that** I can organise a new project on its own board.

**Acceptance Criteria**
1. Clicking "+ Add board" opens an inline input in the sidebar (or a prompt) where the user types the board name.
2. Submitting a non-empty name creates a Board object with a unique UUID, the trimmed title, an empty `columnIds` array, and the current timestamp, then writes all localStorage keys.
3. The new board immediately appears in the sidebar list.
4. The new board becomes the active board immediately after creation.
5. The main content area shows the new board title and an empty column row with the "+ Add column" button.
6. If the submitted title (after trimming) is empty, no board is created and an inline validation message "Title is required" is shown.
7. Board title is stored as trimmed; leading/trailing whitespace is never persisted.

**Edge Cases**
- Submitting with only whitespace: validation fires, no board created.
- Title of exactly 100 characters: accepted and saved.
- Title of 101 characters: the input prevents entry beyond 100 characters (via `maxlength="100"` attribute); the 101st character is never typed.

---

### US-002: Rename a Board
**As** a user **I want** to rename an existing board **so that** its title stays accurate.

**Acceptance Criteria**
1. Clicking the rename icon on a board entry in the sidebar replaces the title text with an `<input>` pre-filled with the current title and focuses the input.
2. Pressing Enter with a non-empty trimmed value updates `Board.title` in memory and localStorage, and the sidebar entry immediately displays the new title.
3. The input is replaced by the (updated) title text after a successful commit.
4. Pressing Escape cancels the edit; the sidebar entry shows the original title unchanged; localStorage is not written.
5. Blurring the input with a non-empty trimmed value commits the rename (same as Enter).
6. Blurring the input with an empty trimmed value cancels the rename and restores the original title; localStorage is not written.
7. If the active board is renamed, the main content area title updates to match.

**Edge Cases**
- Rename to the same title: allowed (write still occurs; no error).
- Rename to a title that matches another board: allowed (no uniqueness constraint on board titles).
- Title of exactly 100 characters: accepted.

---

### US-003: Delete a Board
**As** a user **I want** to delete a board **so that** I can remove boards I no longer need.

**Acceptance Criteria**
1. Clicking the delete icon on a board entry shows a confirmation prompt (native `confirm()` dialog or inline) with the message "Delete board \"[title]\" and all its columns and cards? This cannot be undone."
2. Confirming deletion removes the Board object, all Column objects whose `boardId` matches, and all Card objects whose `columnId` matched any of those columns from in-memory state and from localStorage.
3. The deleted board no longer appears in the sidebar.
4. If the deleted board was the active board: if other boards exist, the first board in the sidebar list becomes active; if no boards remain, the main content area shows the empty-state message.
5. Cancelling the confirmation dialog makes no changes to state or localStorage.

**Edge Cases**
- Deleting the only board: sidebar shows empty list; main area shows empty-state message; `kanban_v1_activeBoard` is written as `null`.
- Deleting a board with 0 columns and 0 cards: proceeds identically to a populated board.

---

### US-004: Switch Active Board
**As** a user **I want** to click a board in the sidebar **so that** I can view and work on that board.

**Acceptance Criteria**
1. Clicking a board entry in the sidebar (not on the rename or delete icon) sets that board as the active board.
2. The clicked entry is visually highlighted as active; the previously active entry loses the highlight.
3. The main content area renders the selected board's columns and cards in their stored order.
4. `kanban_v1_activeBoard` is updated in localStorage with the new board's ID.
5. The switch is immediate — no loading state required.

**Edge Cases**
- Clicking the already-active board entry: no state change, no localStorage write, UI unchanged.

---

### US-005: Add a Column
**As** a user **I want** to add a column to the active board **so that** I can organise cards into workflow stages.

**Acceptance Criteria**
1. Clicking "+ Add column" opens an inline input at the end of the column row for the user to type the column name.
2. Submitting a non-empty trimmed name creates a Column object with a unique UUID, the trimmed title, the active board's ID, and an empty `cardIds` array, appends its ID to `Board.columnIds`, and writes all localStorage keys.
3. The new column appears immediately at the rightmost position in the board view (before the "+ Add column" button).
4. If the submitted title is empty after trimming, no column is created; an inline validation message "Title is required" is shown adjacent to the input.
5. The new column renders with an empty card list and a "+ Add card" button.

**Edge Cases**
- Adding a column to a board that already has 0 columns: the column becomes the sole column; board previously showed empty-column state, now shows the column.
- Title exactly 100 characters: accepted.
- Pressing Escape on the new-column input: discards the input; no column is created.

---

### US-006: Rename a Column
**As** a user **I want** to rename a column **so that** its label reflects the current workflow stage.

**Acceptance Criteria**
1. Clicking the rename action on a column header replaces the title with an `<input>` pre-filled with the current title and focused.
2. Committing (Enter or blur) with a non-empty trimmed value updates `Column.title` in memory and localStorage; the column header immediately shows the new title.
3. Pressing Escape cancels; the column header shows the original title; localStorage is not written.
4. Committing with an empty trimmed value cancels the rename and restores the original title; localStorage is not written.

**Edge Cases**
- Rename to the same title: accepted, write occurs.
- Rename while a card modal is open on the same column: the modal remains open; rename proceeds independently.

---

### US-007: Delete a Column
**As** a user **I want** to delete a column **so that** I can remove stages that are no longer relevant.

**Acceptance Criteria**
1. Clicking the delete action on a column header shows a confirmation prompt with the message "Delete column \"[title]\" and all its cards? This cannot be undone."
2. Confirming deletion removes the Column object and all Card objects with matching `columnId` from memory and localStorage, and removes the column's ID from `Board.columnIds`.
3. The deleted column no longer appears in the board view; remaining columns close the gap.
4. Cancelling the prompt makes no changes.

**Edge Cases**
- Deleting the only column on a board: the board view shows no columns and only the "+ Add column" button.
- Deleting a column with 0 cards: proceeds identically.

---

### US-008: Create a Card
**As** a user **I want** to add a card to a column **so that** I can track a task.

**Acceptance Criteria**
1. Clicking "+ Add card" in a column opens the card modal in create mode with empty fields and no color selected.
2. Clicking Save with a non-empty trimmed title creates a Card object with a unique UUID, the trimmed title, the description as-is (trimmed of trailing newlines only), `null` color, and the parent column's ID; appends the card ID to `Column.cardIds`; writes all localStorage keys; closes the modal.
3. The new card appears immediately at the bottom of the target column.
4. Clicking Save with an empty trimmed title does not create a card; the title field is visually marked invalid (e.g., red border); the modal remains open.
5. Clicking Cancel or clicking outside the modal closes the modal with no card created.
6. If a color swatch is selected before saving, the card's `color` field is set to that hex value.

**Edge Cases**
- Title of exactly 100 characters: accepted.
- Description of exactly 2000 characters: accepted.
- Description left empty: stored as empty string `""`.
- All 8 color swatches are individually selectable; selecting a second swatch deselects the first.
- Selecting the "none" option after a color was selected sets `color` to `null`.

---

### US-009: Edit a Card
**As** a user **I want** to edit a card's title, description, and color **so that** I can keep the card up to date.

**Acceptance Criteria**
1. Clicking a card's edit icon or the card body (outside the delete icon) opens the card modal in edit mode pre-filled with the card's current title, description, and selected color (or no color selected if `null`).
2. Clicking Save with a non-empty trimmed title updates the Card object in memory and localStorage and closes the modal.
3. Clicking Save with an empty trimmed title marks the title field invalid and keeps the modal open; no write occurs.
4. Clicking Cancel or clicking outside the modal closes the modal with no changes persisted.
5. Changing the color to "none" sets `card.color` to `null` and removes any color indicator from the card rendering.
6. The card in the column view updates immediately after a successful save to reflect the new title, description preview, and color.

**Edge Cases**
- Editing a card and changing only the color (not the title): Save is valid; color is updated.
- Editing a card and clearing the description entirely: `card.description` is stored as `""`.
- Opening edit on one card while another card's modal is not open (only one modal can be open at a time): the prior modal must be closed before another opens; simultaneous modals are not supported.

---

### US-010: Delete a Card
**As** a user **I want** to delete a card **so that** I can remove completed or irrelevant tasks.

**Acceptance Criteria**
1. Clicking the delete icon on a card shows a confirmation prompt with the message "Delete card \"[title]\"? This cannot be undone."
2. Confirming deletion removes the Card object from memory and localStorage and removes the card's ID from `Column.cardIds`.
3. The card no longer appears in the column; remaining cards close the gap.
4. Cancelling the prompt makes no changes.

**Edge Cases**
- Deleting a card that is the only card in its column: the column becomes empty; "+ Add card" button remains.
- Rapid double-click on delete: the confirmation fires once; the handler is not duplicated.

---

### US-011: Persist and Restore State Across Reloads
**As** a user **I want** all my boards, columns, and cards to survive a page reload **so that** I never lose work.

**Acceptance Criteria**
1. After creating at least one board with at least one column containing at least one card, reloading the page displays the same boards, columns, and cards in the same order.
2. The board that was active before reload is active after reload.
3. Card color, title, and description are identical after reload.
4. If localStorage contains no `kanban_v1_*` keys (first visit or cleared storage), the app starts with an empty board list and shows the empty-state message.
5. If a `kanban_v1_*` key exists but its value is not valid JSON, the app treats that collection as empty, overwrites the corrupt key with `[]`, and continues without error.
6. After reload, the integrity check runs: orphaned IDs are removed from ordering arrays and the cleaned state is written back to localStorage before first render.

**Edge Cases**
- localStorage is full (QuotaExceededError on write): the error is caught; a visible error message is displayed (e.g., "Could not save changes — storage is full"); in-memory state is not rolled back.
- `kanban_v1_activeBoard` references a board ID that no longer exists after integrity check: `activeBoard` is set to the first board in the list, or `null` if none exist.

---

### US-012: Reorder Columns via Drag-and-Drop
**As** a user **I want** to drag a column to a new position **so that** I can rearrange my workflow stages.

*(Drag-and-drop is excluded from automated tests; this story defines the expected behaviour for manual verification.)*

**Acceptance Criteria**
1. The user can initiate a drag on a column header; the column becomes a drag ghost following the cursor.
2. While dragging, a visual placeholder (drop target indicator) shows where the column will land if dropped.
3. Dropping the column in a new position updates `Board.columnIds` so the dragged column's ID is at the new index, and writes all localStorage keys.
4. The board view immediately reflects the new column order without a page reload.
5. Dropping a column back on its original position makes no state change.
6. Dropping a column outside any valid drop zone cancels the drag; column order is unchanged.

**Edge Cases**
- Dragging when only one column exists: drag is technically permitted but dropping in any position results in no reorder.
- Rapid drag-and-drop of multiple columns in succession: each drop produces a correct final order; no IDs are duplicated or lost in `columnIds`.

---

### US-013: Reorder Cards Within a Column via Drag-and-Drop
**As** a user **I want** to drag a card to a new position within the same column **so that** I can prioritise tasks.

*(Excluded from automated tests; manual verification only.)*

**Acceptance Criteria**
1. The user can initiate a drag on a card; the card becomes a drag ghost.
2. A placeholder shows where the card will be inserted in the column.
3. Dropping the card at a new position within the same column updates `Column.cardIds` to reflect the new index and writes localStorage.
4. The column immediately reflects the new card order.
5. Dropping a card on its own current position makes no state change.
6. Dropping outside any valid zone cancels the drag; order is unchanged.

**Edge Cases**
- Column with a single card: drag is permitted; drop in only position makes no state change.

---

### US-014: Move a Card Between Columns via Drag-and-Drop
**As** a user **I want** to drag a card from one column to another **so that** I can advance it through workflow stages.

*(Excluded from automated tests; manual verification only.)*

**Acceptance Criteria**
1. While dragging a card, columns other than the source column are valid drop targets.
2. A placeholder appears in the destination column indicating the insertion point.
3. Dropping the card on a destination column removes the card's ID from the source `Column.cardIds` at its original index, inserts it at the target index in the destination `Column.cardIds`, updates `card.columnId` to the destination column's ID, and writes all localStorage keys.
4. The source column no longer shows the card; the destination column shows the card at the correct position.
5. Dropping outside any valid column cancels the drag; both columns are unchanged.

**Edge Cases**
- Dragging a card to an empty column: card is inserted as the only item; `cardIds` contains exactly that one ID.
- Dragging a card and dropping it back on its source column at any position: behaves identically to within-column reorder (US-013).
- Moving the last card out of a column: the source column becomes empty and shows only the "+ Add card" button.

---

## Out of Scope

- **Due dates** — not part of the card model in v1; adding them would require UI changes and additional storage fields.
- **Multiple labels/tags per card** — the card model supports exactly one optional color tag; a full tagging system is deferred.
- **Checklists and subtasks** — the card model has no sub-items.
- **Search and filtering** — no query UI or filtered views.
- **Undo/redo** — mutations are final; no history stack.
- **Multi-device sync and cloud persistence** — localStorage only; no remote storage or sync protocol.
- **Export/import of board data** — no JSON export or file import.
- **User accounts and authentication** — no identity layer.
- **Keyboard-driven interaction** — no custom keyboard shortcuts beyond what native form inputs provide (Tab, Enter on buttons, etc.).
- **Responsive/mobile layout** — the UI is designed for a desktop viewport only.
- **Board-level drag-and-drop reordering in the sidebar** — boards can only be reordered implicitly by their creation order; dragging boards in the sidebar is not supported.
- **Automated tests for drag-and-drop** — all three drag-and-drop stories (US-012, US-013, US-014) are manual-verification only.
