export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export type ColumnId = 'todo' | 'in-progress' | 'done'

export interface TaskAssignee {
  id: string
  name: string
  avatarUrl?: string
}

export interface KanbanTask {
  id: string
  title: string
  description?: string
  priority: Priority
  dueDate: string
  assignees: TaskAssignee[]
  columnId: ColumnId
}

export interface KanbanColumn {
  id: ColumnId
  title: string
  tasks: KanbanTask[]
}
