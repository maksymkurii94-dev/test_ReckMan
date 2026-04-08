import { useState, useRef, useEffect } from "react";
import { useBoardStore, useUIStore } from "~/store/boardStore";
import { ConfirmDialog } from "./ConfirmDialog";

interface ColumnHeaderProps {
  columnId: string;
  title: string;
  taskCount: number;
  visibleTaskIds: string[];
  dragHandleRef: React.RefObject<HTMLDivElement | null>;
}

export function ColumnHeader({
  columnId,
  title,
  taskCount,
  visibleTaskIds,
  dragHandleRef,
}: ColumnHeaderProps) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const renameColumn = useBoardStore((s) => s.renameColumn);
  const deleteColumn = useBoardStore((s) => s.deleteColumn);
  const selectedTaskIds = useUIStore((s) => s.selectedTaskIds);
  const selectAll = useUIStore((s) => s.selectAll);
  const deselectAll = useUIStore((s) => s.deselectAll);

  const allSelected =
    visibleTaskIds.length > 0 &&
    visibleTaskIds.every((id) => selectedTaskIds.has(id));

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const handleSave = () => {
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== title) renameColumn(columnId, trimmed);
    setEditing(false);
  };

  const handleSelectAll = () => {
    if (allSelected) deselectAll(visibleTaskIds);
    else selectAll(visibleTaskIds);
  };

  return (
    <>
      <div
        ref={dragHandleRef}
        className="flex cursor-grab items-center justify-between active:cursor-grabbing"
      >
        <div className="flex items-center gap-2">
          {editing ? (
            <input
              ref={inputRef}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSave}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
                if (e.key === "Escape") {
                  setEditTitle(title);
                  setEditing(false);
                }
              }}
              className="rounded border border-gray-300 bg-transparent px-2 py-0.5 text-sm font-semibold outline-none focus:border-blue-500 dark:border-gray-600 dark:text-gray-100"
            />
          ) : (
            <h3
              onDoubleClick={() => {
                setEditTitle(title);
                setEditing(true);
              }}
              className="cursor-default text-sm font-semibold text-gray-700 dark:text-gray-200"
            >
              {title}
            </h3>
          )}
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-200 px-1.5 text-xs font-medium text-gray-600 dark:bg-gray-600 dark:text-gray-300">
            {taskCount}
          </span>
        </div>

        <div className="relative flex items-center gap-1">
          {visibleTaskIds.length > 0 && (
            <button
              onClick={handleSelectAll}
              className="rounded px-2 py-1 text-xs text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-600"
              title={allSelected ? "Deselect all" : "Select all"}
            >
              {allSelected ? "Deselect" : "Select all"}
            </button>
          )}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-600 dark:hover:text-gray-300"
            aria-label="Column menu"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 16 16">
              <circle cx="8" cy="3" r="1.5" />
              <circle cx="8" cy="8" r="1.5" />
              <circle cx="8" cy="13" r="1.5" />
            </svg>
          </button>

          {menuOpen && (
            <div
              ref={menuRef}
              className="absolute top-8 right-0 z-20 min-w-[140px] rounded-lg border border-gray-200 bg-white py-1 shadow-xl dark:border-gray-700 dark:bg-gray-800"
            >
              <button
                onClick={() => {
                  setMenuOpen(false);
                  setEditTitle(title);
                  setEditing(true);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Rename
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  setConfirmDelete(true);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete column"
        message={`Delete "${title}" and all its tasks? This cannot be undone.`}
        onConfirm={() => {
          deleteColumn(columnId);
          setConfirmDelete(false);
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
