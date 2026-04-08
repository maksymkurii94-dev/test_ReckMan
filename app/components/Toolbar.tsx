import { SearchBar } from "./SearchBar";
import { FilterBar } from "./FilterBar";
import { BulkActions } from "./BulkActions";

export function Toolbar() {
  return (
    <div className="sticky top-0 z-10 space-y-3 border-b border-gray-200 bg-white/80 px-6 py-4 backdrop-blur-sm dark:border-gray-700 dark:bg-gray-900/80">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-xl font-bold text-gray-900 dark:text-gray-100">
          Kanban Board
        </h1>
        <SearchBar />
        <FilterBar />
      </div>
      <BulkActions />
    </div>
  );
}
