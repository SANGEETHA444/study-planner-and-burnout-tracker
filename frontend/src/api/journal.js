import api from './axios'

const journalAPI = {
  // Get all journal entries
  getAll: async () => {
    const response = await api.get('/journal')
    return response.data
  },

  // Get journal entry by ID
  getById: async (id) => {
    const response = await api.get(`/journal/${id}`)
    return response.data
  },

  // Create or update journal entry
  createOrUpdate: async (entryData) => {
    const response = await api.post('/journal', entryData)
    return response.data
  },

  // Update journal entry
  update: async (id, entryData) => {
    const response = await api.put(`/journal/${id}`, entryData)
    return response.data
  },

  // Delete journal entry
  delete: async (id) => {
    const response = await api.delete(`/journal/${id}`)
    return response.data
  },

  // Get today's journal entry
  getToday: async () => {
    const response = await api.get('/journal/today')
    return response.data
  },

  // Get journal entry by date
  getByDate: async (date) => {
    const response = await api.get(`/journal/date/${date}`)
    return response.data
  },

  // Get journal entries by period
  getByPeriod: async (period) => {
    const response = await api.get(`/journal/period/${period}`)
    return response.data
  },

  // Get journal analytics
  getAnalytics: async (period) => {
    const response = await api.get(`/journal/analytics?period=${period}`)
    return response.data
  }
}

export default journalAPI
