import api from './axios'

const goalsAPI = {
  // Get all goals
  getAll: async () => {
    const response = await api.get('/goals')
    return response.data
  },

  // Get goal by ID
  getById: async (id) => {
    const response = await api.get(`/goals/${id}`)
    return response.data
  },

  // Create new goal
  create: async (goalData) => {
    const response = await api.post('/goals', goalData)
    return response.data
  },

  // Update goal
  update: async (id, goalData) => {
    const response = await api.put(`/goals/${id}`, goalData)
    return response.data
  },

  // Delete goal
  delete: async (id) => {
    const response = await api.delete(`/goals/${id}`)
    return response.data
  },

  // Update goal progress
  updateProgress: async (id, progress) => {
    const response = await api.patch(`/goals/${id}/progress`, { achievedValue: progress })
    return response.data
  },

  // Get goals by type
  getByType: async (type) => {
    const response = await api.get(`/goals?type=${type}`)
    return response.data
  }
}

export default goalsAPI
