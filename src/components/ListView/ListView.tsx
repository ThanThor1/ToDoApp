import React, { useState } from 'react'
import { Task } from '../../types'
import { useFilteredTasks } from '../../hooks/useFilteredTasks'
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts'
import { useTodoStore } from '../../store/todoStore'
import { TaskCard } from '../TaskCard/TaskCard'
import { TaskModal } from '../TaskModal/TaskModal'
import { QuickAddTask } from '../QuickAddTask/QuickAddTask'
import { Plus, SortAsc } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './ListView.css'

export const ListView: React.FC = () => {
  const filteredTasks = useFilteredTasks()
  const { sortType, setSortType } = useTodoStore()
  const [selectedTask, setSelectedTask] = useState<Task | undefined>()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const sortOptions = [
    { value: 'dueDate', label: 'Due Date' },
    { value: 'priority', label: 'Priority' },
    { value: 'created', label: 'Created' },
    { value: 'updated', label: 'Updated' },
    { value: 'alphabetical', label: 'A-Z' },
  ]

  const openEditModal = (task: Task) => {
    setSelectedTask(task)
    setIsModalOpen(true)
  }

  const openCreateModal = () => {
    setSelectedTask(undefined)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedTask(undefined)
  }

  // Keyboard shortcuts
  useKeyboardShortcuts(openCreateModal)

  return (
    <div className="list-view">
      <div className="list-header">
        <div className="list-header-left">
          <h2 className="list-title">Tasks</h2>
          <span className="list-count">{filteredTasks.length} tasks</span>
        </div>
        
        <div className="list-header-right">
          <div className="sort-dropdown">
            <SortAsc size={16} />
            <select
              value={sortType}
              onChange={(e) => setSortType(e.target.value as any)}
              className="sort-select"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button className="add-task-button" onClick={openCreateModal}>
            <Plus size={20} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      <div className="tasks-container">
        <div className="quick-add-container">
          <QuickAddTask />
        </div>

        <AnimatePresence mode="popLayout">
          {filteredTasks.length === 0 ? (
            <motion.div
              className="empty-state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <div className="empty-icon">📝</div>
              <h3>No tasks found</h3>
              <p>Create your first task to get started!</p>
              <button className="button primary" onClick={openCreateModal}>
                <Plus size={18} />
                Create Task
              </button>
            </motion.div>
          ) : (
            <div className="tasks-grid">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={openEditModal}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      <TaskModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={closeModal}
      />
    </div>
  )
}
