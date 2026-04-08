/**
 * Board — the top-level Kanban container.
 *
 * Renders all columns in a horizontally scrollable row and registers
 * a Pragmatic DnD monitor that handles all drag-and-drop resolution
 * for both task reordering / cross-column moves and column reordering.
 */
import { useEffect } from "react";
import { monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { extractClosestEdge } from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import { useBoardStore } from "~/store/boardStore";
import { Column } from "./Column";
import { AddColumnButton } from "./AddColumnButton";

export function Board() {
  const columnOrder = useBoardStore((s) => s.columnOrder);
  const columns = useBoardStore((s) => s.columns);
  const moveTask = useBoardStore((s) => s.moveTask);
  const reorderColumns = useBoardStore((s) => s.reorderColumns);
  const addColumn = useBoardStore((s) => s.addColumn);

  useEffect(() => {
    return monitorForElements({
      onDrop: ({ source, location }) => {
        const dest = location.current.dropTargets[0];
        if (!dest) return;

        const sourceData = source.data;
        const destData = dest.data;
        const edge = extractClosestEdge(destData);

        if (sourceData.type === "task") {
          const srcTaskId = sourceData.taskId as string;
          const srcColId = sourceData.columnId as string;

          if (destData.type === "task") {
            const destColId = destData.columnId as string;
            const destIndex = destData.index as number;
            const finalIndex = edge === "bottom" ? destIndex + 1 : destIndex;

            if (srcColId === destColId) {
              const srcIndex = sourceData.index as number;
              const adjusted =
                srcIndex < finalIndex ? finalIndex - 1 : finalIndex;
              moveTask(srcTaskId, srcColId, destColId, adjusted);
            } else {
              moveTask(srcTaskId, srcColId, destColId, finalIndex);
            }
          } else if (destData.type === "column") {
            const destColId = destData.columnId as string;
            if (srcColId !== destColId) {
              const col = columns[destColId];
              moveTask(srcTaskId, srcColId, destColId, col?.taskIds.length ?? 0);
            }
          }
        }

        if (sourceData.type === "column" && destData.type === "column") {
          const srcIdx = sourceData.index as number;
          const destIdx = destData.index as number;
          if (srcIdx === destIdx) return;
          const finalIdx = edge === "right" ? destIdx + 1 : destIdx;
          const adjusted = srcIdx < finalIdx ? finalIdx - 1 : finalIdx;
          reorderColumns(srcIdx, adjusted);
        }
      },
    });
  }, [columns, moveTask, reorderColumns]);

  return (
    <div className="flex h-full items-start gap-4 overflow-x-auto p-6 pb-8">
      {columnOrder.map((colId, idx) => (
        <Column key={colId} columnId={colId} index={idx} />
      ))}
      <AddColumnButton onAdd={addColumn} />
    </div>
  );
}
