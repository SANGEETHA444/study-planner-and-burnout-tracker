import api from './axios'

const habitsAPI = {
  // Get all habits
  getAll: async () => {
    const response = await api.get('/habits')
    return response.data
  },

  // Get habit by ID
  getById: async (id) => {
    const response = await api.get(`/habits/${id}`)
    return response.data
  },

  // Create new habit
  create: async (habitData) => {
    const response = await api.post('/habits', habitData)
    return response.data
  },

  // Update habit
  update: async (id, habitData) => {
    const response = await api.put(`/habits/${id}`, habitData)
    return response.data
  },

  // Delete habit
  delete: async (id) => {
    const response = await api.delete(`/habits/${id}`)
    return response.data
  },

  // Log habit completion
  logCompletion: async (habitId, logData) => {
    const response = await api.post(`/habits/${habitId}/log`, logData)
    return response.data
  },

  // Get habit analytics
  getAnalytics: async (habitId) => {
    const response = await api.get(`/habits/${habitId}/analytics`)
    return response.data
  },

  // Get habit logs
  getLogs: async (habitId, period) => {
    const response = await api.get(`/habits/${habitId}/logs?period=${period}`)
    return response.data
  },

  // Get habit streak
  getStreak: async (habitId) => {
    const response = await api.get(`/habits/${habitId}/streak`)
    return response.data
  }
}

export default habitsAPI
