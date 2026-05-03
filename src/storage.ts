/**
 * Storage / Persistence Layer
 * 
 * Manages localStorage persistence for the Kanban board application.
 * All four keys (kanban_v1_boards, kanban_v1_columns, kanban_v1_cards, kanban_v1_activeBoard)
 * are written synchronously on every mutation and read once at startup.
 */

// Constants
const STORAGE_KEY_BOARDS = 'kanban_v1_boards';
const STORAGE_KEY_COLUMNS = 'kanban_v1_columns';
const STORAGE_KEY_CARDS = 'kanban_v1_cards';
const STORAGE_KEY_ACTIVE_BOARD = 'kanban_v1_activeBoard';

// Type definitions (matching the spec)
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
  color: string | null;
}

// Storage error types
export class StorageError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'StorageError';
  }
}

export class QuotaExceededError extends StorageError {
  constructor() {
    super('Storage quota exceeded', 'QUOTA_EXCEEDED');
  }
}

// In-memory state cache (populated once at startup)
let cachedBoards: Board[] = [];
let cachedColumns: Column[] = [];
let cachedCards: Card[] = [];
let cachedActiveBoard: string | null = null;
let isInitialized = false;

/**
 * Parse JSON safely. Returns the parsed value or the default fallback if parsing fails.
 */
function safeJsonParse<T>(json: string | null, fallback: T): T {
  if (json === null) {
    return fallback;
  }
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

/**
 * Write all four storage keys synchronously.
 * If localStorage is full, throws QuotaExceededError but does NOT roll back in-memory state.
 */
function writeAllKeys(): void {
  try {
    localStorage.setItem(STORAGE_KEY_BOARDS, JSON.stringify(cachedBoards));
    localStorage.setItem(STORAGE_KEY_COLUMNS, JSON.stringify(cachedColumns));
    localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(cachedCards));
    localStorage.setItem(STORAGE_KEY_ACTIVE_BOARD, JSON.stringify(cachedActiveBoard));
  } catch (error) {
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw new QuotaExceededError();
    }
    throw error;
  }
}

/**
 * Run integrity checks on loaded data:
 * 1. Remove columnIds from boards that don't have a matching Column
 * 2. Remove cardIds from columns that don't have a matching Card
 * 3. Discard Columns whose boardId doesn't match a loaded Board
 * 4. Discard Cards whose columnId doesn't match a loaded Column
 * 5. Set activeBoard to first board, or null if none exist
 * 
 * Returns the corrected state.
 */
function runIntegrityCheck(
  boards: Board[],
  columns: Column[],
  cards: Card[],
  activeBoard: string | null
): { boards: Board[]; columns: Column[]; cards: Card[]; activeBoard: string | null } {
  const boardIds = new Set(boards.map(b => b.id));
  const columnIds = new Set(columns.map(c => c.id));
  const cardIds = new Set(cards.map(c => c.id));

  // Filter out invalid columns (orphaned from boards)
  const validColumns = columns.filter(col => boardIds.has(col.boardId));
  const validColumnIds = new Set(validColumns.map(c => c.id));

  // Filter out invalid cards (orphaned from columns)
  const validCards = cards.filter(card => validColumnIds.has(card.columnId));
  const validCardIds = new Set(validCards.map(c => c.id));

  // Clean up board.columnIds and column.cardIds
  const cleanedBoards = boards.map(board => ({
    ...board,
    columnIds: board.columnIds.filter(id => validColumnIds.has(id)),
  }));

  const cleanedColumns = validColumns.map(col => ({
    ...col,
    cardIds: col.cardIds.filter(id => validCardIds.has(id)),
  }));

  // If activeBoard references a non-existent board, set to first board or null
  let cleanedActiveBoard = activeBoard;
  if (cleanedActiveBoard !== null && !boardIds.has(cleanedActiveBoard)) {
    cleanedActiveBoard = cleanedBoards.length > 0 ? cleanedBoards[0].id : null;
  }

  return {
    boards: cleanedBoards,
    columns: cleanedColumns,
    cards: validCards,
    activeBoard: cleanedActiveBoard,
  };
}

/**
 * Initialize storage at startup.
 * Reads all four keys, handles missing/corrupt JSON, runs integrity check,
 * and writes cleaned state back to localStorage.
 */
