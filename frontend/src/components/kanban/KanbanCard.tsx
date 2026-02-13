import type { KanbanTask } from './types'

const PRIORITY_STYLES: Record<KanbanTask['priority'], string> = {
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-300',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-400',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-400',
  urgent: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400',
}

function formatDueDate(iso: string): string {
  const d = new Date(iso)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(d)
  due.setHours(0, 0, 0, 0)
  const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff > 0 && diff <= 7) return `In ${diff} days`
  if (diff < 0 && diff >= -7) return `${Math.abs(diff)} days ago`
  return d.toLocaleDateString()
}

interface KanbanCardProps {
  task: KanbanTask
  /** Placeholder for drag-and-drop: called when drag starts */
  onDragStart?: (task: KanbanTask) => void
  /** Placeholder for drag-and-drop: called when drag ends */
  onDragEnd?: () => void
}

export function KanbanCard({ task, onDragStart, onDragEnd }: KanbanCardProps) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/kanban-task-id', task.id)
    e.dataTransfer.setData('application/kanban-task', JSON.stringify(task))
    e.dataTransfer.effectAllowed = 'move'
    onDragStart?.(task)
  }

  return (
    <article
      data-testid={`kanban-card-${task.id}`}
      data-draggable
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      aria-label={`${task.title}, ${task.priority} priority, draggable`}
      className="group cursor-grab active:cursor-grabbing rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 p-4 shadow-sm hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-medium text-gray-900 dark:text-white line-clamp-1">
          {task.title}
        </h3>
        <span
          className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full capitalize ${PRIORITY_STYLES[task.priority]}`}
        >
          {task.priority}
        </span>
      </div>

      {task.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="flex -space-x-2">
          {task.assignees.map((a) => (
            <div
              key={a.id}
              title={a.name}
              className="w-7 h-7 rounded-full border-2 border-white dark:border-gray-800 bg-gray-200 dark:bg-gray-600 flex items-center justify-center overflow-hidden"
            >
              {a.avatarUrl ? (
                <img
                  src={a.avatarUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  {a.name.slice(0, 1)}
                </span>
              )}
            </div>
          ))}
        </div>
        <time
          dateTime={task.dueDate}
          className="text-xs text-gray-500 dark:text-gray-400"
        >
          {formatDueDate(task.dueDate)}
        </time>
      </div>
    </article>
  )
}
