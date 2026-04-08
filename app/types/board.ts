export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

export interface BoardState {
  columns: Record<string, Column>;
  tasks: Record<string, Task>;
  columnOrder: string[];
}

export type FilterStatus = "all" | "active" | "completed";
