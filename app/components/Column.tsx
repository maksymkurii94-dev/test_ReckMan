/**
 * Column — a single Kanban column.
 *
 * Responsibilities:
 * - Renders its header, task cards, and the "add task" form.
 * - Filters tasks according to the current search query and filter status.
 * - Registers itself as both a Pragmatic DnD **draggable** (for column
 *   reordering) and a **drop target** (for receiving tasks and columns).
 */
import { useEffect, useRef, useState, useMemo } from "react";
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
import { ColumnHeader } from "./ColumnHeader";
import { TaskCard } from "./TaskCard";
import { AddTaskForm } from "./AddTaskForm";
import { smartScore, SMART_THRESHOLD } from "~/utils/search";
import type { FilterStatus } from "~/types/board";

interface ColumnProps {
  columnId: string;
  index: number;
}

export function Column({ columnId, index }: ColumnProps) {
  const colRef = useRef<HTMLDivElement>(null);
  const dragHandleRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [closestEdge, setClosestEdge] = useState<Edge | null>(null);

  const column = useBoardStore((s) => s.columns[columnId]);
  const tasks = useBoardStore((s) => s.tasks);
  const addTask = useBoardStore((s) => s.addTask);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const filterStatus = useUIStore((s) => s.filterStatus);

  const visibleTaskIds = useMemo(() => {
    if (!column) return [];
    return column.taskIds.filter((id) => {
      const task = tasks[id];
      if (!task) return false;
      if (filterStatus === "active" && task.completed) return false;
      if (filterStatus === "completed" && !task.completed) return false;
      if (searchQuery.trim()) {
        const score = smartScore(task.text, searchQuery);
        if (score < SMART_THRESHOLD) return false;
      }
      return true;
    });
  }, [column, tasks, searchQuery, filterStatus]);

  useEffect(() => {
    const el = colRef.current;
    if (!el) return;

    const cleanupDrag = draggable({
      element: el,
      dragHandle: dragHandleRef.current ?? el,
      getInitialData: () => ({ type: "column", columnId, index }),
      onDragStart: () => setIsDragging(true),
      onDrop: () => setIsDragging(false),
    });

    const cleanupDrop = dropTargetForElements({
      element: el,
      getData: ({ input, element }) =>
        attachClosestEdge(
          { type: "column", columnId, index },
          { input, element, allowedEdges: ["left", "right"] },
        ),
      getIsSticky: () => true,
      onDragEnter: ({ self }) => setClosestEdge(extractClosestEdge(self.data)),
      onDrag: ({ self }) => setClosestEdge(extractClosestEdge(self.data)),
      onDragLeave: () => setClosestEdge(null),
      onDrop: () => setClosestEdge(null),
      canDrop: ({ source }) =>
        source.data.type === "column" || source.data.type === "task",
    });

    return () => {
      cleanupDrag();
      cleanupDrop();
    };
  }, [columnId, index]);

  if (!column) return null;

  return (
    <div
      ref={colRef}
      className={`relative flex max-h-full w-[320px] min-w-[280px] shrink-0 flex-col rounded-xl border bg-gray-50 transition-all dark:bg-gray-800/60 ${
        isDragging
          ? "opacity-50 shadow-2xl border-gray-300 dark:border-gray-600"
          : "border-gray-200 dark:border-gray-700"
      }`}
    >
      {closestEdge === "left" && (
        <div className="absolute -left-0.5 top-0 bottom-0 w-0.5 rounded bg-blue-500" />
      )}
      {closestEdge === "right" && (
        <div className="absolute -right-0.5 top-0 bottom-0 w-0.5 rounded bg-blue-500" />
      )}

      <div className="p-3 pb-0">
        <ColumnHeader
          columnId={columnId}
          title={column.title}
          taskCount={visibleTaskIds.length}
          visibleTaskIds={visibleTaskIds}
          dragHandleRef={dragHandleRef}
        />
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="flex flex-col gap-2">
          {visibleTaskIds.map((taskId, idx) => {
            const task = tasks[taskId];
            if (!task) return null;
            return (
              <TaskCard
                key={taskId}
                task={task}
                columnId={columnId}
                index={idx}
                allColumnTaskIds={visibleTaskIds}
              />
            );
          })}
        </div>
        <AddTaskForm onAdd={(text) => addTask(columnId, text)} />
      </div>
    </div>
  );
}
