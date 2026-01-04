import { useEffect } from 'react'
import { useTodoStore } from '../store/todoStore'

export const useKeyboardShortcuts = (
  onNewTask?: () => void,
  onSearch?: () => void
) => {
  const { toggleDarkMode, setViewMode } = useTodoStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K - Search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        onSearch?.()
      }

      // Cmd/Ctrl + N - New Task
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        onNewTask?.()
      }

      // Cmd/Ctrl + D - Toggle Dark Mode
      if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
        e.preventDefault()
        toggleDarkMode()
      }

      // Cmd/Ctrl + 1/2/3/4 - Switch Views
      if ((e.metaKey || e.ctrlKey) && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault()
        const views = ['list', 'board', 'calendar', 'library'] as const
        setViewMode(views[parseInt(e.key) - 1])
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onNewTask, onSearch, toggleDarkMode, setViewMode])
}
