import type { Route } from "./+types/home";
import { Toolbar } from "~/components/Toolbar";
import { Board } from "~/components/Board";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Kanban Board" },
    { name: "description", content: "A responsive Kanban todo list application" },
  ];
}

export default function Home() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Toolbar />
      <div className="min-h-0 flex-1">
        <Board />
      </div>
    </div>
  );
}
