import api from './axios'

const wellnessLogsAPI = {
  // Get all wellness logs
  getAll: async () => {
    const response = await api.get('/wellness-logs')
    return response.data
  },

  // Get wellness log by ID
  getById: async (id) => {
    const response = await api.get(`/wellness-logs/${id}`)
    return response.data
  },

  // Create new wellness log
  create: async (logData) => {
    const response = await api.post('/wellness-logs', logData)
    return response.data
  },

  // Update wellness log
  update: async (id, logData) => {
    const response = await api.put(`/wellness-logs/${id}`, logData)
    return response.data
  },

  // Delete wellness log
  delete: async (id) => {
    const response = await api.delete(`/wellness-logs/${id}`)
    return response.data
  },

  // Get today's wellness log
  getToday: async () => {
    const response = await api.get('/wellness-logs/today')
    return response.data
  },

  // Get wellness logs by date range
  getByDateRange: async (startDate, endDate) => {
    const response = await api.get(`/wellness-logs?start=${startDate}&end=${endDate}`)
    return response.data
  },

  // Get wellness statistics
  getStats: async (period) => {
    const response = await api.get(`/wellness-logs/stats?period=${period}`)
    return response.data
  }
}

export default wellnessLogsAPI
