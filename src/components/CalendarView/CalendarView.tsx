import React, { useState } from 'react'
import { Task } from '../../types'
import { useFilteredTasks } from '../../hooks/useFilteredTasks'
import { useTodoStore } from '../../store/todoStore'
import { TaskModal } from '../TaskModal/TaskModal'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
  addMonths,
  subMonths
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './CalendarView.css'

export const CalendarView: React.FC = () => {
  const filteredTasks = useFilteredTasks()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedTask, setSelectedTask] = useState<Task | undefined>()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const getTasksForDay = (day: Date) => {
    return filteredTasks.filter(task => {
      if (!task.dueDate) return false
      return isSameDay(parseISO(task.dueDate), day)
    })
  }

  const openEditModal = (task: Task) => {
    setSelectedTask(task)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedTask(undefined)
  }

  const priorityColors = {
    low: '#10b981',
    medium: '#f59e0b',
    high: '#ef4444',
    urgent: '#dc2626'
  }

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <div className="calendar-header-left">
          <h2 className="calendar-title">{format(currentDate, 'MMMM yyyy')}</h2>
        </div>
        
        <div className="calendar-header-right">
          <button 
            className="calendar-nav-button"
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
          >
            <ChevronLeft size={20} />
          </button>
          
          <button 
            className="calendar-today-button"
            onClick={() => setCurrentDate(new Date())}
          >
            Today
          </button>
          
          <button 
            className="calendar-nav-button"
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        <div className="calendar-weekdays">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="weekday-header">
              {day}
            </div>
          ))}
        </div>

        <div className="calendar-days">
          {daysInMonth.map((day, index) => {
            const tasksForDay = getTasksForDay(day)
            const isCurrentMonth = isSameMonth(day, currentDate)
            const isTodayDate = isToday(day)

            return (
              <div
                key={index}
                className={`calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${isTodayDate ? 'today' : ''}`}
              >
                <div className="day-header">
                  <span className="day-number">{format(day, 'd')}</span>
                  {tasksForDay.length > 0 && (
                    <span className="day-count">{tasksForDay.length}</span>
                  )}
                </div>

                <div className="day-tasks">
                  {tasksForDay.slice(0, 3).map(task => {
                    const category = useTodoStore.getState().categories.find(c => c.id === task.category)
                    
                    return (
                      <div
                        key={task.id}
                        className={`calendar-task ${task.completed ? 'completed' : ''}`}
                        style={{ borderLeftColor: priorityColors[task.priority] }}
                        onClick={() => openEditModal(task)}
                      >
                        <span className="task-emoji">{category?.icon || '📝'}</span>
                        <span className="task-text">{task.title}</span>
                      </div>
                    )
                  })}
                  
                  {tasksForDay.length > 3 && (
                    <div className="more-tasks">
                      +{tasksForDay.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <TaskModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={closeModal}
      />
    </div>
  )
}
