import { useTodoStore } from '../store/todoStore'
import { 
  endOfDay,
  isSameDay,
  parseISO
} from 'date-fns'

export const useFilteredTasks = () => {
  const {
    tasks,
    filterType,
    sortType,
    searchQuery,
    selectedCategory,
  } = useTodoStore()

  let filteredTasks = [...tasks]

  // Filter by search query
  if (searchQuery) {
    const query = searchQuery.toLowerCase()
    filteredTasks = filteredTasks.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query) ||
        task.tags.some(tag => tag.toLowerCase().includes(query))
    )
  }

  // Filter by category
  if (selectedCategory) {
    filteredTasks = filteredTasks.filter(
      (task) => task.category === selectedCategory
    )
  }

  // Filter by type
  const now = new Date()

  const getEffectiveDueDateTime = (dueDateIso: string, endTime?: string) => {
    const dueDate = parseISO(dueDateIso)
    if (Number.isNaN(dueDate.getTime())) return null

    if (!endTime) return endOfDay(dueDate)

    const [hoursRaw, minutesRaw] = endTime.split(':')
    const hours = Number(hoursRaw)
    const minutes = Number(minutesRaw)
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return endOfDay(dueDate)

    const withTime = new Date(dueDate)
    withTime.setHours(hours, minutes, 0, 0)
    return withTime
  }

  switch (filterType) {
    case 'today_all':
      filteredTasks = filteredTasks.filter((task) => {
        if (!task.dueDate) return false
        const dueDate = parseISO(task.dueDate)
        if (Number.isNaN(dueDate.getTime())) return false
        return isSameDay(dueDate, now)
      })
      break
    case 'today_done':
      filteredTasks = filteredTasks.filter((task) => {
        if (!task.dueDate) return false
        if (!task.completed) return false
        const dueDate = parseISO(task.dueDate)
        if (Number.isNaN(dueDate.getTime())) return false
        return isSameDay(dueDate, now)
      })
      break
    case 'today_overdue':
      filteredTasks = filteredTasks.filter((task) => {
        if (!task.dueDate) return false
        if (task.completed) return false

        const dueDate = parseISO(task.dueDate)
        if (Number.isNaN(dueDate.getTime())) return false
        if (!isSameDay(dueDate, now)) return false

        const dueMoment = getEffectiveDueDateTime(task.dueDate, task.endTime)
        if (!dueMoment) return false
        return now.getTime() > dueMoment.getTime()
      })
      break
    case 'today_upcoming':
      filteredTasks = filteredTasks.filter((task) => {
        if (!task.dueDate) return false
        if (task.completed) return false

        const dueDate = parseISO(task.dueDate)
        if (Number.isNaN(dueDate.getTime())) return false
        if (!isSameDay(dueDate, now)) return false

        const dueMoment = getEffectiveDueDateTime(task.dueDate, task.endTime)
        if (!dueMoment) return false
        return now.getTime() <= dueMoment.getTime()
      })
      break
  }

  // Sort tasks
  const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
  
  filteredTasks.sort((a, b) => {
    switch (sortType) {
      case 'dueDate':
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      
      case 'priority':
        return priorityOrder[b.priority] - priorityOrder[a.priority]
      
      case 'created':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      
      case 'updated':
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      
      case 'alphabetical':
        return a.title.localeCompare(b.title)
      
      default:
        return 0
    }
  })

  return filteredTasks
}
