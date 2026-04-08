import { useState } from "react";
import { useBoardStore, useUIStore } from "~/store/boardStore";

export function BulkActions() {
  const selectedTaskIds = useUIStore((s) => s.selectedTaskIds);
  const clearSelection = useUIStore((s) => s.clearSelection);
  const deleteTasks = useBoardStore((s) => s.deleteTasks);
  const setTasksCompleted = useBoardStore((s) => s.setTasksCompleted);
  const moveTasks = useBoardStore((s) => s.moveTasks);
  const columns = useBoardStore((s) => s.columns);
  const columnOrder = useBoardStore((s) => s.columnOrder);
  const [moveMenuOpen, setMoveMenuOpen] = useState(false);

  const count = selectedTaskIds.size;
  if (count === 0) return null;

  const ids = Array.from(selectedTaskIds);

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 dark:border-blue-800 dark:bg-blue-900/30">
      <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
        {count} selected
      </span>

      <div className="h-4 w-px bg-blue-200 dark:bg-blue-700" />

      <button
        onClick={() => {
          setTasksCompleted(ids, true);
          clearSelection();
        }}
        className="rounded px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-100 dark:text-green-400 dark:hover:bg-green-900/30"
      >
        Complete
      </button>
      <button
        onClick={() => {
          setTasksCompleted(ids, false);
          clearSelection();
        }}
        className="rounded px-2 py-1 text-xs font-medium text-yellow-700 hover:bg-yellow-100 dark:text-yellow-400 dark:hover:bg-yellow-900/30"
      >
        Incomplete
      </button>
      <button
        onClick={() => {
          deleteTasks(ids);
          clearSelection();
        }}
        className="rounded px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30"
      >
        Delete
      </button>

      <div className="relative">
        <button
          onClick={() => setMoveMenuOpen((v) => !v)}
          className="rounded px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-800/30"
        >
          Move to…
        </button>
        {moveMenuOpen && (
          <div className="absolute top-full left-0 z-20 mt-1 min-w-[160px] rounded-lg border border-gray-200 bg-white py-1 shadow-xl dark:border-gray-700 dark:bg-gray-800">
            {columnOrder.map((colId) => (
              <button
                key={colId}
                onClick={() => {
                  moveTasks(ids, colId);
                  clearSelection();
                  setMoveMenuOpen(false);
                }}
                className="flex w-full items-center px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                {columns[colId]?.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={clearSelection}
        className="ml-auto rounded px-2 py-1 text-xs text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700"
      >
        Clear
      </button>
    </div>
  );
}
