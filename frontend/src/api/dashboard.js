import api from './axios'

const dashboardAPI = {
  // Get dashboard analytics
  getAnalytics: async () => {
    const response = await api.get('/analytics/dashboard')
    return response.data
  },

  // Get study hours chart data
  getStudyHoursChart: async (period = '30') => {
    const response = await api.get('/analytics/study-hours', { params: { period } })
    return response.data
  },

  // Get subject progress chart data
  getSubjectProgressChart: async () => {
    const response = await api.get('/analytics/subject-progress')
    return response.data
  },

  // Get task completion chart data
  getTaskCompletionChart: async (period = '30') => {
    const response = await api.get('/analytics/task-completion', { params: { period } })
    return response.data
  },

  // Get burnout trend chart data
  getBurnoutTrendChart: async (period = '30') => {
    const response = await api.get('/analytics/burnout-trend', { params: { period } })
    return response.data
  }
}

export default dashboardAPI
