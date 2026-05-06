import { useState, useEffect } from 'react'
import { Heart, Plus, Calendar, Brain, TrendingUp, Smile, Meh, Frown, AlertTriangle, Edit, Trash2 } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { moodLogsAPI } from '../api'
import toast from 'react-hot-toast'

const MoodTracker = () => {
  const [moodLogs, setMoodLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [todayMood, setTodayMood] = useState(null)

  useEffect(() => {
    fetchMoodLogs()
  }, [])

  const fetchMoodLogs = async () => {
    console.log('fetchMoodLogs called!')
    try {
      setLoading(true)
      console.log('Checking authentication token:', localStorage.getItem('token'))
      const data = await moodLogsAPI.getAll()
      
      // Handle different response formats
      let logsArray = []
      if (Array.isArray(data)) {
        logsArray = data
      } else if (data && typeof data === 'object') {
        if (data.status === 'success' && data.data) {
          // Handle nested structure: {status: 'success', data: {moodLogs: [...]}}
          if (data.data.moodLogs && Array.isArray(data.data.moodLogs)) {
            logsArray = data.data.moodLogs
          } else if (Array.isArray(data.data)) {
            logsArray = data.data
          } else if (data.data && typeof data.data === 'object') {
            if (data.data.moodLogs && Array.isArray(data.data.moodLogs)) {
              logsArray = data.data.moodLogs
            }
          }
        } else if (data.data) {
          logsArray = Array.isArray(data.data) ? data.data : []
        } else {
          // Check if any property contains an array
          const values = Object.values(data)
          const arrayValue = values.find(val => Array.isArray(val))
          if (arrayValue) {
            logsArray = arrayValue
          }
        }
      }
      
      console.log('Raw API response:', data)
      console.log('Extracted logs array:', logsArray)
      
      setMoodLogs(logsArray)
      console.log('Mood logs fetched:', logsArray)
      console.log('Mood logs length:', logsArray.length)
      setTodayMood(logsArray.find(log => new Date(log.date).toDateString() === new Date().toDateString()))
    } catch (error) {
      console.error('Error fetching mood logs:', error)
      toast.error('Failed to load mood logs')
      setMoodLogs([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddMoodLog = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    try {
      const moodData = {
        mood: formData.get('mood'),
        stressLevel: parseInt(formData.get('stressLevel')),
        motivationLevel: parseInt(formData.get('motivationLevel')),
        energyLevel: parseInt(formData.get('energyLevel')),
        notes: formData.get('notes')
      }
      
      console.log('Creating mood log with data:', moodData)
      const result = await moodLogsAPI.create(moodData)
      console.log('Mood log creation result:', result)
      console.log('About to refresh mood logs...')
      toast.success('Mood log added successfully!')
      setShowAddForm(false)
      fetchMoodLogs() // Refresh the list
      console.log('Fetch mood logs called')
    } catch (error) {
      console.error('Error adding mood log:', error)
      toast.error('Failed to add mood log')
    }
  }

  const handleDeleteMoodLog = async (id) => {
    if (!window.confirm('Are you sure you want to delete this mood log?')) {
      return
    }
    
    try {
      await moodLogsAPI.delete(id)
      toast.success('Mood log deleted successfully!')
      fetchMoodLogs() // Refresh the list
    } catch (error) {
      console.error('Error deleting mood log:', error)
      toast.error('Failed to delete mood log')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const getMoodIcon = (mood) => {
    switch (mood) {
      case 'HAPPY': return <Smile className="h-6 w-6" />
      case 'NEUTRAL': return <Meh className="h-6 w-6" />
      case 'SAD': return <Frown className="h-6 w-6" />
      case 'STRESSED': return <AlertTriangle className="h-6 w-6" />
      case 'TIRED': return <Brain className="h-6 w-6" />
      default: return <Meh className="h-6 w-6" />
    }
  }

  const getMoodColor = (mood) => {
    switch (mood) {
      case 'HAPPY': return 'text-success-600 bg-success-50'
      case 'NEUTRAL': return 'text-gray-600 bg-gray-50'
      case 'SAD': return 'text-accent-600 bg-accent-50'
      case 'STRESSED': return 'text-warning-600 bg-warning-50'
      case 'TIRED': return 'text-secondary-600 bg-secondary-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getStressColor = (level) => {
    if (level <= 3) return 'text-success-600'
    if (level <= 6) return 'text-warning-600'
    return 'text-accent-600'
  }

  const avgStress = moodLogs.length > 0 ? moodLogs.reduce((acc, log) => acc + log.stressLevel, 0) / moodLogs.length : 0
  const avgMotivation = moodLogs.length > 0 ? moodLogs.reduce((acc, log) => acc + log.motivationLevel, 0) / moodLogs.length : 0
  const avgEnergy = moodLogs.length > 0 ? moodLogs.reduce((acc, log) => acc + log.energyLevel, 0) / moodLogs.length : 0

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mood Tracker</h1>
          <p className="text-gray-600 mt-1">Monitor your emotional wellbeing and stress levels</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Log Mood
        </button>
      </div>

      {/* Today's Mood */}
      <div className="card mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Today's Mood</h2>
        {todayMood ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-lg ${getMoodColor(todayMood.mood)}`}>
                {getMoodIcon(todayMood.mood)}
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-900 capitalize">{todayMood.mood}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                  <div className="flex items-center">
                    <Brain className="h-4 w-4 mr-1" />
                    Stress: <span className={`ml-1 font-medium ${getStressColor(todayMood.stressLevel)}`}>
                      {todayMood.stressLevel}/10
                    </span>
                  </div>
                  <div className="flex items-center">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    Motivation: <span className="ml-1 font-medium text-primary-600">
                      {todayMood.motivationLevel}/10
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Heart className="h-4 w-4 mr-1" />
                    Energy: <span className="ml-1 font-medium text-success-600">
                      {todayMood.energyLevel}/10
                    </span>
                  </div>
                </div>
                {todayMood.notes && (
                  <p className="text-sm text-gray-600 mt-2">{todayMood.notes}</p>
                )}
              </div>
            </div>
            <button className="btn btn-secondary btn-sm">Update</button>
          </div>
        ) : (
          <div className="text-center py-8">
            <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No mood logged for today</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn btn-primary"
            >
              Log Today's Mood
            </button>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Stress</p>
              <p className={`text-2xl font-bold ${getStressColor(avgStress)}`}>
                {avgStress.toFixed(1)}/10
              </p>
            </div>
            <Brain className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Motivation</p>
              <p className="text-2xl font-bold text-primary-600">
                {avgMotivation.toFixed(1)}/10
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Energy</p>
              <p className="text-2xl font-bold text-success-600">
                {avgEnergy.toFixed(1)}/10
              </p>
            </div>
            <Heart className="h-8 w-8 text-success-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Entries</p>
              <p className="text-2xl font-bold text-gray-900">{moodLogs.length}</p>
            </div>
            <Calendar className="h-8 w-8 text-secondary-500" />
          </div>
        </div>
      </div>

      {/* Mood History */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Mood History</h2>
        
        {Array.isArray(moodLogs) && moodLogs.length > 0 ? (
          moodLogs.map((log) => (
          <div key={log.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-lg ${getMoodColor(log.mood)}`}>
                  {getMoodIcon(log.mood)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 capitalize">{log.mood}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(log.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center">
                      <Brain className="h-4 w-4 mr-1" />
                      Stress: <span className={`ml-1 font-medium ${getStressColor(log.stressLevel)}`}>
                        {log.stressLevel}/10
                      </span>
                    </div>
                    <div className="flex items-center">
                      <TrendingUp className="h-4 w-4 mr-1" />
                      Motivation: <span className="ml-1 font-medium text-primary-600">
                        {log.motivationLevel}/10
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Heart className="h-4 w-4 mr-1" />
                      Energy: <span className="ml-1 font-medium text-success-600">
                        {log.energyLevel}/10
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button className="text-gray-400 hover:text-gray-600">
                  <Edit className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleDeleteMoodLog(log.id)}
                  className="text-gray-400 hover:text-accent-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            {log.notes && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">{log.notes}</p>
              </div>
            )}
          </div>
        ))
        ) : (
          <div className="text-center py-12">
            <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No mood logs found</p>
          </div>
        )}
      </div>

      {/* Add Mood Form */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Log Your Mood</h2>
            <form onSubmit={handleAddMoodLog} className="space-y-4">
              <div>
                <label className="label">How are you feeling today?</label>
                <select name="mood" className="input" required>
                  <option value="">Select mood</option>
                  <option value="HAPPY">Happy</option>
                  <option value="NEUTRAL">Neutral</option>
                  <option value="SAD">Sad</option>
                  <option value="STRESSED">Stressed</option>
                  <option value="TIRED">Tired</option>
                </select>
              </div>
              
              <div>
                <label className="label">Stress Level (1-10)</label>
                <input type="range" name="stressLevel" min="1" max="10" className="w-full" required />
              </div>
              
              <div>
                <label className="label">Motivation Level (1-10)</label>
                <input type="range" name="motivationLevel" min="1" max="10" className="w-full" required />
              </div>
              
              <div>
                <label className="label">Energy Level (1-10)</label>
                <input type="range" name="energyLevel" min="1" max="10" className="w-full" required />
              </div>
              
              <div>
                <label className="label">Notes (optional)</label>
                <textarea name="notes" className="input" rows="3" placeholder="How was your day?"></textarea>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Log Mood
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default MoodTracker
