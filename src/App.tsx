import React, { useEffect, useState } from 'react'
import { useTodoStore } from './store/todoStore'
import { useToastStore } from './store/toastStore'
import { setToastFunction } from './store/todoStore'
import { Header } from './components/Header/Header'
import { Sidebar } from './components/Sidebar/Sidebar'
import { ListView } from './components/ListView/ListView'
import { BoardView } from './components/BoardView/BoardView'
import { GoogleCalendarView } from './components/GoogleCalendarView/GoogleCalendarView'
import { TemplateLibraryView } from './components/TemplateLibraryView/TemplateLibraryView'
import { ToastContainer } from './components/Toast/Toast'
import { SplashScreen } from './components/SplashScreen/SplashScreen'
import { WelcomeTour } from './components/WelcomeTour/WelcomeTour'
import './styles/index.css'
import './App.css'

function App() {
  const { viewMode, darkMode } = useTodoStore()
  const { toasts, removeToast, addToast } = useToastStore()
  const [showSplash, setShowSplash] = useState(true)
  const [showTour, setShowTour] = useState(false)

  useEffect(() => {
    setToastFunction(addToast)
  }, [addToast])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => {
        setShowSplash(false)
        setShowTour(true)
      }} />}
      
      {showTour && <WelcomeTour onComplete={() => setShowTour(false)} />}
      
      <div className="app">
        <Header />
        <div className="app-main">
          <Sidebar />
          <main className="app-content">
            {viewMode === 'list' && <ListView />}
            {viewMode === 'board' && <BoardView />}
            {viewMode === 'calendar' && <GoogleCalendarView />}
            {viewMode === 'library' && <TemplateLibraryView />}
          </main>
        </div>
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>
    </>
  )
}

export default App
