import { useUIStore } from "~/store/boardStore";
import type { FilterStatus } from "~/types/board";

const filters: { value: FilterStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export function FilterBar() {
  const filterStatus = useUIStore((s) => s.filterStatus);
  const setFilterStatus = useUIStore((s) => s.setFilterStatus);

  return (
    <div className="flex rounded-lg border border-gray-300 dark:border-gray-600">
      {filters.map((f) => (
        <button
          key={f.value}
          onClick={() => setFilterStatus(f.value)}
          className={`px-3 py-1.5 text-xs font-medium transition-colors first:rounded-l-lg last:rounded-r-lg ${
            filterStatus === f.value
              ? "bg-blue-600 text-white"
              : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
