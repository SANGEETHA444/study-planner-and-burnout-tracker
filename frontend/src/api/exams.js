import api from './axios'

const examsAPI = {
  // Get all exams
  getAll: async () => {
    const response = await api.get('/exams')
    return response.data
  },

  // Get exam by ID
  getById: async (id) => {
    const response = await api.get(`/exams/${id}`)
    return response.data
  },

  // Create new exam
  create: async (examData) => {
    const response = await api.post('/exams', examData)
    return response.data
  },

  // Update exam
  update: async (id, examData) => {
    const response = await api.put(`/exams/${id}`, examData)
    return response.data
  },

  // Delete exam
  delete: async (id) => {
    const response = await api.delete(`/exams/${id}`)
    return response.data
  },

  // Get upcoming exams
  getUpcoming: async () => {
    const response = await api.get('/exams/upcoming')
    return response.data
  },

  // Get past exams
  getPast: async () => {
    const response = await api.get('/exams/past')
    return response.data
  },

  // Update preparation status
  updatePreparation: async (id, status) => {
    const response = await api.patch(`/exams/${id}/preparation`, { preparationStatus: status })
    return response.data
  }
}

export default examsAPI