export function initializeStorage(): void {
  if (isInitialized) {
    return;
  }

  // Read raw values from localStorage
  const rawBoards = localStorage.getItem(STORAGE_KEY_BOARDS);
  const rawColumns = localStorage.getItem(STORAGE_KEY_COLUMNS);
  const rawCards = localStorage.getItem(STORAGE_KEY_CARDS);
  const rawActiveBoard = localStorage.getItem(STORAGE_KEY_ACTIVE_BOARD);

  // Parse with fallback to empty collections
  let boards = safeJsonParse<Board[]>(rawBoards, []);
  let columns = safeJsonParse<Column[]>(rawColumns, []);
  let cards = safeJsonParse<Card[]>(rawCards, []);
  let activeBoard = safeJsonParse<string | null>(rawActiveBoard, null);

  // If a key was corrupt (parsed to fallback), write it back
  if (rawBoards === null || boards.length === 0 || rawBoards !== JSON.stringify(boards)) {
    boards = [];
  }
  if (rawColumns === null || columns.length === 0 || rawColumns !== JSON.stringify(columns)) {
    columns = [];
  }
  if (rawCards === null || cards.length === 0 || rawCards !== JSON.stringify(cards)) {
    cards = [];
  }

  // Run integrity check
  const { boards: cleanedBoards, columns: cleanedColumns, cards: cleanedCards, activeBoard: cleanedActiveBoard } = runIntegrityCheck(
    boards,
    columns,
    cards,
    activeBoard
  );

  cachedBoards = cleanedBoards;
  cachedColumns = cleanedColumns;
  cachedCards = cleanedCards;
  cachedActiveBoard = cleanedActiveBoard;

  // Write cleaned state back to localStorage
  writeAllKeys();

  isInitialized = true;
}

/**
 * Get all boards (from cache).
 */
export function getBoards(): Board[] {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }
  return [...cachedBoards];
}

/**
 * Get all columns (from cache).
 */
export function getColumns(): Column[] {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }
  return [...cachedColumns];
}

/**
 * Get all cards (from cache).
 */
export function getCards(): Card[] {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }
  return [...cachedCards];
}

/**
 * Get the active board ID.
 */
export function getActiveBoard(): string | null {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }
  return cachedActiveBoard;
}

/**
 * Create a board.
 */
export function createBoard(id: string, title: string, createdAt: number): Board {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const board: Board = {
    id,
    title: title.trim(),
    columnIds: [],
    createdAt,
  };

  cachedBoards.push(board);
  cachedActiveBoard = id;
  writeAllKeys();

  return board;
}

/**
 * Update a board's title.
 */
export function updateBoard(id: string, title: string): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const board = cachedBoards.find(b => b.id === id);
  if (!board) {
    throw new Error(`Board with id ${id} not found`);
  }

  board.title = title.trim();
  writeAllKeys();
}

/**
 * Delete a board and all its columns and cards.
 */
export function deleteBoard(id: string): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const boardIndex = cachedBoards.findIndex(b => b.id === id);
  if (boardIndex === -1) {
    throw new Error(`Board with id ${id} not found`);
  }

  const board = cachedBoards[boardIndex];

  // Remove all columns in this board
  const columnIds = new Set(board.columnIds);
  cachedColumns = cachedColumns.filter(col => !columnIds.has(col.id));

  // Remove all cards in those columns
  const columnsToRemove = board.columnIds;
  cachedCards = cachedCards.filter(card => !columnsToRemove.includes(card.columnId));

  // Remove the board
  cachedBoards.splice(boardIndex, 1);

  // If the deleted board was active, set active to first board or null
  if (cachedActiveBoard === id) {
    cachedActiveBoard = cachedBoards.length > 0 ? cachedBoards[0].id : null;
  }

  writeAllKeys();
}

/**
 * Set the active board.
 */
export function setActiveBoard(id: string | null): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  cachedActiveBoard = id;
  writeAllKeys();
}

/**
 * Create a column.
 */
export function createColumn(id: string, boardId: string, title: string): Column {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const board = cachedBoards.find(b => b.id === boardId);
  if (!board) {
    throw new Error(`Board with id ${boardId} not found`);
  }

  const column: Column = {
    id,
    boardId,
    title: title.trim(),
    cardIds: [],
  };

  cachedColumns.push(column);
  board.columnIds.push(id);
  writeAllKeys();

  return column;
}

