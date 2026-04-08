/**
 * TaskCard — an individual task rendered inside a column.
 *
 * Features:
 * - Drag handle for reordering / moving across columns (Pragmatic DnD).
 * - Checkbox for multi-select (supports Shift+Click for range selection).
 * - Completion toggle (green circle button).
 * - Inline text editing on double-click.
 * - Three-dot context menu rendered via portal (always on top).
 * - Delete confirmation dialog.
 * - Search-term highlighting via `<HighlightText>`.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import {
  attachClosestEdge,
  extractClosestEdge,
  type Edge,
} from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import { useBoardStore, useUIStore } from "~/store/boardStore";
import { HighlightText } from "./HighlightText";
import { ConfirmDialog } from "./ConfirmDialog";
import { DropdownPortal } from "./DropdownPortal";
import type { Task } from "~/types/board";

interface TaskCardProps {
  task: Task;
  columnId: string;
  index: number;
  allColumnTaskIds: string[];
}

export function TaskCard({ task, columnId, index, allColumnTaskIds }: TaskCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const dragHandleRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [closestEdge, setClosestEdge] = useState<Edge | null>(null);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moveMenuOpen, setMoveMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const editRef = useRef<HTMLInputElement>(null);

  const deleteTask = useBoardStore((s) => s.deleteTask);
  const toggleTask = useBoardStore((s) => s.toggleTask);
  const editTask = useBoardStore((s) => s.editTask);
  const moveTask = useBoardStore((s) => s.moveTask);
  const columns = useBoardStore((s) => s.columns);
  const columnOrder = useBoardStore((s) => s.columnOrder);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const isSelected = useUIStore((s) => s.selectedTaskIds.has(task.id));
  const toggleSelection = useUIStore((s) => s.toggleSelection);
  const rangeSelect = useUIStore((s) => s.rangeSelect);

  useEffect(() => {
    if (editing) editRef.current?.focus();
  }, [editing]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setMoveMenuOpen(false);
  }, []);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const cleanupDrag = draggable({
      element: el,
      dragHandle: dragHandleRef.current ?? el,
      getInitialData: () => ({
        type: "task",
        taskId: task.id,
        columnId,
        index,
      }),
      onDragStart: () => setIsDragging(true),
      onDrop: () => setIsDragging(false),
    });

    const cleanupDrop = dropTargetForElements({
      element: el,
      getData: ({ input, element }) =>
        attachClosestEdge(
          { type: "task", taskId: task.id, columnId, index },
          { input, element, allowedEdges: ["top", "bottom"] },
        ),
      getIsSticky: () => true,
      onDragEnter: ({ self }) => setClosestEdge(extractClosestEdge(self.data)),
      onDrag: ({ self }) => setClosestEdge(extractClosestEdge(self.data)),
      onDragLeave: () => setClosestEdge(null),
      onDrop: () => setClosestEdge(null),
      canDrop: ({ source }) => source.data.type === "task",
    });

    return () => {
      cleanupDrag();
      cleanupDrop();
    };
  }, [task.id, columnId, index]);

  const handleSaveEdit = () => {
    const trimmed = editText.trim();
    if (trimmed && trimmed !== task.text) {
      editTask(task.id, trimmed);
    }
    setEditing(false);
  };

  const handleCheckboxClick = (e: React.MouseEvent) => {
    if (e.shiftKey) {
      e.preventDefault();
      rangeSelect(task.id, allColumnTaskIds);
    } else {
      toggleSelection(task.id);
    }
  };

  return (
    <>
      <div
        ref={cardRef}
        className={`group relative rounded-lg border bg-white p-3 shadow-sm transition-all dark:bg-gray-800 ${
          isDragging
            ? "opacity-50 shadow-lg"
            : "hover:shadow-md"
        } ${
          isSelected
            ? "border-blue-500 ring-2 ring-blue-500/20 dark:border-blue-400"
            : "border-gray-200 dark:border-gray-700"
        } ${task.completed ? "opacity-70" : ""}`}
      >
        {closestEdge === "top" && (
          <div className="absolute -top-0.5 right-0 left-0 h-0.5 rounded bg-blue-500" />
        )}
        {closestEdge === "bottom" && (
          <div className="absolute -bottom-0.5 right-0 left-0 h-0.5 rounded bg-blue-500" />
        )}

        <div className="flex items-center gap-2.5">
          {/* Drag handle */}
          <div
            ref={dragHandleRef}
            className="shrink-0 cursor-grab touch-none text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 active:cursor-grabbing dark:text-gray-500"
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="5" cy="3" r="1.2" />
              <circle cx="11" cy="3" r="1.2" />
              <circle cx="5" cy="8" r="1.2" />
              <circle cx="11" cy="8" r="1.2" />
              <circle cx="5" cy="13" r="1.2" />
              <circle cx="11" cy="13" r="1.2" />
            </svg>
          </div>

          {/* Selection checkbox */}
          <input
            type="checkbox"
            checked={isSelected}
            onClick={handleCheckboxClick}
            onChange={() => {}}
            className="h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300 text-blue-600 accent-blue-600"
          />

          {/* Completion toggle */}
          <button
            onClick={() => toggleTask(task.id)}
            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
              task.completed
                ? "border-green-500 bg-green-500 text-white"
                : "border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500"
            }`}
            aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
          >
            {task.completed && (
              <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>

          {/* Task text / edit input */}
          <div className="min-w-0 flex-1">
            {editing ? (
              <input
                ref={editRef}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onBlur={handleSaveEdit}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveEdit();
                  if (e.key === "Escape") {
                    setEditText(task.text);
                    setEditing(false);
                  }
                }}
                className="w-full rounded border border-gray-300 bg-transparent px-1.5 py-0.5 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:text-gray-100"
              />
            ) : (
              <span
                onDoubleClick={() => {
                  setEditText(task.text);
                  setEditing(true);
                }}
                className={`block cursor-default text-sm leading-5 break-words ${
                  task.completed
                    ? "text-gray-400 line-through dark:text-gray-500"
                    : "text-gray-800 dark:text-gray-200"
                }`}
              >
                <HighlightText text={task.text} query={searchQuery} />
              </span>
            )}
          </div>

          {/* Three-dot menu trigger */}
          <button
            ref={menuBtnRef}
            onClick={() => setMenuOpen((v) => !v)}
            className="shrink-0 rounded p-1 text-gray-400 opacity-0 transition-opacity hover:bg-gray-100 hover:text-gray-600 group-hover:opacity-100 dark:text-gray-500 dark:hover:bg-gray-700 dark:hover:text-gray-300"
            aria-label="Task menu"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 16 16">
              <circle cx="8" cy="3" r="1.5" />
              <circle cx="8" cy="8" r="1.5" />
              <circle cx="8" cy="13" r="1.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Context menu — rendered via portal to escape overflow clipping */}
      <DropdownPortal anchorRef={menuBtnRef} open={menuOpen} onClose={closeMenu}>
        <div className="min-w-[180px] rounded-lg border border-gray-200 bg-white py-1 shadow-2xl dark:border-gray-700 dark:bg-gray-800">
          {/* Edit */}
          <button
            onClick={() => {
              closeMenu();
              setEditText(task.text);
              setEditing(true);
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>

          {/* Toggle status */}
          <button
            onClick={() => {
              toggleTask(task.id);
              closeMenu();
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            {task.completed ? (
              <>
                <svg className="h-4 w-4 shrink-0 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Mark incomplete
              </>
            ) : (
              <>
                <svg className="h-4 w-4 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Mark complete
              </>
            )}
          </button>

          {/* Move to submenu */}
          <div
            className="relative"
            onMouseEnter={() => setMoveMenuOpen(true)}
            onMouseLeave={() => setMoveMenuOpen(false)}
          >
            <button
              onClick={() => setMoveMenuOpen((v) => !v)}
              className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
              Move to…
              <svg className="ml-auto h-3 w-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {moveMenuOpen && (
              <div className="absolute top-0 left-full z-[10000] ml-1 min-w-[160px] rounded-lg border border-gray-200 bg-white py-1 shadow-2xl dark:border-gray-700 dark:bg-gray-800">
                {columnOrder.map((colId) => {
                  const col = columns[colId];
                  if (!col || colId === columnId) return null;
                  return (
                    <button
                      key={colId}
                      onClick={() => {
                        moveTask(task.id, columnId, colId, col.taskIds.length);
                        closeMenu();
                      }}
                      className="flex w-full items-center px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      {col.title}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="my-1 border-t border-gray-100 dark:border-gray-700" />

          {/* Delete */}
          <button
            onClick={() => {
              closeMenu();
              setConfirmDelete(true);
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </button>
        </div>
      </DropdownPortal>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete task"
        message={`Delete "${task.text}"? This action cannot be undone.`}
        onConfirm={() => {
          deleteTask(task.id);
          setConfirmDelete(false);
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
