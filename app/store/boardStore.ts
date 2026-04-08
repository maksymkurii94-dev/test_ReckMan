/**
 * @module boardStore
 *
 * Central state management for the Kanban board.
 *
 * Uses two Zustand stores:
 * - `useBoardStore` — persisted board data (columns, tasks, ordering).
 *   Automatically saved to localStorage via the `persist` middleware.
 * - `useUIStore` — ephemeral UI state (search query, filter, selection).
 *   Not persisted — resets on page reload.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BoardState, Column, FilterStatus, Task } from "~/types/board";
import { generateId } from "~/utils/id";

/* ------------------------------------------------------------------ */
/*  Default board (shown on first visit)                               */
/* ------------------------------------------------------------------ */

/** Creates an initial 3-column board with a few demo tasks. */
function createDefaultBoard(): BoardState {
  const col1: Column = { id: generateId(), title: "To Do", taskIds: [] };
  const col2: Column = { id: generateId(), title: "In Progress", taskIds: [] };
  const col3: Column = { id: generateId(), title: "Done", taskIds: [] };

  const tasks: Record<string, Task> = {};

  const demoTexts: [string, string, boolean][] = [
    [col1.id, "Create project structure", false],
    [col1.id, "Design database schema", false],
    [col2.id, "Implement drag & drop", false],
    [col3.id, "Set up CI/CD pipeline", true],
  ];

  for (const [colId, text, completed] of demoTexts) {
    const t: Task = {
      id: generateId(),
      text,
      completed,
      createdAt: Date.now(),
    };
    tasks[t.id] = t;
    const col = [col1, col2, col3].find((c) => c.id === colId)!;
    col.taskIds.push(t.id);
  }

  return {
    columns: { [col1.id]: col1, [col2.id]: col2, [col3.id]: col3 },
    tasks,
    columnOrder: [col1.id, col2.id, col3.id],
  };
}

/* ------------------------------------------------------------------ */
/*  Store interface                                                    */
/* ------------------------------------------------------------------ */

export interface BoardActions {
  addTask: (columnId: string, text: string) => void;
  deleteTask: (taskId: string) => void;
  deleteTasks: (taskIds: string[]) => void;
  toggleTask: (taskId: string) => void;
  setTasksCompleted: (taskIds: string[], completed: boolean) => void;
  editTask: (taskId: string, text: string) => void;
  moveTask: (
    taskId: string,
    fromColumnId: string,
    toColumnId: string,
    toIndex: number,
  ) => void;
  moveTasks: (
    taskIds: string[],
    targetColumnId: string,
  ) => void;
  reorderTask: (columnId: string, fromIndex: number, toIndex: number) => void;
  addColumn: (title: string) => void;
  deleteColumn: (columnId: string) => void;
  renameColumn: (columnId: string, title: string) => void;
  reorderColumns: (fromIndex: number, toIndex: number) => void;
}

export type BoardStore = BoardState & BoardActions;

/* ------------------------------------------------------------------ */
/*  Zustand store with persist middleware                               */
/* ------------------------------------------------------------------ */

