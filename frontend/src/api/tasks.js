import api from './axios'

const tasksAPI = {
  // Get all tasks
  getAll: async () => {
    const response = await api.get('/tasks')
    return response.data
  },

  // Get task by ID
  getById: async (id) => {
    const response = await api.get(`/tasks/${id}`)
    return response.data
  },

  // Create new task
  create: async (taskData) => {
    const response = await api.post('/tasks', taskData)
    return response.data
  },

  // Update task
  update: async (id, taskData) => {
    const response = await api.put(`/tasks/${id}`, taskData)
    return response.data
  },

  // Delete task
  delete: async (id) => {
    const response = await api.delete(`/tasks/${id}`)
    return response.data
  },

  // Toggle task completion
  toggleComplete: async (id) => {
    const response = await api.patch(`/tasks/${id}/toggle`)
    return response.data
  },

  // Get tasks by status
  getByStatus: async (status) => {
    const response = await api.get(`/tasks?status=${status}`)
    return response.data
  }
}

export default tasksAPI
