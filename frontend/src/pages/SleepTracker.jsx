import { useState, useEffect } from 'react'
import { Brain, Plus, Calendar, Moon, TrendingUp, Droplets, Edit, Trash2 } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { wellnessLogsAPI } from '../api'
import toast from 'react-hot-toast'

const SleepTracker = () => {
  const [wellnessLogs, setWellnessLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [todayLog, setTodayLog] = useState(null)

  useEffect(() => {
    fetchWellnessLogs()
  }, [])

  const fetchWellnessLogs = async () => {
    try {
      setLoading(true)
      const data = await wellnessLogsAPI.getAll()
      
      // Handle different response formats
      let logsArray = []
      if (Array.isArray(data)) {
        logsArray = data
      } else if (data && typeof data === 'object') {
        if (data.status === 'success' && data.data) {
          // Handle nested structure: {status: 'success', data: {wellnessLogs: [...]}}
          if (data.data.wellnessLogs && Array.isArray(data.data.wellnessLogs)) {
            logsArray = data.data.wellnessLogs
          } else if (Array.isArray(data.data)) {
            logsArray = data.data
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
      
      console.log('Wellness logs fetched:', logsArray)
      setWellnessLogs(logsArray)
      setTodayLog(logsArray.find(log => new Date(log.date).toDateString() === new Date().toDateString()))
    } catch (error) {
      console.error('Error fetching wellness logs:', error)
      toast.error('Failed to load wellness logs')
      setWellnessLogs([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const avgSleep = wellnessLogs.length > 0 ? wellnessLogs.reduce((acc, log) => acc + log.sleepHours, 0) / wellnessLogs.length : 0
  const avgWater = wellnessLogs.length > 0 ? wellnessLogs.reduce((acc, log) => acc + log.waterIntake, 0) / wellnessLogs.length : 0
  const avgBreaks = wellnessLogs.length > 0 ? wellnessLogs.reduce((acc, log) => acc + log.breaksTaken, 0) / wellnessLogs.length : 0
  const exerciseStreak = wellnessLogs.filter(log => log.exerciseDone).length

  const handleAddWellnessLog = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    try {
      const wellnessData = {
        sleepHours: parseFloat(formData.get('sleepHours')),
        waterIntake: parseInt(formData.get('waterIntake')),
        breaksTaken: parseInt(formData.get('breaksTaken')),
        exerciseDone: formData.get('exerciseDone') === 'true',
        meditationDone: formData.get('meditationDone') === 'true',
        notes: formData.get('notes')
      }
      
      console.log('Creating wellness log with data:', wellnessData)
      const result = await wellnessLogsAPI.create(wellnessData)
      console.log('Wellness log creation result:', result)
      toast.success('Wellness log added successfully!')
      setShowAddForm(false)
      fetchWellnessLogs() // Refresh the list
    } catch (error) {
      console.error('Error adding wellness log:', error)
      toast.error('Failed to add wellness log')
    }
  }

  const handleDeleteWellnessLog = async (id) => {
    if (!window.confirm('Are you sure you want to delete this wellness log?')) {
      return
    }
    
    try {
      await wellnessLogsAPI.delete(id)
      toast.success('Wellness log deleted successfully!')
      fetchWellnessLogs() // Refresh the list
    } catch (error) {
      console.error('Error deleting wellness log:', error)
      toast.error('Failed to delete wellness log')
    }
  }

  const getSleepColor = (hours) => {
    if (hours >= 7 && hours <= 9) return 'text-success-600'
    if (hours >= 6 && hours < 7) return 'text-warning-600'
    return 'text-accent-600'
  }

  const getWaterColor = (glasses) => {
    if (glasses >= 8) return 'text-success-600'
    if (glasses >= 6) return 'text-warning-600'
    return 'text-accent-600'
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sleep & Wellness Tracker</h1>
          <p className="text-gray-600 mt-1">Monitor your sleep patterns and daily wellness habits</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Log Wellness
        </button>
      </div>

      {/* Today's Wellness */}
      <div className="card mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Today's Wellness</h2>
        {todayLog ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-center space-x-4">
              <div className="bg-primary-100 rounded-lg p-3">
                <Moon className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Sleep</p>
                <p className={`text-lg font-semibold ${getSleepColor(todayLog.sleepHours)}`}>
                  {todayLog.sleepHours} hours
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="bg-secondary-100 rounded-lg p-3">
                <Droplets className="h-6 w-6 text-secondary-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Water</p>
                <p className={`text-lg font-semibold ${getWaterColor(todayLog.waterIntake)}`}>
                  {todayLog.waterIntake} glasses
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="bg-warning-100 rounded-lg p-3">
                <Brain className="h-6 w-6 text-warning-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Breaks</p>
                <p className="text-lg font-semibold text-gray-900">
                  {todayLog.breaksTaken} breaks
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="bg-success-100 rounded-lg p-3">
                <TrendingUp className="h-6 w-6 text-success-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Exercise</p>
                <p className={`text-lg font-semibold ${todayLog.exerciseDone ? 'text-success-600' : 'text-gray-500'}`}>
                  {todayLog.exerciseDone ? 'Done' : 'Not done'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="bg-accent-100 rounded-lg p-3">
                <Brain className="h-6 w-6 text-accent-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Meditation</p>
                <p className={`text-lg font-semibold ${todayLog.meditationDone ? 'text-success-600' : 'text-gray-500'}`}>
                  {todayLog.meditationDone ? 'Done' : 'Not done'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <Moon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No wellness data logged for today</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn btn-primary"
            >
              Log Today's Wellness
            </button>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Sleep</p>
              <p className={`text-2xl font-bold ${getSleepColor(avgSleep)}`}>
                {avgSleep.toFixed(1)}h
              </p>
            </div>
            <Moon className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Water</p>
              <p className={`text-2xl font-bold ${getWaterColor(avgWater)}`}>
                {avgWater.toFixed(1)}g
              </p>
            </div>
            <Droplets className="h-8 w-8 text-secondary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Exercise Streak</p>
              <p className="text-2xl font-bold text-success-600">{exerciseStreak}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-success-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Breaks</p>
              <p className="text-2xl font-bold text-warning-600">
                {avgBreaks.toFixed(1)}
              </p>
            </div>
            <Brain className="h-8 w-8 text-warning-500" />
          </div>
        </div>
      </div>

      {/* Wellness History */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Wellness History</h2>
        
        {wellnessLogs.map((log) => (
          <div key={log.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-primary-100 rounded-lg p-2">
                  <Moon className="h-5 w-5 text-primary-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {new Date(log.date).toLocaleDateString()}
                  </p>
                  <div className="flex items-center space-x-6 text-sm text-gray-600 mt-1">
                    <div className="flex items-center">
                      <Moon className="h-4 w-4 mr-1" />
                      Sleep: <span className={`ml-1 font-medium ${getSleepColor(log.sleepHours)}`}>
                        {log.sleepHours}h
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Droplets className="h-4 w-4 mr-1" />
                      Water: <span className={`ml-1 font-medium ${getWaterColor(log.waterIntake)}`}>
                        {log.waterIntake}g
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Brain className="h-4 w-4 mr-1" />
                      Breaks: <span className="ml-1 font-medium text-gray-900">
                        {log.breaksTaken}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className={`text-sm ${log.exerciseDone ? 'text-success-600' : 'text-gray-400'}`}>
                    Exercise: {log.exerciseDone ? 'Done' : 'Not done'}
                  </span>
                  <span className={`text-sm ${log.meditationDone ? 'text-success-600' : 'text-gray-400'}`}>
                    Meditation: {log.meditationDone ? 'Done' : 'Not done'}
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button className="text-gray-400 hover:text-gray-600">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteWellnessLog(log.id)}
                    className="text-gray-400 hover:text-accent-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {wellnessLogs.length === 0 && (
        <div className="text-center py-12">
          <Moon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No wellness logs found</p>
        </div>
      )}

      {/* Add Wellness Form */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Log Wellness Data</h2>
            <form onSubmit={handleAddWellnessLog} className="space-y-4">
              <div>
                <label className="label">Sleep Hours</label>
                <input name="sleepHours" type="number" step="0.5" className="input" placeholder="e.g., 7.5" required />
              </div>
              
              <div>
                <label className="label">Water Intake (glasses)</label>
                <input name="waterIntake" type="number" className="input" placeholder="e.g., 8" required />
              </div>
              
              <div>
                <label className="label">Breaks Taken</label>
                <input name="breaksTaken" type="number" className="input" placeholder="e.g., 3" required />
              </div>
              
              <div className="space-y-3">
                <label className="flex items-center">
                  <input name="exerciseDone" type="checkbox" value="true" className="mr-2" />
                  <span className="text-sm font-medium text-gray-700">Exercise completed</span>
                </label>
                
                <label className="flex items-center">
                  <input name="meditationDone" type="checkbox" value="true" className="mr-2" />
                  <span className="text-sm font-medium text-gray-700">Meditation completed</span>
                </label>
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
                  Save Wellness Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default SleepTracker