export const useBoardStore = create<BoardStore>()(
  persist(
    (set) => ({
      ...createDefaultBoard(),

      addTask: (columnId, text) => {
        const task: Task = {
          id: generateId(),
          text,
          completed: false,
          createdAt: Date.now(),
        };
        set((s) => ({
          tasks: { ...s.tasks, [task.id]: task },
          columns: {
            ...s.columns,
            [columnId]: {
              ...s.columns[columnId],
              taskIds: [...s.columns[columnId].taskIds, task.id],
            },
          },
        }));
      },

      deleteTask: (taskId) =>
        set((s) => {
          const { [taskId]: _, ...rest } = s.tasks;
          const columns = { ...s.columns };
          for (const colId of s.columnOrder) {
            const col = columns[colId];
            if (col.taskIds.includes(taskId)) {
              columns[colId] = {
                ...col,
                taskIds: col.taskIds.filter((id) => id !== taskId),
              };
            }
          }
          return { tasks: rest, columns };
        }),

      deleteTasks: (taskIds) =>
        set((s) => {
          const idsSet = new Set(taskIds);
          const tasks = { ...s.tasks };
          for (const id of taskIds) delete tasks[id];
          const columns = { ...s.columns };
          for (const colId of s.columnOrder) {
            const col = columns[colId];
            const filtered = col.taskIds.filter((id) => !idsSet.has(id));
            if (filtered.length !== col.taskIds.length) {
              columns[colId] = { ...col, taskIds: filtered };
            }
          }
          return { tasks, columns };
        }),

      toggleTask: (taskId) =>
        set((s) => ({
          tasks: {
            ...s.tasks,
            [taskId]: {
              ...s.tasks[taskId],
              completed: !s.tasks[taskId].completed,
            },
          },
        })),

      setTasksCompleted: (taskIds, completed) =>
        set((s) => {
          const tasks = { ...s.tasks };
          for (const id of taskIds) {
            tasks[id] = { ...tasks[id], completed };
          }
          return { tasks };
        }),

      editTask: (taskId, text) =>
        set((s) => ({
          tasks: { ...s.tasks, [taskId]: { ...s.tasks[taskId], text } },
        })),

      moveTask: (taskId, fromColumnId, toColumnId, toIndex) =>
        set((s) => {
          const columns = { ...s.columns };
          const fromCol = {
            ...columns[fromColumnId],
            taskIds: columns[fromColumnId].taskIds.filter(
              (id) => id !== taskId,
            ),
          };
          columns[fromColumnId] = fromCol;

          if (fromColumnId === toColumnId) {
            const newIds = [...fromCol.taskIds];
            newIds.splice(toIndex, 0, taskId);
            columns[toColumnId] = { ...fromCol, taskIds: newIds };
          } else {
            const toCol = { ...columns[toColumnId] };
            const newIds = [...toCol.taskIds];
            newIds.splice(toIndex, 0, taskId);
            columns[toColumnId] = { ...toCol, taskIds: newIds };
          }

          return { columns };
        }),

      moveTasks: (taskIds, targetColumnId) =>
        set((s) => {
          const idsSet = new Set(taskIds);
          const columns = { ...s.columns };
          for (const colId of s.columnOrder) {
            const col = columns[colId];
            const filtered = col.taskIds.filter((id) => !idsSet.has(id));
            if (filtered.length !== col.taskIds.length) {
              columns[colId] = { ...col, taskIds: filtered };
            }
          }
          const target = columns[targetColumnId];
          columns[targetColumnId] = {
            ...target,
            taskIds: [...target.taskIds, ...taskIds],
          };
          return { columns };
        }),

      reorderTask: (columnId, fromIndex, toIndex) =>
        set((s) => {
          const col = s.columns[columnId];
          const newIds = [...col.taskIds];
          const [moved] = newIds.splice(fromIndex, 1);
          newIds.splice(toIndex, 0, moved);
          return {
            columns: {
              ...s.columns,
              [columnId]: { ...col, taskIds: newIds },
            },
          };
        }),

      addColumn: (title) => {
        const col: Column = { id: generateId(), title, taskIds: [] };
        set((s) => ({
          columns: { ...s.columns, [col.id]: col },
          columnOrder: [...s.columnOrder, col.id],
        }));
      },

      deleteColumn: (columnId) =>
        set((s) => {
          const col = s.columns[columnId];
          const { [columnId]: _, ...restCols } = s.columns;
          const tasks = { ...s.tasks };
          for (const tid of col.taskIds) delete tasks[tid];
          return {
            columns: restCols,
            tasks,
            columnOrder: s.columnOrder.filter((id) => id !== columnId),
          };
        }),

      renameColumn: (columnId, title) =>
        set((s) => ({
          columns: {
            ...s.columns,
            [columnId]: { ...s.columns[columnId], title },
          },
        })),

      reorderColumns: (fromIndex, toIndex) =>
        set((s) => {
          const order = [...s.columnOrder];
          const [moved] = order.splice(fromIndex, 1);
          order.splice(toIndex, 0, moved);
          return { columnOrder: order };
        }),
    }),
    {
      name: "kanban-board",
    },
  ),
);

/* ------------------------------------------------------------------ */
/*  UI-only store (search, filter, selection — not persisted)          */
/* ------------------------------------------------------------------ */

interface UIState {
  searchQuery: string;
  filterStatus: FilterStatus;
  selectedTaskIds: Set<string>;
  lastSelectedTaskId: string | null;
  setSearchQuery: (q: string) => void;
  setFilterStatus: (f: FilterStatus) => void;
  toggleSelection: (taskId: string) => void;
  rangeSelect: (taskId: string, orderedIds: string[]) => void;
  selectAll: (taskIds: string[]) => void;
  deselectAll: (taskIds?: string[]) => void;
  clearSelection: () => void;
  isSelected: (taskId: string) => boolean;
}

export const useUIStore = create<UIState>()((set, get) => ({
  searchQuery: "",
  filterStatus: "all",
  selectedTaskIds: new Set<string>(),
  lastSelectedTaskId: null,

  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterStatus: (f) => set({ filterStatus: f }),

  toggleSelection: (taskId) =>
    set((s) => {
      const next = new Set(s.selectedTaskIds);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return { selectedTaskIds: next, lastSelectedTaskId: taskId };
    }),

  rangeSelect: (taskId, orderedIds) =>
    set((s) => {
      const last = s.lastSelectedTaskId;
      if (!last) {
        const next = new Set(s.selectedTaskIds);
        next.add(taskId);
        return { selectedTaskIds: next, lastSelectedTaskId: taskId };
      }
      const startIdx = orderedIds.indexOf(last);
      const endIdx = orderedIds.indexOf(taskId);
      if (startIdx === -1 || endIdx === -1) {
        const next = new Set(s.selectedTaskIds);
        next.add(taskId);
        return { selectedTaskIds: next, lastSelectedTaskId: taskId };
      }
      const lo = Math.min(startIdx, endIdx);
      const hi = Math.max(startIdx, endIdx);
      const next = new Set(s.selectedTaskIds);
      for (let i = lo; i <= hi; i++) next.add(orderedIds[i]);
      return { selectedTaskIds: next, lastSelectedTaskId: taskId };
    }),

  selectAll: (taskIds) =>
    set((s) => {
      const next = new Set(s.selectedTaskIds);
      for (const id of taskIds) next.add(id);
      return { selectedTaskIds: next };
    }),

  deselectAll: (taskIds) =>
    set((s) => {
      if (!taskIds) return { selectedTaskIds: new Set(), lastSelectedTaskId: null };
      const next = new Set(s.selectedTaskIds);
      for (const id of taskIds) next.delete(id);
      return { selectedTaskIds: next };
    }),

  clearSelection: () =>
    set({ selectedTaskIds: new Set(), lastSelectedTaskId: null }),

  isSelected: (taskId) => get().selectedTaskIds.has(taskId),
}));
