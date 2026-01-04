import React from 'react'
import { useTodoStore } from '../../store/todoStore'
import { motion } from 'framer-motion'
import './ProgressBar.css'

export const ProgressBar: React.FC = () => {
  const { tasks } = useTodoStore()
  
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => t.completed).length
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  return (
    <div className="progress-bar-container">
      <div className="progress-info">
        <span className="progress-label">Progress</span>
        <span className="progress-percentage">{Math.round(progress)}%</span>
      </div>
      <div className="progress-bar-track">
        <motion.div 
          className="progress-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
      <div className="progress-stats">
        <span>{completedTasks} of {totalTasks} tasks completed</span>
      </div>
    </div>
  )
}
