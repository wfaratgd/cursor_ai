import { useState } from 'react'
import { KanbanColumn } from './KanbanColumn'
import type { ColumnId, KanbanColumn as KanbanColumnType, KanbanTask } from './types'

const DICE_BEAR = 'https://api.dicebear.com/7.x/avataaars/svg?seed='

const INITIAL_TASKS: KanbanTask[] = [
  {
    id: '1',
    title: 'Implement auth flow',
    description: 'Add login and registration endpoints',
    priority: 'high',
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    assignees: [{ id: 'a1', name: 'Alex', avatarUrl: `${DICE_BEAR}Alex` }],
    columnId: 'todo',
  },
  {
    id: '2',
    title: 'Design system tokens',
    description: 'Define colors, spacing, typography',
    priority: 'medium',
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
    assignees: [{ id: 'a2', name: 'Sam', avatarUrl: `${DICE_BEAR}Sam` }],
    columnId: 'todo',
  },
  {
    id: '3',
    title: 'Fix checkout bug',
    priority: 'urgent',
    dueDate: new Date().toISOString().slice(0, 10),
    assignees: [
      { id: 'a1', name: 'Alex', avatarUrl: `${DICE_BEAR}Alex` },
      { id: 'a3', name: 'Jordan', avatarUrl: `${DICE_BEAR}Jordan` },
    ],
    columnId: 'in-progress',
  },
  {
    id: '4',
    title: 'API documentation',
    description: 'OpenAPI spec and examples',
    priority: 'low',
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    assignees: [{ id: 'a3', name: 'Jordan', avatarUrl: `${DICE_BEAR}Jordan` }],
    columnId: 'in-progress',
  },
  {
    id: '5',
    title: 'Deploy v1.0',
    description: 'Production release',
    priority: 'high',
    dueDate: new Date(Date.now() - 1 * 86400000).toISOString().slice(0, 10),
    assignees: [{ id: 'a2', name: 'Sam', avatarUrl: `${DICE_BEAR}Sam` }],
    columnId: 'done',
  },
  {
    id: '6',
    title: 'Onboarding flow',
    priority: 'medium',
    dueDate: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10),
    assignees: [],
    columnId: 'done',
  },
]

const COLUMN_DEFS: { id: ColumnId; title: string }[] = [
  { id: 'todo', title: 'Todo' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
]

function buildColumns(tasks: KanbanTask[]): KanbanColumnType[] {
  return COLUMN_DEFS.map((def) => ({
    ...def,
    tasks: tasks.filter((t) => t.columnId === def.id),
  }))
}

export function KanbanBoard() {
  const [tasks, setTasks] = useState<KanbanTask[]>(INITIAL_TASKS)
  const columns = buildColumns(tasks)

  /** Placeholder for drag-and-drop: move task to new column */
  const handleDrop = (taskId: string, targetColumnId: ColumnId) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, columnId: targetColumnId } : t))
    )
  }

  return (
    <div
      data-testid="kanban-board"
      role="region"
      aria-label="Kanban board with Todo, In Progress, and Done columns"
      className="flex gap-6 overflow-x-auto pb-4"
    >
      {columns.map((column) => (
        <KanbanColumn
          key={column.id}
          column={column}
          onDrop={handleDrop}
        />
      ))}
    </div>
  )
}
