import { KanbanCard } from './KanbanCard'
import type { KanbanColumn as KanbanColumnType, KanbanTask } from './types'

interface KanbanColumnProps {
  column: KanbanColumnType
  /** Placeholder for drag-and-drop: called when a task is dropped on this column */
  onDrop?: (taskId: string, columnId: KanbanColumnType['id']) => void
  /** Placeholder for drag-and-drop: called when task is dragged over column */
  onDragOver?: (e: React.DragEvent, columnId: KanbanColumnType['id']) => void
  /** Placeholder for drag-and-drop: called when drag leaves column */
  onDragLeave?: (e: React.DragEvent, columnId: KanbanColumnType['id']) => void
  onTaskDragStart?: (task: KanbanTask) => void
  onTaskDragEnd?: () => void
}

export function KanbanColumn({
  column,
  onDrop,
  onDragOver,
  onDragLeave,
  onTaskDragStart,
  onTaskDragEnd,
}: KanbanColumnProps) {
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const taskId = e.dataTransfer.getData('application/kanban-task-id')
    if (taskId) {
      onDrop?.(taskId, column.id)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    onDragOver?.(e, column.id)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    onDragLeave?.(e, column.id)
  }

  return (
    <section
      data-testid={`kanban-column-${column.id}`}
      data-drop-zone
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      aria-label={`${column.title} column, ${column.tasks.length} tasks`}
      className="flex flex-col min-w-[280px] w-[280px] rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 p-4"
    >
      <header className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900 dark:text-white">
          {column.title}
        </h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {column.tasks.length}
        </span>
      </header>

      <div className="flex flex-col gap-3 overflow-y-auto min-h-[120px]">
        {column.tasks.map((task) => (
          <KanbanCard
            key={task.id}
            task={task}
            onDragStart={(t) => {
              onTaskDragStart?.(t)
            }}
            onDragEnd={onTaskDragEnd}
          />
        ))}
      </div>
    </section>
  )
}
