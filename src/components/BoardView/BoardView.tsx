import React, { useState } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd'
import { Task } from '../../types'
import { useFilteredTasks } from '../../hooks/useFilteredTasks'
import { useTodoStore } from '../../store/todoStore'
import { TaskCard } from '../TaskCard/TaskCard'
import { TaskModal } from '../TaskModal/TaskModal'
import { Plus } from 'lucide-react'
import './BoardView.css'

export const BoardView: React.FC = () => {
  const filteredTasks = useFilteredTasks()
  const { updateTask } = useTodoStore()
  const [selectedTask, setSelectedTask] = useState<Task | undefined>()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [createPriority, setCreatePriority] = useState<Task['priority'] | undefined>()

  const columns = [
    { id: 'urgent', title: '🔥 Urgent', priority: 'urgent' },
    { id: 'high', title: '⚡ High', priority: 'high' },
    { id: 'medium', title: '📌 Medium', priority: 'medium' },
    { id: 'low', title: '📝 Low', priority: 'low' },
  ]

  const getTasksByPriority = (priority: string) => {
    return filteredTasks.filter(task => task.priority === priority)
  }

  const onDragEnd = (result: DropResult) => {
    const { destination, draggableId } = result

    if (!destination) return

    const newPriority = destination.droppableId as Task['priority']
    updateTask(draggableId, { priority: newPriority })
  }

  const openEditModal = (task: Task) => {
    setSelectedTask(task)
    setCreatePriority(undefined)
    setIsModalOpen(true)
  }

  const openCreateModal = (priority?: Task['priority']) => {
    setSelectedTask(undefined)
    setCreatePriority(priority)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedTask(undefined)
    setCreatePriority(undefined)
  }

  return (
    <div className="board-view">
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board-columns">
          {columns.map((column) => {
            const tasks = getTasksByPriority(column.priority)
            
            return (
              <div key={column.id} className="board-column">
                <div className="column-header">
                  <h3 className="column-title">{column.title}</h3>
                  <span className="column-count">{tasks.length}</span>
                  <button 
                    className="column-add-button"
                    onClick={() => openCreateModal(column.priority as Task['priority'])}
                    title="Add Task"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <Droppable droppableId={column.priority}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`column-content ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                    >
                      {tasks.map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={snapshot.isDragging ? 'dragging' : ''}
                            >
                              <TaskCard task={task} onEdit={openEditModal} />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      
                      {tasks.length === 0 && (
                        <div className="column-empty">
                          <p>No tasks</p>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            )
          })}
        </div>
      </DragDropContext>

      <TaskModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={closeModal}
        initialPriority={createPriority}
      />
    </div>
  )
}
