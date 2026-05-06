import api from './axios'

const studyPlansAPI = {
  // Get all study plans
  getAll: async () => {
    const response = await api.get('/study-plans')
    return response.data
  },

  // Get study plan by ID
  getById: async (id) => {
    const response = await api.get(`/study-plans/${id}`)
    return response.data
  },

  // Create new study plan
  create: async (planData) => {
    const response = await api.post('/study-plans', planData)
    return response.data
  },

  // Update study plan
  update: async (id, planData) => {
    const response = await api.put(`/study-plans/${id}`, planData)
    return response.data
  },

  // Delete study plan
  delete: async (id) => {
    const response = await api.delete(`/study-plans/${id}`)
    return response.data
  },

  // Get study plans for a week
  getWeekPlans: async (startDate) => {
    const response = await api.get(`/study-plans/week?start=${startDate}`)
    return response.data
  },

  // Get study plans for a subject
  getSubjectPlans: async (subjectId) => {
    const response = await api.get(`/study-plans/subject/${subjectId}`)
    return response.data
  },

  // Get today's study plans
  getToday: async () => {
    const response = await api.get('/study-plans/today')
    return response.data
  },

  // Update study plan status
  updateStatus: async (id, status) => {
    const response = await api.patch(`/study-plans/${id}/status`, { status })
    return response.data
  }
}

export default studyPlansAPI
