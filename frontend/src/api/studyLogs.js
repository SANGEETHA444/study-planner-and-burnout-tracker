import api from './axios'

const studyLogsAPI = {
  // Get all study logs
  getAll: async () => {
    const response = await api.get('/study-logs')
    return response.data
  },

  // Get study log by ID
  getById: async (id) => {
    const response = await api.get(`/study-logs/${id}`)
    return response.data
  },

  // Create new study log
  create: async (logData) => {
    const response = await api.post('/study-logs', logData)
    return response.data
  },

  // Update study log
  update: async (id, logData) => {
    const response = await api.put(`/study-logs/${id}`, logData)
    return response.data
  },

  // Delete study log
  delete: async (id) => {
    const response = await api.delete(`/study-logs/${id}`)
    return response.data
  },

  // Get today's study logs
  getToday: async () => {
    const response = await api.get('/study-logs/today')
    return response.data
  },

  // Get study logs by date range
  getByDateRange: async (startDate, endDate) => {
    const response = await api.get(`/study-logs?start=${startDate}&end=${endDate}`)
    return response.data
  },

  // Get study logs by subject
  getBySubject: async (subjectId) => {
    const response = await api.get(`/study-logs/subject/${subjectId}`)
    return response.data
  }
}

export default studyLogsAPI
