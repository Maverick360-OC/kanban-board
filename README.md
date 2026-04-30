# Kanban Board

A Next.js-based Kanban board for tracking all work with Lane Evans.

## Features

- **6 Columns:** Backlog, Planned, In Progress, Blocked, Review, Done
- **Drag & Drop:** Move tasks between columns easily
- **Task Details:** Title, description, priority, tags, timestamps
- **Persistent Storage:** Tasks saved to localStorage
- **Quick Add:** Add tasks directly to any column

## Getting Started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage Rules

1. **Create a task for everything** — Every piece of work gets a card
2. **Keep it updated** — Move tasks as status changes
3. **Use Review column** — When waiting on Lane for approval/feedback
4. **Never delete completed tasks** — They stay in Done for the record
5. **Board = Reality** — The board must always reflect actual status

## Task Fields

- **Title** (required) — Brief task name
- **Description** — Details and context
- **Priority** — Low, Med, or High
- **Tags** — Comma-separated labels (e.g., "SMS, content, urgent")
- **Created** — Auto-set on creation
- **Updated** — Auto-updated on any change
