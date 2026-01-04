import React, { useEffect, useState } from 'react'
import { Task } from '../../types'
import { useTodoStore } from '../../store/todoStore'
import { X, Calendar, Tag, Flag, Plus, Trash2, Clock, Repeat } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import './TaskModal.css'

interface TaskModalProps {
  task?: Task
  isOpen: boolean
  onClose: () => void
  initialDueDate?: string
  initialStartTime?: string
  initialEndTime?: string
  initialPriority?: Task['priority']
}

export const TaskModal: React.FC<TaskModalProps> = ({
  task,
  isOpen,
  onClose,
  initialDueDate,
  initialStartTime,
  initialEndTime,
  initialPriority,
}) => {
  const { addTask, updateTask, categories, templates } = useTodoStore()

  const toDateInputValue = (value: string | null | undefined) => {
    if (!value) return ''
    // Supports both ISO strings and YYYY-MM-DD.
    return value.length >= 10 ? value.slice(0, 10) : value
  }

  const buildInitialFormData = () => {
    const defaultCategory = task?.category || categories[0]?.id || ''
    const defaultToday = format(new Date(), 'yyyy-MM-dd')
    const dueDateForCreate = toDateInputValue(initialDueDate) || defaultToday
    return {
      title: task?.title || '',
      description: task?.description || '',
      priority: task?.priority || initialPriority || 'medium',
      category: defaultCategory,
      dueDate: task ? toDateInputValue(task.dueDate) : dueDateForCreate,
      startTime: task?.startTime || initialStartTime || '09:00',
      endTime: task?.endTime || initialEndTime || '10:00',
      recurring: task?.recurring || { type: 'none' as const, enabled: false, endDate: null },
      tags: task?.tags || [],
      subtasks: task?.subtasks || [],
    }
  }
  
  const [formData, setFormData] = useState(buildInitialFormData)

  const [newTag, setNewTag] = useState('')
  const [newSubtask, setNewSubtask] = useState('')
  const [selectedTemplateId, setSelectedTemplateId] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setFormData(buildInitialFormData())
    setNewTag('')
    setNewSubtask('')
    setSelectedTemplateId('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, task, initialDueDate, initialStartTime, initialEndTime, categories.length])

  useEffect(() => {
    if (!isOpen) return
    if (task) return
    if (!selectedTemplateId) return

    const tpl = templates.find((t) => t.id === selectedTemplateId)
    if (!tpl) return

    setFormData((prev) => ({
      ...prev,
      title: tpl.title,
      description: tpl.description,
      priority: tpl.priority,
      category: tpl.category,
      startTime: tpl.startTime || prev.startTime,
      endTime: tpl.endTime || prev.endTime,
      recurring: tpl.recurring || prev.recurring,
      tags: tpl.tags,
      subtasks: tpl.subtasks,
    }))
  }, [isOpen, task, selectedTemplateId, templates])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim()) return

    const dueDateToSave = formData.dueDate ? formData.dueDate : null

    if (task) {
      updateTask(task.id, {
        ...formData,
        dueDate: dueDateToSave,
        completed: task.completed,
      })
    } else {
      addTask({
        ...formData,
        dueDate: dueDateToSave,
        completed: false,
        subtasks: formData.subtasks,
      })
    }

    onClose()
  }

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, newTag.trim()] })
      setNewTag('')
    }
  }

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) })
  }

  const addSubtask = () => {
    if (newSubtask.trim()) {
      setFormData({
        ...formData,
        subtasks: [
          ...formData.subtasks,
          { id: Date.now().toString(), title: newSubtask.trim(), completed: false }
        ]
      })
      setNewSubtask('')
    }
  }

  const removeSubtask = (id: string) => {
    setFormData({
      ...formData,
      subtasks: formData.subtasks.filter(st => st.id !== id)
    })
  }

  const toggleSubtask = (id: string) => {
    setFormData({
      ...formData,
      subtasks: formData.subtasks.map(st =>
        st.id === id ? { ...st, completed: !st.completed } : st
      )
    })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-container"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>{task ? 'Edit Task' : 'New Task'}</h2>
              <button className="modal-close" onClick={onClose}>
                <X size={20} />
              </button>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
              {!task && templates.length > 0 && (
                <div className="form-group">
                  <label className="form-label">Dùng task mẫu</label>
                  <select
                    className="form-select"
                    value={selectedTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                  >
                    <option value="">-- Chọn từ lưu trữ --</option>
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <input
                  type="text"
                  className="form-input large"
                  placeholder="Task title..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <textarea
                  className="form-textarea"
                  placeholder="Description..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    <Calendar size={16} />
                    Due Date
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Flag size={16} />
                    Priority
                  </label>
                  <select
                    className="form-select"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <div className="category-grid">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`category-button ${formData.category === cat.id ? 'active' : ''}`}
                      onClick={() => setFormData({ ...formData, category: cat.id })}
                      style={{
                        borderColor: formData.category === cat.id ? cat.color : 'transparent',
                      }}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    <Clock size={16} />
                    Start Time
                  </label>
                  <input
                    type="time"
                    className="form-input"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Clock size={16} />
                    End Time
                  </label>
                  <input
                    type="time"
                    className="form-input"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Repeat size={16} />
                  Recurring
                </label>
                <div className="recurring-config">
                  <select
                    className="form-select"
                    value={formData.recurring.type}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      recurring: { 
                        ...formData.recurring, 
                        type: e.target.value as any,
                        enabled: e.target.value !== 'none'
                      } 
                    })}
                  >
                    <option value="none">Không lặp lại</option>
                    <option value="daily">Hàng ngày</option>
                    <option value="weekly">Hàng tuần (cùng thứ)</option>
                    <option value="monthly">Hàng tháng (cùng ngày)</option>
                  </select>
                  
                  {formData.recurring.type !== 'none' && (
                    <div className="recurring-end-date">
                      <label className="form-label-small">Kết thúc lặp lại:</label>
                      <input
                        type="date"
                        className="form-input small"
                        value={formData.recurring.endDate || ''}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          recurring: { 
                            ...formData.recurring, 
                            endDate: e.target.value || null
                          } 
                        })}
                        placeholder="Không giới hạn"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Tag size={16} />
                  Tags
                </label>
                <div className="tags-container">
                  {formData.tags.map((tag) => (
                    <div key={tag} className="tag-chip">
                      <span>{tag}</span>
                      <button type="button" onClick={() => removeTag(tag)}>
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  <div className="tag-input-wrapper">
                    <input
                      type="text"
                      className="tag-input"
                      placeholder="Add tag..."
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    />
                    <button type="button" onClick={addTag} className="tag-add-button">
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Subtasks</label>
                <div className="subtasks-container">
                  {formData.subtasks.map((subtask) => (
                    <div key={subtask.id} className="subtask-item">
                      <input
                        type="checkbox"
                        checked={subtask.completed}
                        onChange={() => toggleSubtask(subtask.id)}
                      />
                      <span className={subtask.completed ? 'completed' : ''}>
                        {subtask.title}
                      </span>
                      <button type="button" onClick={() => removeSubtask(subtask.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  <div className="subtask-input-wrapper">
                    <input
                      type="text"
                      className="subtask-input"
                      placeholder="Add subtask..."
                      value={newSubtask}
                      onChange={(e) => setNewSubtask(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSubtask())}
                    />
                    <button type="button" onClick={addSubtask} className="subtask-add-button">
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="button secondary" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="button primary">
                  {task ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
