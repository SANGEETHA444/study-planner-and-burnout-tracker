import api from './axios'

const achievementsAPI = {
  // Get all achievements
  getAll: async () => {
    const response = await api.get('/achievements')
    return response.data
  },

  // Get achievement by ID
  getById: async (id) => {
    const response = await api.get(`/achievements/${id}`)
    return response.data
  },

  // Get user achievements
  getUserAchievements: async () => {
    const response = await api.get('/achievements/user')
    return response.data
  },

  // Award achievement to user
  awardAchievement: async (achievementId) => {
    const response = await api.post('/achievements/award', { achievementId })
    return response.data
  },

  // Check for new achievements
  checkNewAchievements: async () => {
    const response = await api.post('/achievements/check')
    return response.data
  },

  // Get achievement progress
  getProgress: async (achievementId) => {
    const response = await api.get(`/achievements/${achievementId}/progress`)
    return response.data
  },

  // Get user XP and level
  getUserXP: async () => {
    const response = await api.get('/achievements/user/xp')
    return response.data
  },

  // Get leaderboard
  getLeaderboard: async () => {
    const response = await api.get('/achievements/leaderboard')
    return response.data
  }
}

export default achievementsAPI
