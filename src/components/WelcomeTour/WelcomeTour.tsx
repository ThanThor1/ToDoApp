import React, { useState, useEffect } from 'react'
import { X, ChevronRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './WelcomeTour.css'

interface WelcomeTourProps {
  onComplete: () => void
}

export const WelcomeTour: React.FC<WelcomeTourProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenTour')
    if (!hasSeenTour) {
      setTimeout(() => setShow(true), 500)
    } else {
      onComplete()
    }
  }, [onComplete])

  const steps = [
    {
      title: 'Welcome to Todo App! 🎉',
      description: 'A beautiful and powerful task management app designed to help you stay organized and productive.',
      image: '✨'
    },
    {
      title: 'Three Powerful Views',
      description: 'Switch between List, Board (Kanban), and Calendar views. Each view is designed for different workflows.',
      image: '📊'
    },
    {
      title: 'Smart Organization',
      description: 'Use categories, tags, priorities, and due dates to organize your tasks exactly how you want.',
      image: '🏷️'
    },
    {
      title: 'Keyboard Shortcuts',
      description: 'Work faster with keyboard shortcuts. Press Cmd/Ctrl + N to create tasks, Cmd/Ctrl + K to search, and more!',
      image: '⌨️'
    },
    {
      title: 'Ready to Get Started?',
      description: "We've added some sample tasks to help you explore. Feel free to edit or delete them!",
      image: '🚀'
    }
  ]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = () => {
    localStorage.setItem('hasSeenTour', 'true')
    setShow(false)
    setTimeout(onComplete, 300)
  }

  if (!show) return null

  const step = steps[currentStep]

  return (
    <AnimatePresence>
      <div className="tour-overlay">
        <motion.div
          className="tour-modal"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
        >
          <button className="tour-close" onClick={handleComplete}>
            <X size={20} />
          </button>

          <div className="tour-content">
            <div className="tour-image">{step.image}</div>
            <h2 className="tour-title">{step.title}</h2>
            <p className="tour-description">{step.description}</p>
          </div>

          <div className="tour-footer">
            <div className="tour-dots">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={`tour-dot ${index === currentStep ? 'active' : ''}`}
                  onClick={() => setCurrentStep(index)}
                />
              ))}
            </div>

            <div className="tour-actions">
              <button className="tour-button secondary" onClick={handleComplete}>
                Skip
              </button>
              <button className="tour-button primary" onClick={handleNext}>
                {currentStep < steps.length - 1 ? (
                  <>
                    Next <ChevronRight size={18} />
                  </>
                ) : (
                  "Let's Go!"
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
