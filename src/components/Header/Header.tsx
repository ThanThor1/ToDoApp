import React, { useState } from 'react'
import { useTodoStore } from '../../store/todoStore'
import { KeyboardShortcuts } from '../KeyboardShortcuts/KeyboardShortcuts'
import { 
  LayoutList, 
  LayoutGrid, 
  Calendar,
  Archive,
  Search,
  Moon,
  Sun,
  Settings,
  Keyboard
} from 'lucide-react'
import './Header.css'

export const Header: React.FC = () => {
  const { 
    viewMode, 
    setViewMode, 
    darkMode, 
    toggleDarkMode,
    searchQuery,
    setSearchQuery 
  } = useTodoStore()

  const [showShortcuts, setShowShortcuts] = useState(false)

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="header-title">📝 Todo App</h1>
      </div>

      <div className="header-center">
        <div className="search-container">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            placeholder="Search tasks..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="header-right">
        <div className="view-switcher">
          <button
            className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
            title="List View"
          >
            <LayoutList size={20} />
          </button>
          <button
            className={`view-button ${viewMode === 'board' ? 'active' : ''}`}
            onClick={() => setViewMode('board')}
            title="Board View"
          >
            <LayoutGrid size={20} />
          </button>
          <button
            className={`view-button ${viewMode === 'calendar' ? 'active' : ''}`}
            onClick={() => setViewMode('calendar')}
            title="Calendar View"
          >
            <Calendar size={20} />
          </button>
          <button
            className={`view-button ${viewMode === 'library' ? 'active' : ''}`}
            onClick={() => setViewMode('library')}
            title="Library"
          >
            <Archive size={20} />
          </button>
        </div>

        <button className="icon-button" onClick={toggleDarkMode} title="Toggle Theme">
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button className="icon-button" onClick={() => setShowShortcuts(true)} title="Keyboard Shortcuts">
          <Keyboard size={20} />
        </button>

        <button className="icon-button" title="Settings">
          <Settings size={20} />
        </button>
      </div>

      <KeyboardShortcuts isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </header>
  )
}
