import React from 'react'
import { Keyboard } from 'lucide-react'
import './KeyboardShortcuts.css'

interface KeyboardShortcutsProps {
  isOpen: boolean
  onClose: () => void
}

export const KeyboardShortcuts: React.FC<KeyboardShortcutsProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  const shortcuts = [
    { key: 'Cmd/Ctrl + N', description: 'Create new task' },
    { key: 'Cmd/Ctrl + K', description: 'Search tasks' },
    { key: 'Cmd/Ctrl + D', description: 'Toggle dark mode' },
    { key: 'Cmd/Ctrl + 1', description: 'Switch to list view' },
    { key: 'Cmd/Ctrl + 2', description: 'Switch to board view' },
    { key: 'Cmd/Ctrl + 3', description: 'Switch to calendar view' },
    { key: 'Esc', description: 'Close modal' },
  ]

  return (
    <>
      <div className="shortcuts-backdrop" onClick={onClose} />
      <div className="shortcuts-panel">
        <div className="shortcuts-header">
          <Keyboard size={24} />
          <h3>Keyboard Shortcuts</h3>
        </div>
        <div className="shortcuts-list">
          {shortcuts.map((shortcut, index) => (
            <div key={index} className="shortcut-item">
              <kbd className="shortcut-key">{shortcut.key}</kbd>
              <span className="shortcut-description">{shortcut.description}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
