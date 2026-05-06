import api from './axios'

const userAPI = {
  // Get current user profile
  getProfile: async () => {
    const response = await api.get('/user/profile')
    return response.data
  },

  // Update user profile
  updateProfile: async (userData) => {
    const response = await api.put('/user/profile', userData)
    return response.data
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await api.put('/user/password', passwordData)
    return response.data
  },

  // Delete user account
  deleteAccount: async () => {
    const response = await api.delete('/user/account')
    return response.data
  },

  // Get user statistics
  getStats: async () => {
    const response = await api.get('/user/stats')
    return response.data
  }
}

export default userAPI
