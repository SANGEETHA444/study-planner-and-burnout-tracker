import api from './axios'

const moodLogsAPI = {
  // Get all mood logs
  getAll: async () => {
    const response = await api.get('/mood-logs')
    return response.data
  },

  // Get mood log by ID
  getById: async (id) => {
    const response = await api.get(`/mood-logs/${id}`)
    return response.data
  },

  // Create new mood log
  create: async (logData) => {
    const response = await api.post('/mood-logs', logData)
    return response.data
  },

  // Update mood log
  update: async (id, logData) => {
    const response = await api.put(`/mood-logs/${id}`, logData)
    return response.data
  },

  // Delete mood log
  delete: async (id) => {
    const response = await api.delete(`/mood-logs/${id}`)
    return response.data
  },

  // Get today's mood log
  getToday: async () => {
    const response = await api.get('/mood-logs/today')
    return response.data
  },

  // Get mood logs by date range
  getByDateRange: async (startDate, endDate) => {
    const response = await api.get(`/mood-logs?start=${startDate}&end=${endDate}`)
    return response.data
  },

  // Get mood logs by period
  getByPeriod: async (period) => {
    const response = await api.get(`/mood-logs/period/${period}`)
    return response.data
  }
}

export default moodLogsAPI
