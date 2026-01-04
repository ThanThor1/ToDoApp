import React, { useState } from 'react'
import { useTodoStore } from '../../store/todoStore'
import { ProgressBar } from '../ProgressBar/ProgressBar'
import { 
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  Circle,
  Plus
} from 'lucide-react'
import { endOfDay, isSameDay, parseISO } from 'date-fns'
import './Sidebar.css'

export const Sidebar: React.FC = () => {
  const {
    filterType,
    setFilterType,
    categories,
    selectedCategory,
    setSelectedCategory,
    tasks,
  } = useTodoStore()

  const [showCategoryForm, setShowCategoryForm] = useState(false)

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

  const tasksToday = tasks.filter((task) => {
    if (!task.dueDate) return false
    const dueDate = parseISO(task.dueDate)
    if (Number.isNaN(dueDate.getTime())) return false
    return isSameDay(dueDate, now)
  })

  const doneTodayCount = tasksToday.filter((t) => t.completed).length
  const overdueTodayCount = tasksToday.filter((t) => {
    if (t.completed) return false
    if (!t.dueDate) return false
    const dueMoment = getEffectiveDueDateTime(t.dueDate, t.endTime)
    if (!dueMoment) return false
    return now.getTime() > dueMoment.getTime()
  }).length

  const upcomingTodayCount = tasksToday.filter((t) => {
    if (t.completed) return false
    if (!t.dueDate) return false
    const dueMoment = getEffectiveDueDateTime(t.dueDate, t.endTime)
    if (!dueMoment) return false
    return now.getTime() <= dueMoment.getTime()
  }).length

  const filterItems = [
    { id: 'today_all', label: 'Hôm nay', icon: CalendarIcon, count: tasksToday.length },
    { id: 'today_done', label: 'Đã xong (hôm nay)', icon: CheckCircle2, count: doneTodayCount },
    { id: 'today_overdue', label: 'Trễ hạn', icon: Clock, count: overdueTodayCount },
    { id: 'today_upcoming', label: 'Sắp tới', icon: Circle, count: upcomingTodayCount },
  ] as const

  return (
    <aside className="sidebar">
      <ProgressBar />
      
      <div className="sidebar-section">
        <h3 className="sidebar-section-title">Filters</h3>
        <div className="sidebar-menu">
          {filterItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className={`sidebar-item ${filterType === item.id ? 'active' : ''}`}
                onClick={() => {
                  setFilterType(item.id)
                  setSelectedCategory(null)
                }}
              >
                <div className="sidebar-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>
                <span className="sidebar-item-count">{item.count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-header">
          <h3 className="sidebar-section-title">Categories</h3>
          <button 
            className="sidebar-add-button"
            onClick={() => setShowCategoryForm(!showCategoryForm)}
            title="Add Category"
          >
            <Plus size={16} />
          </button>
        </div>
        
        <div className="sidebar-menu">
          {categories.map((category) => {
            const categoryTasks = tasks.filter(t => t.category === category.id)
            return (
              <button
                key={category.id}
                className={`sidebar-item ${selectedCategory === category.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedCategory(category.id)
                  setFilterType('all')
                }}
              >
                <div className="sidebar-item-left">
                  <span className="category-icon">{category.icon}</span>
                  <span>{category.name}</span>
                  <div 
                    className="category-color" 
                    style={{ backgroundColor: category.color }}
                  />
                </div>
                <span className="sidebar-item-count">{categoryTasks.length}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-stats">
          <div className="stat-item">
            <span className="stat-label">Total</span>
            <span className="stat-value">{tasks.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Completed</span>
            <span className="stat-value">{tasks.filter(t => t.completed).length}</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
