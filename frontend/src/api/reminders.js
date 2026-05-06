import api from './axios'

const remindersAPI = {
  // Get all reminders
  getAll: async () => {
    const response = await api.get('/reminders')
    return response.data
  },

  // Get reminder by ID
  getById: async (id) => {
    const response = await api.get(`/reminders/${id}`)
    return response.data
  },

  // Create new reminder
  create: async (reminderData) => {
    const response = await api.post('/reminders', reminderData)
    return response.data
  },

  // Update reminder
  update: async (id, reminderData) => {
    const response = await api.put(`/reminders/${id}`, reminderData)
    return response.data
  },

  // Delete reminder
  delete: async (id) => {
    const response = await api.delete(`/reminders/${id}`)
    return response.data
  },

  // Get upcoming reminders
  getUpcoming: async () => {
    const response = await api.get('/reminders/upcoming')
    return response.data
  },

  // Get reminders by type
  getByType: async (type) => {
    const response = await api.get(`/reminders?type=${type}`)
    return response.data
  },

  // Mark reminder as completed
  markCompleted: async (id) => {
    const response = await api.patch(`/reminders/${id}/complete`)
    return response.data
  },

  // Snooze reminder
  snooze: async (id, minutes) => {
    const response = await api.patch(`/reminders/${id}/snooze`, { minutes })
    return response.data
  }
}

export default remindersAPI