/**
 * Update a column's title.
 */
export function updateColumn(id: string, title: string): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const column = cachedColumns.find(c => c.id === id);
  if (!column) {
    throw new Error(`Column with id ${id} not found`);
  }

  column.title = title.trim();
  writeAllKeys();
}

/**
 * Delete a column and all its cards.
 */
export function deleteColumn(id: string): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const column = cachedColumns.find(c => c.id === id);
  if (!column) {
    throw new Error(`Column with id ${id} not found`);
  }

  // Remove the column
  cachedColumns = cachedColumns.filter(c => c.id !== id);

  // Remove all cards in this column
  cachedCards = cachedCards.filter(card => card.columnId !== id);

  // Remove column ID from board
  const board = cachedBoards.find(b => b.id === column.boardId);
  if (board) {
    board.columnIds = board.columnIds.filter(colId => colId !== id);
  }

  writeAllKeys();
}

/**
 * Create a card.
 */
export function createCard(
  id: string,
  columnId: string,
  title: string,
  description: string,
  color: string | null
): Card {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const column = cachedColumns.find(c => c.id === columnId);
  if (!column) {
    throw new Error(`Column with id ${columnId} not found`);
  }

  const card: Card = {
    id,
    columnId,
    title: title.trim(),
    description,
    color,
  };

  cachedCards.push(card);
  column.cardIds.push(id);
  writeAllKeys();

  return card;
}

/**
 * Update a card.
 */
export function updateCard(
  id: string,
  title: string,
  description: string,
  color: string | null
): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const card = cachedCards.find(c => c.id === id);
  if (!card) {
    throw new Error(`Card with id ${id} not found`);
  }

  card.title = title.trim();
  card.description = description;
  card.color = color;
  writeAllKeys();
}

/**
 * Delete a card.
 */
export function deleteCard(id: string): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const card = cachedCards.find(c => c.id === id);
  if (!card) {
    throw new Error(`Card with id ${id} not found`);
  }

  cachedCards = cachedCards.filter(c => c.id !== id);

  // Remove card ID from column
  const column = cachedColumns.find(c => c.id === card.columnId);
  if (column) {
    column.cardIds = column.cardIds.filter(cardId => cardId !== id);
  }

  writeAllKeys();
}

/**
 * Reorder columns within a board.
 */
export function reorderColumns(boardId: string, columnIds: string[]): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const board = cachedBoards.find(b => b.id === boardId);
  if (!board) {
    throw new Error(`Board with id ${boardId} not found`);
  }

  board.columnIds = columnIds;
  writeAllKeys();
}

/**
 * Reorder cards within a column.
 */
export function reorderCards(columnId: string, cardIds: string[]): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const column = cachedColumns.find(c => c.id === columnId);
  if (!column) {
    throw new Error(`Column with id ${columnId} not found`);
  }

  column.cardIds = cardIds;
  writeAllKeys();
}

/**
 * Move a card to a different column.
 */
export function moveCard(cardId: string, sourceColumnId: string, targetColumnId: string, targetIndex: number): void {
  if (!isInitialized) {
    throw new Error('Storage not initialized. Call initializeStorage() first.');
  }

  const card = cachedCards.find(c => c.id === cardId);
  if (!card) {
    throw new Error(`Card with id ${cardId} not found`);
  }

  const sourceColumn = cachedColumns.find(c => c.id === sourceColumnId);
  const targetColumn = cachedColumns.find(c => c.id === targetColumnId);

  if (!sourceColumn) {
    throw new Error(`Source column with id ${sourceColumnId} not found`);
  }
  if (!targetColumn) {
    throw new Error(`Target column with id ${targetColumnId} not found`);
  }

  // Remove from source column
  sourceColumn.cardIds = sourceColumn.cardIds.filter(id => id !== cardId);

  // Add to target column
  targetColumn.cardIds.splice(targetIndex, 0, cardId);

  // Update card's columnId
  card.columnId = targetColumnId;

  writeAllKeys();
}

/**
 * Reset all in-memory state and localStorage (for testing).
 */
export function reset(): void {
  cachedBoards = [];
  cachedColumns = [];
  cachedCards = [];
  cachedActiveBoard = null;
  isInitialized = false;
  localStorage.clear();
}

/**
 * Check if storage is initialized.
 */
export function isStorageInitialized(): boolean {
  return isInitialized;
}
