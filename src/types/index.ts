export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  priority: 'low' | 'medium' | 'high' | 'urgent'
  category: string
  dueDate: string | null
  startTime?: string // HH:mm format
  endTime?: string // HH:mm format
  recurring?: RecurringConfig
  createdAt: string
  updatedAt: string
  tags: string[]
  subtasks: SubTask[]
}

export interface TaskTemplate {
  id: string
  title: string
  description: string
  priority: Task['priority']
  category: string
  startTime?: string
  endTime?: string
  recurring?: RecurringConfig
  tags: string[]
  subtasks: SubTask[]
  createdAt: string
  updatedAt: string
}

export interface RecurringConfig {
  type: 'none' | 'daily' | 'weekly' | 'monthly'
  endDate?: string | null // When to stop recurring
  enabled: boolean
}

export interface SubTask {
  id: string
  title: string
  completed: boolean
}

export interface Category {
  id: string
  name: string
  color: string
  icon: string
}

export type ViewMode = 'list' | 'board' | 'calendar' | 'library'
export type FilterType =
  | 'all'
  | 'today_all'
  | 'today_done'
  | 'today_overdue'
  | 'today_upcoming'
export type SortType = 'dueDate' | 'priority' | 'created' | 'updated' | 'alphabetical'
