import api from './axios'

const focusSessionsAPI = {
  // Get all focus sessions
  getAll: async () => {
    const response = await api.get('/focus-sessions')
    return response.data
  },

  // Get focus session by ID
  getById: async (id) => {
    const response = await api.get(`/focus-sessions/${id}`)
    return response.data
  },

  // Create new focus session
  create: async (sessionData) => {
    const response = await api.post('/focus-sessions', sessionData)
    return response.data
  },

  // Update focus session
  update: async (id, sessionData) => {
    const response = await api.put(`/focus-sessions/${id}`, sessionData)
    return response.data
  },

  // Delete focus session
  delete: async (id) => {
    const response = await api.delete(`/focus-sessions/${id}`)
    return response.data
  },

  // Get today's sessions
  getToday: async () => {
    const response = await api.get('/focus-sessions/today')
    return response.data
  },

  // Get sessions by date range
  getByDateRange: async (startDate, endDate) => {
    const response = await api.get(`/focus-sessions?start=${startDate}&end=${endDate}`)
    return response.data
  }
}

export default focusSessionsAPI
