import React from 'react'
import { Task } from '../../types'
import { useTodoStore } from '../../store/todoStore'
import { 
  CheckCircle2, 
  Circle, 
  Calendar,
  Tag,
  MoreVertical,
  Trash2,
  Edit2
} from 'lucide-react'
import { format, isPast, isToday } from 'date-fns'
import { motion } from 'framer-motion'
import './TaskCard.css'

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit }) => {
  const { toggleTaskComplete, deleteTask, categories } = useTodoStore()
  const [showMenu, setShowMenu] = React.useState(false)

  const category = categories.find(c => c.id === task.category)
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !task.completed
  const isDueToday = task.dueDate && isToday(new Date(task.dueDate))

  const priorityColors = {
    low: '#10b981',
    medium: '#f59e0b',
    high: '#ef4444',
    urgent: '#dc2626'
  }

  return (
    <motion.div
      className={`task-card ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      layout
    >
      <div className="task-card-main">
        <button
          className="task-checkbox"
          onClick={() => toggleTaskComplete(task.id)}
        >
          {task.completed ? (
            <CheckCircle2 size={22} className="check-icon checked" />
          ) : (
            <Circle size={22} className="check-icon" />
          )}
        </button>

        <div className="task-content" onClick={() => onEdit(task)}>
          <h3 className="task-title">{task.title}</h3>
          {task.description && (
            <p className="task-description">{task.description}</p>
          )}

          <div className="task-meta">
            {task.dueDate && (
              <div className={`task-meta-item ${isDueToday ? 'today' : ''}`}>
                <Calendar size={14} />
                <span>{format(new Date(task.dueDate), 'MMM dd')}</span>
              </div>
            )}

            {category && (
              <div className="task-meta-item">
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </div>
            )}

            {task.tags.length > 0 && (
              <div className="task-meta-item">
                <Tag size={14} />
                <span>{task.tags[0]}</span>
                {task.tags.length > 1 && (
                  <span className="tag-count">+{task.tags.length - 1}</span>
                )}
              </div>
            )}
          </div>

          {task.subtasks.length > 0 && (
            <div className="task-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${(task.subtasks.filter(st => st.completed).length / task.subtasks.length) * 100}%` 
                  }}
                />
              </div>
              <span className="progress-text">
                {task.subtasks.filter(st => st.completed).length}/{task.subtasks.length}
              </span>
            </div>
          )}
        </div>

        <div className="task-actions">
          <div 
            className="priority-indicator"
            style={{ backgroundColor: priorityColors[task.priority] }}
            title={`Priority: ${task.priority}`}
          />
          
          <button
            className="task-action-button"
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
          >
            <MoreVertical size={16} />
          </button>

          {showMenu && (
            <div className="task-menu">
              <button onClick={() => { onEdit(task); setShowMenu(false) }}>
                <Edit2 size={14} />
                <span>Edit</span>
              </button>
              <button 
                onClick={() => { deleteTask(task.id); setShowMenu(false) }}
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
}
