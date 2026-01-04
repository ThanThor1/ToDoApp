import React, { useEffect, useRef, useState } from 'react'
import { Task } from '../../types'
import { useTodoStore } from '../../store/todoStore'
import { TaskModal } from '../TaskModal/TaskModal'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  getHours,
  getMinutes
} from 'date-fns'
import { ChevronLeft, ChevronRight, Edit2, MoreVertical, Plus, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './GoogleCalendarView.css'

type CalendarViewType = 'month' | 'week' | 'day'

export const GoogleCalendarView: React.FC = () => {
  const tasks = useTodoStore(state => state.tasks)
  const { categories, toggleTaskComplete, deleteTask } = useTodoStore()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewType, setViewType] = useState<CalendarViewType>('month')
  const [selectedTask, setSelectedTask] = useState<Task | undefined>()
  const [openMenuTaskId, setOpenMenuTaskId] = useState<string | null>(null)
  const [createDefaults, setCreateDefaults] = useState<{
    dueDate?: string
    startTime?: string
    endTime?: string
  } | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const weekScrollRef = useRef<HTMLDivElement | null>(null)
  const dayScrollRef = useRef<HTMLDivElement | null>(null)
  const wheelAccumXRef = useRef(0)
  const lastNavAtRef = useRef(0)

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000) // Update every minute
    return () => clearInterval(timer)
  }, [])

  const timeSlots = Array.from({ length: 24 }, (_, i) => i)

  const getCurrentTimePosition = () => {
    const now = currentTime
    const hours = now.getHours()
    const minutes = now.getMinutes()
    return (hours * 60 + minutes) / (24 * 60) * 100
  }

  const getTasksForDay = (day: Date) => {
    return tasks.filter(task => {
      if (!task.dueDate) return false
      return isSameDay(parseISO(task.dueDate), day)
    })
  }

  const getTaskTime = (task: Task) => {
    if (task.startTime && task.endTime) {
      const [startHour, startMinute] = task.startTime.split(':').map(Number)
      const [endHour, endMinute] = task.endTime.split(':').map(Number)
      return { 
        hour: startHour, 
        minute: startMinute,
        endHour,
        endMinute,
        duration: (endHour * 60 + endMinute) - (startHour * 60 + startMinute)
      }
    }
    if (!task.dueDate) return null
    const date = parseISO(task.dueDate)
    return { hour: getHours(date), minute: getMinutes(date), endHour: null, endMinute: null, duration: 60 }
  }

  const openEditModal = (task: Task) => {
    if (task.dueDate) {
      const parsed = parseISO(task.dueDate)
      if (!Number.isNaN(parsed.getTime())) setCurrentDate(parsed)
    }
    setSelectedTask(task)
    setCreateDefaults(null)
    setIsModalOpen(true)
  }

  const openCreateModal = (options?: { date?: Date; hour?: number }) => {
    setSelectedTask(undefined)
    if (options?.date) {
      setCurrentDate(options.date)
      const dueDate = format(options.date, 'yyyy-MM-dd')

      if (typeof options.hour === 'number') {
        const startTime = `${String(options.hour).padStart(2, '0')}:00`
        const endHour = (options.hour + 1) % 24
        const endTime = `${String(endHour).padStart(2, '0')}:00`
        setCreateDefaults({ dueDate, startTime, endTime })
      } else {
        setCreateDefaults({ dueDate })
      }
    } else {
      setCreateDefaults(null)
    }
    setIsModalOpen(true)
  }

  useEffect(() => {
    if (viewType !== 'week' && viewType !== 'day') return

    const scrollTarget = Math.max(currentTime.getHours() - 2, 0) * 60
    const ref = viewType === 'week' ? weekScrollRef : dayScrollRef
    // allow layout to paint first
    requestAnimationFrame(() => {
      if (ref.current) ref.current.scrollTop = scrollTarget
    })
  }, [viewType, currentDate, currentTime])

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedTask(undefined)
    setCreateDefaults(null)
    setOpenMenuTaskId(null)
  }

  useEffect(() => {
    if (!openMenuTaskId) return
    const handleDocClick = () => setOpenMenuTaskId(null)
    document.addEventListener('click', handleDocClick)
    return () => document.removeEventListener('click', handleDocClick)
  }, [openMenuTaskId])

  const navigateDate = (direction: 'prev' | 'next') => {
    if (viewType === 'month') {
      setCurrentDate(direction === 'next' ? addMonths(currentDate, 1) : subMonths(currentDate, 1))
    } else if (viewType === 'week') {
      setCurrentDate(direction === 'next' ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1))
    } else {
      setCurrentDate(direction === 'next' ? addDays(currentDate, 1) : addDays(currentDate, -1))
    }
  }

  const handleWheel = (e: React.WheelEvent) => {
    if (isModalOpen) return

    const target = e.target as HTMLElement | null
    if (target) {
      const tag = target.tagName
      const isFormEl = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON'
      if (isFormEl || target.isContentEditable) return
    }

    const dx = e.deltaX
    const dy = e.deltaY

    if (Math.abs(dx) < 10) return
    if (Math.abs(dx) <= Math.abs(dy) * 1.2) return

    const now = Date.now()
    if (now - lastNavAtRef.current < 450) return

    wheelAccumXRef.current += dx

    if (Math.abs(wheelAccumXRef.current) < 80) return

    lastNavAtRef.current = now
    const dir: 'prev' | 'next' = wheelAccumXRef.current > 0 ? 'next' : 'prev'
    wheelAccumXRef.current = 0
    navigateDate(dir)
  }

  const priorityColors: Record<string, string> = {
    low: '#10b981',
    medium: '#f59e0b',
    high: '#ef4444',
    urgent: '#dc2626'
  }

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(currentDate)
    const calendarStart = startOfWeek(monthStart)
    const calendarEnd = endOfWeek(monthEnd)
    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })
    const weeks: Date[][] = []
    
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7))
    }

    return (
      <div className="calendar-month-view">
        <div className="calendar-weekday-header">
          {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
            <div key={day} className="weekday-cell">{day}</div>
          ))}
        </div>
        
        <div className="calendar-month-grid">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="calendar-week-row">
              {week.map((day, dayIndex) => {
                const dayTasks = getTasksForDay(day)
                const isCurrentMonth = isSameMonth(day, currentDate)
                const isTodayDate = isToday(day)

                return (
                  <div
                    key={dayIndex}
                    className={`calendar-day-cell ${!isCurrentMonth ? 'other-month' : ''} ${isTodayDate ? 'today' : ''}`}
                    onClick={() => openCreateModal({ date: day })}
                  >
                    <div className="day-header">
                      <span className="day-number">{format(day, 'd')}</span>
                      {dayTasks.length > 0 && (
                        <span className="task-count-badge">{dayTasks.length}</span>
                      )}
                    </div>

                    <div className="day-tasks-list">
                      {dayTasks.slice(0, 3).map(task => {
                        return (
                          <motion.div
                            key={task.id}
                            className={`calendar-task-item month-task-item ${task.completed ? 'completed' : ''}`}
                            style={{ borderLeftColor: priorityColors[task.priority] }}
                            onClick={(e) => {
                              e.stopPropagation()
                              openEditModal(task)
                            }}
                            whileHover={{ scale: 1.01 }}
                            layout
                          >
                            <span className="task-title-text">{task.title}</span>
                          </motion.div>
                        )
                      })}
                      
                      {dayTasks.length > 3 && (
                        <div className="more-tasks-indicator">
                          +{dayTasks.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate)
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

    return (
      <div className="calendar-week-view">
        <div className="week-header">
          <div className="time-column-header">Time</div>
          {weekDays.map(day => {
            const dayTasks = getTasksForDay(day)
            return (
              <div key={day.toISOString()} className={`week-day-header ${isToday(day) ? 'today' : ''}`}>
                <div className="day-name">{format(day, 'EEE')}</div>
                <div className="day-date">{format(day, 'd')}</div>
                {dayTasks.length > 0 && (
                  <div className="day-task-count">{dayTasks.length}</div>
                )}
              </div>
            )
          })}
        </div>

        <div className="week-grid-container" ref={weekScrollRef}>
          <div className="time-column">
            {timeSlots.map(hour => (
              <div key={hour} className="time-slot">
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </div>
            ))}
          </div>

          <div className="week-days-grid">
            {weekDays.map(day => {
              const dayTasks = getTasksForDay(day)
              
              return (
                <div key={day.toISOString()} className={`week-day-column ${isToday(day) ? 'today' : ''}`}>
                  {timeSlots.map(hour => (
                    <div
                      key={hour}
                      className="time-slot-cell"
                      onClick={() => openCreateModal({ date: day, hour })}
                    >
                      {dayTasks
                        .filter(task => {
                          const time = getTaskTime(task)
                          return time && time.hour === hour
                        })
                        .map(task => {
                          const category = categories.find(c => c.id === task.category)
                          const time = getTaskTime(task)
                          
                          return (
                            <motion.div
                              key={task.id}
                              className={`week-task-item ${task.completed ? 'completed' : ''}`}
                              style={{ 
                                backgroundColor: category?.color || priorityColors[task.priority],
                                top: time ? `${(time.minute / 60) * 100}%` : '0',
                                height: time?.duration ? `${(time.duration / 60) * 100}%` : 'auto',
                                minHeight: '40px'
                              }}
                              onClick={(e) => {
                                e.stopPropagation()
                                openEditModal(task)
                              }}
                              whileHover={{ scale: 1.05, zIndex: 10 }}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                            >
                              <div className="week-task-content">
                                <input
                                  className="task-complete-toggle"
                                  type="checkbox"
                                  checked={task.completed}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={() => toggleTaskComplete(task.id)}
                                  aria-label={task.completed ? 'Mark as not completed' : 'Mark as completed'}
                                />
                                <span className="task-icon-small">{category?.icon || '📝'}</span>
                                <div className="task-details">
                                  <div className="task-title-week">
                                    {task.title}
                                    {task.recurring?.enabled && <span className="recurring-badge-small">🔁</span>}
                                  </div>
                                  {time && (
                                    <div className="task-time-week">
                                      {String(time.hour).padStart(2, '0')}:{String(time.minute).padStart(2, '0')}
                                      {time.endHour !== null && ` - ${String(time.endHour).padStart(2, '0')}:${String(time.endMinute).padStart(2, '0')}`}
                                    </div>
                                  )}
                                </div>

                                <div className="task-actions" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    className="task-action-button"
                                    onClick={() => setOpenMenuTaskId(openMenuTaskId === task.id ? null : task.id)}
                                    aria-label="Task actions"
                                  >
                                    <MoreVertical size={16} />
                                  </button>

                                  {openMenuTaskId === task.id && (
                                    <div className="task-menu" onClick={(e) => e.stopPropagation()}>
                                      <button
                                        onClick={() => {
                                          openEditModal(task)
                                          setOpenMenuTaskId(null)
                                        }}
                                      >
                                        <Edit2 size={14} />
                                        <span>Edit</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          deleteTask(task.id)
                                          setOpenMenuTaskId(null)
                                        }}
                                        className="danger"
                                      >
                                        <Trash2 size={14} />
                                        <span>Delete</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )
                        })}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
          
          {/* Current time indicator for week view */}
          {isToday(weekStart) && (
            <div 
              className="current-time-indicator"
              style={{ 
                top: `${getCurrentTimePosition()}%`,
                left: '60px',
                right: '0'
              }}
            >
              <div className="time-marker">
                {format(currentTime, 'HH:mm')}
              </div>
              <div className="time-line"></div>
            </div>
          )}
        </div>
      </div>
    )
  }

  const renderDayView = () => {
    const dayTasks = getTasksForDay(currentDate)

    return (
      <div className="calendar-day-view">
        <div className="day-view-header">
          <div className="day-view-title">
            <h2>{format(currentDate, 'EEEE')}</h2>
            <p>{format(currentDate, 'MMMM d, yyyy')}</p>
          </div>
          <div className="day-view-stats">
            <div className="stat-item">
              <span className="stat-value">{dayTasks.length}</span>
              <span className="stat-label">Tasks</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{dayTasks.filter(t => t.completed).length}</span>
              <span className="stat-label">Done</span>
            </div>
          </div>
        </div>

        <div className="day-view-grid" ref={dayScrollRef}>
          <div className="time-column">
            {timeSlots.map(hour => (
              <div key={hour} className="time-slot">
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </div>
            ))}
          </div>

          <div className="day-content">
            {timeSlots.map(hour => (
              <div
                key={hour}
                className="time-slot-cell"
                onClick={() => openCreateModal({ date: currentDate, hour })}
              >
                {dayTasks
                  .filter(task => {
                    const time = getTaskTime(task)
                    return time && time.hour === hour
                  })
                  .map(task => {
                    const category = categories.find(c => c.id === task.category)
                    const time = getTaskTime(task)
                    
                    return (
                      <motion.div
                        key={task.id}
                        className={`day-task-item ${task.completed ? 'completed' : ''}`}
                        style={{ 
                          backgroundColor: category?.color || priorityColors[task.priority],
                          top: time ? `${(time.minute / 60) * 100}%` : '0',
                          height: time?.duration ? `${(time.duration / 60) * 100}%` : 'auto',
                          minHeight: '60px'
                        }}
                        onClick={(e) => {
                          e.stopPropagation()
                          openEditModal(task)
                        }}
                        whileHover={{ scale: 1.02 }}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <div className="day-task-content">
                          <input
                            className="task-complete-toggle"
                            type="checkbox"
                            checked={task.completed}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleTaskComplete(task.id)}
                            aria-label={task.completed ? 'Mark as not completed' : 'Mark as completed'}
                          />
                          <div className="task-time-large">
                            {time && (
                              <>
                                {String(time.hour).padStart(2, '0')}:{String(time.minute).padStart(2, '0')}
                                {time.endHour !== null && ` - ${String(time.endHour).padStart(2, '0')}:${String(time.endMinute).padStart(2, '0')}`}
                              </>
                            )}
                          </div>
                          <div className="task-icon-large">{category?.icon || '📝'}</div>
                          <div className="task-info">
                            <h4>
                              {task.title}
                              {task.recurring?.enabled && <span className="recurring-badge-inline">🔁</span>}
                            </h4>
                            {task.description && <p>{task.description}</p>}
                            <div className="task-meta-info">
                              <span className="priority-badge" style={{ backgroundColor: priorityColors[task.priority] }}>
                                {task.priority}
                              </span>
                              {category && <span className="category-badge">{category.name}</span>}
                            </div>
                          </div>

                          <div className="task-actions" onClick={(e) => e.stopPropagation()}>
                            <button
                              className="task-action-button"
                              onClick={() => setOpenMenuTaskId(openMenuTaskId === task.id ? null : task.id)}
                              aria-label="Task actions"
                            >
                              <MoreVertical size={16} />
                            </button>

                            {openMenuTaskId === task.id && (
                              <div className="task-menu" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => {
                                    openEditModal(task)
                                    setOpenMenuTaskId(null)
                                  }}
                                >
                                  <Edit2 size={14} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => {
                                    deleteTask(task.id)
                                    setOpenMenuTaskId(null)
                                  }}
                                  className="danger"
                                >
                                  <Trash2 size={14} />
                                  <span>Delete</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
              </div>
            ))}
            
            {/* Current time indicator for day view */}
            {isToday(currentDate) && (
              <div 
                className="current-time-indicator"
                style={{ 
                  top: `${getCurrentTimePosition()}%`,
                  left: '0',
                  right: '0'
                }}
              >
                <div className="time-marker">
                  {format(currentTime, 'HH:mm')}
                </div>
                <div className="time-line"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="google-calendar-view">
      <div className="calendar-toolbar">
        <div className="toolbar-left">
          <button className="calendar-nav-btn" onClick={() => setCurrentDate(new Date())}>
            Today
          </button>
          <button className="calendar-nav-btn icon" onClick={() => navigateDate('prev')}>
            <ChevronLeft size={20} />
          </button>
          <button className="calendar-nav-btn icon" onClick={() => navigateDate('next')}>
            <ChevronRight size={20} />
          </button>
          <h2 className="calendar-title">
            {viewType === 'month' && format(currentDate, 'MMMM yyyy')}
            {viewType === 'week' && `Week of ${format(startOfWeek(currentDate), 'MMM d, yyyy')}`}
            {viewType === 'day' && format(currentDate, 'MMMM d, yyyy')}
          </h2>
        </div>

        <div className="toolbar-right">
          <div className="view-switcher">
            <button
              className={`view-btn ${viewType === 'day' ? 'active' : ''}`}
              onClick={() => setViewType('day')}
            >
              Day
            </button>
            <button
              className={`view-btn ${viewType === 'week' ? 'active' : ''}`}
              onClick={() => setViewType('week')}
            >
              Week
            </button>
            <button
              className={`view-btn ${viewType === 'month' ? 'active' : ''}`}
              onClick={() => setViewType('month')}
            >
              Month
            </button>
          </div>

          <button className="add-task-btn" onClick={() => openCreateModal({ date: currentDate })}>
            <Plus size={18} />
            <span>Create</span>
          </button>
        </div>
      </div>

      <div className="calendar-content" onWheel={handleWheel}>
        <AnimatePresence mode="wait">
          <motion.div
            key={viewType}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {viewType === 'month' && renderMonthView()}
            {viewType === 'week' && renderWeekView()}
            {viewType === 'day' && renderDayView()}
          </motion.div>
        </AnimatePresence>
      </div>

      <TaskModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={closeModal}
        initialDueDate={createDefaults?.dueDate}
        initialStartTime={createDefaults?.startTime}
        initialEndTime={createDefaults?.endTime}
      />
    </div>
  )
}
