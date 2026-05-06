import api from './axios'

const resourcesAPI = {
  // Get all resources
  getAll: async () => {
    const response = await api.get('/resources')
    return response.data
  },

  // Get resource by ID
  getById: async (id) => {
    const response = await api.get(`/resources/${id}`)
    return response.data
  },

  // Create new resource
  create: async (resourceData) => {
    const response = await api.post('/resources', resourceData)
    return response.data
  },

  // Update resource
  update: async (id, resourceData) => {
    const response = await api.put(`/resources/${id}`, resourceData)
    return response.data
  },

  // Delete resource
  delete: async (id) => {
    const response = await api.delete(`/resources/${id}`)
    return response.data
  },

  // Get resource tags
  getTags: async () => {
    const response = await api.get('/resources/tags')
    return response.data
  },

  // Get resources by subject
  getBySubject: async (subjectId) => {
    const response = await api.get(`/resources/subject/${subjectId}`)
    return response.data
  },

  // Get resources by type
  getByType: async (type) => {
    const response = await api.get(`/resources?type=${type}`)
    return response.data
  },

  // Search resources
  search: async (query) => {
    const response = await api.get(`/resources/search?q=${query}`)
    return response.data
  }
}

export default resourcesAPI
