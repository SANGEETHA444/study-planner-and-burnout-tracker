import api from './axios'

const burnoutAPI = {
  // Get current burnout status
  getCurrent: async () => {
    const response = await api.get('/burnout/current')
    return response.data
  },

  // Calculate burnout score
  calculate: async (data) => {
    const response = await api.post('/burnout/calculate', data)
    return response.data
  },

  // Get burnout history
  getHistory: async (period) => {
    const response = await api.get(`/burnout/history?period=${period}`)
    return response.data
  },

  // Get burnout records
  getRecords: async () => {
    const response = await api.get('/burnout/records')
    return response.data
  },

  // Create burnout record
  createRecord: async (recordData) => {
    const response = await api.post('/burnout/records', recordData)
    return response.data
  },

  // Get burnout insights
  getInsights: async () => {
    const response = await api.get('/burnout/insights')
    return response.data
  },

  // Get burnout recommendations
  getRecommendations: async (score) => {
    const response = await api.get(`/burnout/recommendations?score=${score}`)
    return response.data
  }
}

export default burnoutAPI
