import React, { useState } from 'react'
import { useTodoStore } from '../../store/todoStore'
import { Plus, X } from 'lucide-react'
import { format } from 'date-fns'
import './QuickAddTask.css'

export const QuickAddTask: React.FC = () => {
  const { addTask, categories } = useTodoStore()
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    addTask({
      title: title.trim(),
      description: '',
      priority: 'medium',
      category: categories[0]?.id || '',
      dueDate: format(new Date(), 'yyyy-MM-dd'),
      tags: [],
      subtasks: [],
      completed: false,
    })

    setTitle('')
    setIsOpen(false)
  }

  if (!isOpen) {
    return (
      <button className="quick-add-trigger" onClick={() => setIsOpen(true)}>
        <Plus size={18} />
        <span>Quick Add Task</span>
      </button>
    )
  }

  return (
    <form className="quick-add-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="What do you need to do?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        autoFocus
        className="quick-add-input"
      />
      <div className="quick-add-actions">
        <button type="submit" className="quick-add-submit">
          Add
        </button>
        <button 
          type="button" 
          className="quick-add-cancel"
          onClick={() => {
            setIsOpen(false)
            setTitle('')
          }}
        >
          <X size={16} />
        </button>
      </div>
    </form>
  )
}
