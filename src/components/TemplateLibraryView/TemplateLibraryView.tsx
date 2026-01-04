import React, { useState } from 'react'
import { useTodoStore } from '../../store/todoStore'
import { Plus, Trash2 } from 'lucide-react'
import { TaskTemplate } from '../../types'
import { TemplateModal } from '../TemplateModal/TemplateModal'
import './TemplateLibraryView.css'

export const TemplateLibraryView: React.FC = () => {
  const templates = useTodoStore((s) => s.templates || [])
  const deleteTemplate = useTodoStore((s) => s.deleteTemplate)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<TaskTemplate | undefined>()

  return (
    <div className="template-library-view">
      <div className="template-library-header">
        <div>
          <h2 className="template-library-title">Lưu trữ</h2>
          <p className="template-library-subtitle">Lưu các task mẫu để dùng lại nhanh</p>
        </div>

        <button
          className="template-add-button"
          type="button"
          onClick={() => {
            setSelectedTemplate(undefined)
            setIsModalOpen(true)
          }}
          title="Thêm task mẫu"
        >
          <Plus size={16} />
          Thêm
        </button>
      </div>

      <div className="template-list">
        {templates.length === 0 ? (
          <div className="template-empty">Chưa có task mẫu nào.</div>
        ) : (
          templates.map((tpl) => (
            <div key={tpl.id} className="template-item">
              <button
                className="template-item-main"
                onClick={() => {
                  setSelectedTemplate(tpl)
                  setIsModalOpen(true)
                }}
                title="Sửa"
              >
                <div className="template-item-title">{tpl.title}</div>
              </button>
              <button
                className="template-item-delete"
                onClick={() => deleteTemplate(tpl.id)}
                title="Xóa"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>

      <TemplateModal
        template={selectedTemplate}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedTemplate(undefined)
        }}
      />
    </div>
  )
}
