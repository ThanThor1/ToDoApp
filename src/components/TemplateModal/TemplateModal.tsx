import React, { useEffect, useState } from 'react'
import { TaskTemplate } from '../../types'
import { useTodoStore } from '../../store/todoStore'
import { X, Tag, Flag, Plus, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import '../TaskModal/TaskModal.css'

interface TemplateModalProps {
  template?: TaskTemplate
  isOpen: boolean
  onClose: () => void
}

export const TemplateModal: React.FC<TemplateModalProps> = ({ template, isOpen, onClose }) => {
  const { addTemplate, updateTemplate, categories } = useTodoStore()

  const buildInitialFormData = () => {
    const defaultCategory = template?.category || categories[0]?.id || ''
    return {
      title: template?.title || '',
      description: template?.description || '',
      priority: template?.priority || 'medium',
      category: defaultCategory,
      tags: template?.tags || [],
      subtasks: template?.subtasks || [],
    }
  }

  const [formData, setFormData] = useState(buildInitialFormData)
  const [newTag, setNewTag] = useState('')
  const [newSubtask, setNewSubtask] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setFormData(buildInitialFormData())
    setNewTag('')
    setNewSubtask('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, template, categories.length])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim()) return

    if (template) {
      updateTemplate(template.id, {
        ...formData,
      })
    } else {
      addTemplate({
        ...formData,
        // fields not used for templates right now
        startTime: undefined,
        endTime: undefined,
        recurring: { type: 'none', enabled: false, endDate: null },
      })
    }

    onClose()
  }

  const addTag = () => {
    const trimmed = newTag.trim()
    if (!trimmed) return
    if (formData.tags.includes(trimmed)) return
    setFormData({ ...formData, tags: [...formData.tags, trimmed] })
    setNewTag('')
  }

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) })
  }

  const addSubtask = () => {
    const trimmed = newSubtask.trim()
    if (!trimmed) return
    setFormData({
      ...formData,
      subtasks: [...formData.subtasks, { id: Date.now().toString(), title: trimmed, completed: false }],
    })
    setNewSubtask('')
  }

  const removeSubtask = (id: string) => {
    setFormData({
      ...formData,
      subtasks: formData.subtasks.filter((st) => st.id !== id),
    })
  }

  const toggleSubtask = (id: string) => {
    setFormData({
      ...formData,
      subtasks: formData.subtasks.map((st) => (st.id === id ? { ...st, completed: !st.completed } : st)),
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
              <h2>{template ? 'Sửa task mẫu' : 'Task mẫu mới'}</h2>
              <button className="modal-close" onClick={onClose}>
                <X size={20} />
              </button>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <input
                  type="text"
                  className="form-input large"
                  placeholder="Tên task mẫu..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <textarea
                  className="form-textarea"
                  placeholder="Mô tả..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="form-row">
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
                      <input type="checkbox" checked={subtask.completed} onChange={() => toggleSubtask(subtask.id)} />
                      <span className={subtask.completed ? 'completed' : ''}>{subtask.title}</span>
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
                  {template ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
