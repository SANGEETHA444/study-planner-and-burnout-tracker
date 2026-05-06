import { useState, useEffect } from 'react'
import { CheckSquare, Plus, Edit, Trash2, Calendar, Target, AlertTriangle } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { tasksAPI } from '../api'
import toast from 'react-hot-toast'

const Tasks = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const data = await tasksAPI.getAll()
      
      // Handle different response formats
      let tasksArray = []
      if (Array.isArray(data)) {
        tasksArray = data
      } else if (data && typeof data === 'object') {
        if (data.status === 'success' && data.data) {
          // Handle nested structure: {status: 'success', data: {tasks: [...]}}
          if (data.data.tasks && Array.isArray(data.data.tasks)) {
            tasksArray = data.data.tasks
          } else if (Array.isArray(data.data)) {
            tasksArray = data.data
          } else {
            tasksArray = []
          }
        } else if (data.data) {
          tasksArray = Array.isArray(data.data) ? data.data : []
        } else {
          const values = Object.values(data)
          const arrayValue = values.find(val => Array.isArray(val))
          if (arrayValue) {
            tasksArray = arrayValue
          }
        }
      }
      
      console.log('Tasks fetched:', tasksArray)
      
      setTasks(tasksArray)
    } catch (error) {
      console.error('Error fetching tasks:', error)
      toast.error('Failed to load tasks')
      setTasks([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddTask = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    try {
      const taskData = {
        title: formData.get('title'),
        description: formData.get('description'),
        dueDate: formData.get('dueDate'),
        priority: formData.get('priority'),
        category: formData.get('category'),
        status: 'PENDING'
      }
      
      await tasksAPI.create(taskData)
      toast.success('Task added successfully!')
      setShowAddForm(false)
      fetchTasks() // Refresh the list
    } catch (error) {
      console.error('Error adding task:', error)
      toast.error('Failed to add task')
    }
  }

  const handleUpdateTask = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    try {
      const taskData = {
        title: formData.get('title'),
        description: formData.get('description'),
        dueDate: formData.get('dueDate'),
        priority: formData.get('priority'),
        category: formData.get('category'),
        status: formData.get('status')
      }
      
      await tasksAPI.update(editingTask.id, taskData)
      toast.success('Task updated successfully!')
      setEditingTask(null)
      setShowAddForm(false)
      fetchTasks() // Refresh the list
    } catch (error) {
      console.error('Error updating task:', error)
      toast.error('Failed to update task')
    }
  }

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.delete(taskId)
        toast.success('Task deleted successfully!')
        fetchTasks() // Refresh the list
      } catch (error) {
        console.error('Error deleting task:', error)
        toast.error('Failed to delete task')
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return 'bg-accent-100 text-accent-800'
      case 'MEDIUM': return 'bg-warning-100 text-warning-800'
      case 'LOW': return 'bg-success-100 text-success-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'text-success-600'
      case 'IN_PROGRESS': return 'text-warning-600'
      default: return 'text-gray-600'
    }
  }

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true
    if (filter === 'pending') return task.status === 'PENDING'
    if (filter === 'completed') return task.status === 'COMPLETED'
    return true
  })

  const overdueTasks = tasks.filter(task => 
    task.status !== 'COMPLETED' && new Date(task.dueDate) < new Date()
  )

  const todayTasks = tasks.filter(task => {
    const today = new Date()
    return new Date(task.dueDate).toDateString() === today.toDateString()
  })

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-600 mt-1">Manage your assignments and to-do items</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Task
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tasks</p>
              <p className="text-2xl font-bold text-gray-900">{tasks.length}</p>
            </div>
            <CheckSquare className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {tasks.filter(t => t.status === 'PENDING').length}
              </p>
            </div>
            <Target className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">
                {tasks.filter(t => t.status === 'COMPLETED').length}
              </p>
            </div>
            <div className="h-8 w-8 bg-success-100 rounded-full flex items-center justify-center">
              <span className="text-success-600 text-sm">
                {Math.round((tasks.filter(t => t.status === 'COMPLETED').length / tasks.length) * 100)}%
              </span>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue</p>
              <p className="text-2xl font-bold text-accent-600">{overdueTasks.length}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-accent-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >
          All Tasks ({tasks.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Pending ({tasks.filter(t => t.status === 'PENDING').length})
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`btn ${filter === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Completed ({tasks.filter(t => t.status === 'COMPLETED').length})
        </button>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        {filteredTasks.map((task) => (
          <div key={task.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <input
                  type="checkbox"
                  checked={task.status === 'COMPLETED'}
                  className="h-5 w-5 text-primary-600 rounded focus:ring-primary-500"
                  onChange={() => {
                    setTasks(tasks.map(t => 
                      t.id === task.id 
                        ? { ...t, status: t.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED' }
                        : t
                    ))
                  }}
                />
                <div>
                  <h3 className={`font-semibold text-gray-900 ${
                    task.status === 'COMPLETED' ? 'line-through text-gray-500' : ''
                  }`}>
                    {task.title}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">{task.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                    <span className={`badge ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-100">
                      {task.category.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <span className={`text-sm font-medium ${getStatusColor(task.status)}`}>
                  {task.status}
                </span>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => {
                      setEditingTask(task)
                      setShowAddForm(true)
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteTask(task.id)}
                    className="text-gray-400 hover:text-accent-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <CheckSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No tasks found</p>
        </div>
      )}

      {/* Add/Edit Task Modal */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingTask ? 'Edit Task' : 'Add Task'}
            </h2>
            <form onSubmit={editingTask ? handleUpdateTask : handleAddTask} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input 
                  type="text" 
                  name="title"
                  className="input" 
                  placeholder="e.g., Complete assignment" 
                  defaultValue={editingTask?.title}
                  required
                />
              </div>
              
              <div>
                <label className="label">Description</label>
                <textarea 
                  name="description"
                  className="input" 
                  placeholder="Task description" 
                  rows="3"
                  defaultValue={editingTask?.description}
                  required
                />
              </div>
              
              <div>
                <label className="label">Due Date</label>
                <input 
                  type="date" 
                  name="dueDate"
                  className="input" 
                  defaultValue={editingTask?.dueDate}
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Priority</label>
                  <select name="priority" className="input" defaultValue={editingTask?.priority}>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                
                <div>
                  <label className="label">Category</label>
                  <select name="category" className="input" defaultValue={editingTask?.category}>
                    <option value="ASSIGNMENT">Assignment</option>
                    <option value="EXAM_PREP">Exam Prep</option>
                    <option value="PROJECT">Project</option>
                    <option value="STUDY">Study</option>
                  </select>
                </div>
              </div>
              
              {editingTask && (
                <div>
                  <label className="label">Status</label>
                  <select name="status" className="input" defaultValue={editingTask?.status}>
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              )}
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false)
                    setEditingTask(null)
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTask ? 'Update Task' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Tasks
