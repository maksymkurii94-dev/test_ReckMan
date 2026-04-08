# Kanban Board — Todo List Application

A responsive Kanban-style todo list application built with React, TypeScript, and Tailwind CSS. No UI/component libraries used — all components are custom-built.

## Features

- **Kanban columns** — add, rename, delete, and reorder columns via drag & drop
- **Tasks** — add, edit (double-click), delete, and mark as complete/incomplete
- **Drag & drop** — reorder tasks within a column and move them across columns (powered by [Pragmatic Drag & Drop](https://atlassian.design/components/pragmatic-drag-and-drop/))
- **Multi-select** — checkbox selection, Shift+Click range select, "Select all" per column
- **Bulk actions** — complete, mark incomplete, delete, or move selected tasks to another column
- **Search** — real-time search with text highlighting; smart/fuzzy matching for similar results
- **Filter** — filter tasks by status: All / Active / Completed
- **Persistence** — board state is saved to `localStorage` and survives page refreshes
- **Responsive** — works on desktop and mobile; horizontal scroll for columns on smaller screens
- **Dark mode** — automatic via `prefers-color-scheme`

## Tech Stack

| Layer          | Technology                                       |
| -------------- | ------------------------------------------------ |
| Framework      | React 19 + React Router 7 (SPA mode)             |
| Language       | TypeScript (strict)                               |
| Styling        | Tailwind CSS v4                                   |
| State          | Zustand with `persist` middleware                 |
| Drag & Drop    | @atlaskit/pragmatic-drag-and-drop                 |
| Build          | Vite 8                                            |

## Getting Started

### Prerequisites

- **Node.js** >= 20 (tested with v22)
- **npm** >= 10

### Install & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at **http://localhost:5173**.

### Build for Production

```bash
npm run build
```

The static SPA output is generated in `build/client/`.

### Type Checking

```bash
npm run typecheck
```

## Architecture

```mermaid
graph TD
    Home["Home (route)"] --> Toolbar["Toolbar"]
    Home --> BoardComp["Board"]
    Toolbar --> SearchBar["SearchBar"]
    Toolbar --> FilterBar["FilterBar"]
    Toolbar --> BulkActions["BulkActions"]
    BoardComp --> ColumnComp["Column (x N)"]
    ColumnComp --> ColumnHeader["ColumnHeader"]
    ColumnComp --> TaskList["TaskList"]
    ColumnComp --> AddTaskForm["AddTaskForm"]
    TaskList --> TaskCard["TaskCard (x M)"]
    BoardComp --> AddColumnBtn["AddColumnButton"]
    ZustandStore["Zustand Store + persist"] -.-> Home
    ZustandStore -.-> BoardComp
    ZustandStore -.-> ColumnComp
    ZustandStore -.-> TaskCard
```

## Project Structure

```
app/
├── components/          # All UI components (custom, no libraries)
│   ├── Board.tsx        # Main board with DnD monitor
│   ├── Column.tsx       # Column with tasks, filtering, DnD
│   ├── ColumnHeader.tsx # Column title, select all, menu
│   ├── TaskCard.tsx     # Task card with DnD, edit, toggle
│   ├── AddTaskForm.tsx  # Inline task creation form
│   ├── AddColumnButton.tsx
│   ├── Toolbar.tsx      # Top bar (search + filter + bulk actions)
│   ├── SearchBar.tsx    # Debounced search input
│   ├── FilterBar.tsx    # All / Active / Completed filter
│   ├── BulkActions.tsx  # Actions for selected tasks
│   ├── HighlightText.tsx# Search match highlighting
│   ├── ConfirmDialog.tsx# Delete confirmation modal
│   └── DropdownPortal.tsx# Portal-based dropdown (escapes overflow)
├── store/
│   └── boardStore.ts    # Zustand store (board + UI state)
├── types/
│   └── board.ts         # TypeScript interfaces
├── utils/
│   ├── id.ts            # Unique ID generation
│   └── search.ts        # Smart search & match highlighting
├── routes/
│   └── home.tsx         # Main route
├── root.tsx             # App shell
└── app.css              # Global styles + Tailwind
```
