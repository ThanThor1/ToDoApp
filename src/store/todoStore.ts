import { create } from 'zustand'
import { Task, TaskTemplate, Category, ViewMode, FilterType, SortType } from '../types'
import { persist, createJSONStorage } from 'zustand/middleware'
import { format } from 'date-fns'

// Import toast after store is created
let addToast: ((message: string, type: 'success' | 'error' | 'info') => void) | null = null

export const setToastFunction = (fn: (message: string, type: 'success' | 'error' | 'info') => void) => {
  addToast = fn
}

interface TodoStore {
  tasks: Task[]
  templates: TaskTemplate[]
  categories: Category[]
  viewMode: ViewMode
  filterType: FilterType
  sortType: SortType
  searchQuery: string
  darkMode: boolean
  selectedCategory: string | null
  
  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTaskComplete: (id: string) => void

  // Template actions
  addTemplate: (template: Omit<TaskTemplate, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateTemplate: (id: string, updates: Partial<TaskTemplate>) => void
  deleteTemplate: (id: string) => void
  
  // Category actions
  addCategory: (category: Omit<Category, 'id'>) => void
  updateCategory: (id: string, updates: Partial<Category>) => void
  deleteCategory: (id: string) => void
  
  // View actions
  setViewMode: (mode: ViewMode) => void
  setFilterType: (type: FilterType) => void
  setSortType: (type: SortType) => void
  setSearchQuery: (query: string) => void
  setSelectedCategory: (id: string | null) => void
  toggleDarkMode: () => void
}

const defaultCategories: Category[] = [
  { id: '1', name: 'Personal', color: '#3b82f6', icon: '👤' },
  { id: '2', name: 'Work', color: '#8b5cf6', icon: '💼' },
  { id: '3', name: 'Shopping', color: '#10b981', icon: '🛒' },
  { id: '4', name: 'Health', color: '#ef4444', icon: '❤️' },
  { id: '5', name: 'Learning', color: '#f59e0b', icon: '📚' },
]

const sampleTasks: Task[] = [
  {
    id: '1',
    title: 'Complete project proposal',
    description: 'Finish the Q1 project proposal and send it to the team',
    completed: false,
    priority: 'high',
    category: '2',
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: ['urgent', 'work'],
    subtasks: [
      { id: '1-1', title: 'Research competitors', completed: true },
      { id: '1-2', title: 'Write executive summary', completed: false },
      { id: '1-3', title: 'Create budget spreadsheet', completed: false },
    ]
  },
  {
    id: '2',
    title: 'Buy groceries',
    description: 'Milk, eggs, bread, vegetables',
    completed: false,
    priority: 'medium',
    category: '3',
    dueDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: ['shopping'],
    subtasks: []
  },
  {
    id: '3',
    title: 'Workout session',
    description: '30 minutes cardio and strength training',
    completed: true,
    priority: 'medium',
    category: '4',
    dueDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: ['fitness', 'health'],
    subtasks: []
  },
  {
    id: '4',
    title: 'Learn TypeScript',
    description: 'Complete advanced TypeScript course',
    completed: false,
    priority: 'low',
    category: '5',
    dueDate: new Date(Date.now() + 604800000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: ['learning', 'coding'],
    subtasks: [
      { id: '4-1', title: 'Watch video lectures', completed: true },
      { id: '4-2', title: 'Complete exercises', completed: false },
    ]
  },
  {
    id: '5',
    title: 'Plan weekend trip',
    description: 'Research destinations and book accommodation',
    completed: false,
    priority: 'low',
    category: '1',
    dueDate: new Date(Date.now() + 259200000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: ['travel', 'personal'],
    subtasks: []
  },
  {
    id: '6',
    title: 'Fix critical bug',
    description: 'Address the authentication issue reported by users',
    completed: false,
    priority: 'urgent',
    category: '2',
    dueDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: ['bug', 'urgent'],
    subtasks: []
  }
]

export const useTodoStore = create<TodoStore>()(
  persist(
    (set) => ({
      tasks: sampleTasks,
      templates: [],
      categories: defaultCategories,
      viewMode: 'list',
      filterType: 'today_all',
      sortType: 'dueDate',
      searchQuery: '',
      darkMode: false,
      selectedCategory: null,

      addTask: (task) =>
        set((state) => {
          addToast?.('Task created successfully!', 'success')
          const dueDate = task.dueDate ? task.dueDate : format(new Date(), 'yyyy-MM-dd')
          return {
            tasks: [
              ...state.tasks,
              {
                ...task,
                dueDate,
                id: Date.now().toString(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            ],
          }
        }),

      updateTask: (id, updates) =>
        set((state) => {
          addToast?.('Task updated!', 'success')
          return {
            tasks: state.tasks.map((task) =>
              task.id === id
                ? { ...task, ...updates, updatedAt: new Date().toISOString() }
                : task
            ),
          }
        }),

      deleteTask: (id) =>
        set((state) => {
          addToast?.('Task deleted', 'info')
          return {
            tasks: state.tasks.filter((task) => task.id !== id),
          }
        }),

      toggleTaskComplete: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  completed: !task.completed,
                  updatedAt: new Date().toISOString(),
                }
              : task
          ),
        })),

      addTemplate: (template) =>
        set((state) => {
          addToast?.('Saved to library', 'success')
          return {
            templates: [
              ...state.templates,
              {
                ...template,
                id: Date.now().toString(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            ],
          }
        }),

      updateTemplate: (id, updates) =>
        set((state) => ({
          templates: state.templates.map((tpl) =>
            tpl.id === id ? { ...tpl, ...updates, updatedAt: new Date().toISOString() } : tpl
          ),
        })),

      deleteTemplate: (id) =>
        set((state) => {
          addToast?.('Removed from library', 'info')
          return {
            templates: state.templates.filter((tpl) => tpl.id !== id),
          }
        }),

      addCategory: (category) =>
        set((state) => ({
          categories: [
            ...state.categories,
            { ...category, id: Date.now().toString() },
          ],
        })),

      updateCategory: (id, updates) =>
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === id ? { ...cat, ...updates } : cat
          ),
        })),

      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((cat) => cat.id !== id),
          tasks: state.tasks.filter((task) => task.category !== id),
        })),

      setViewMode: (mode) => set({ viewMode: mode }),
      setFilterType: (type) => set({ filterType: type }),
      setSortType: (type) => set({ sortType: type }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setSelectedCategory: (id) => set({ selectedCategory: id }),
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
    }),
    {
      name: 'todo-storage',
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (persistedState: any) => {
        const allowed = new Set([
          'all',
          'today_all',
          'today_done',
          'today_overdue',
          'today_upcoming',
        ])

        const viewAllowed = new Set(['list', 'board', 'calendar', 'library'])

        const nextState = { ...persistedState }

        if (!nextState?.filterType || !allowed.has(nextState.filterType)) {
          nextState.filterType = 'today_all'
        }

        if (!nextState?.viewMode || !viewAllowed.has(nextState.viewMode)) {
          nextState.viewMode = 'list'
        }

        if (!Array.isArray(nextState.templates)) {
          nextState.templates = []
        }

        return nextState
      },
    }
  )
)
