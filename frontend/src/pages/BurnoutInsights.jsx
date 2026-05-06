import { useState, useEffect } from 'react'
import { Brain, AlertTriangle, Shield, Heart, TrendingUp, Activity } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import BurnoutAlert from '../components/BurnoutAlert'
import { burnoutAPI } from '../api'
import toast from 'react-hot-toast'

const BurnoutInsights = () => {
  const [burnoutData, setBurnoutData] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBurnoutData()
  }, [])

  const fetchBurnoutData = async () => {
    try {
      setLoading(true)
      
      // Temporarily use mock data since API endpoint doesn't exist
      // const data = await burnoutAPI.getRecords()
      const mockData = [
        {
          id: '1',
          score: 65,
          level: 'MODERATE',
          reasons: [
            'High stress levels detected',
            'Insufficient sleep hours',
            'Too many pending tasks'
          ],
          suggestions: [
            'Take regular breaks during study sessions',
            'Practice mindfulness meditation for 10 minutes daily',
            'Ensure 7-8 hours of sleep each night',
            'Delegate non-essential tasks when possible'
          ],
          date: new Date()
        },
        {
          id: '2',
          score: 45,
          level: 'LOW',
          reasons: [
            'Good work-life balance',
            'Adequate rest periods'
          ],
          suggestions: [
            'Maintain current study schedule',
            'Continue regular exercise routine',
            'Stay hydrated and eat balanced meals'
          ],
          date: new Date(Date.now() - 7 * 86400000)
        }
      ]
      
      const data = { status: 'success', data: { burnoutData: mockData } }
      
      // Handle different response formats
      let dataArray = []
      if (Array.isArray(data)) {
        dataArray = data
      } else if (data && typeof data === 'object') {
        if (data.status === 'success' && data.data) {
          // Handle nested structure: {status: 'success', data: {burnoutData: [...]}}
          if (data.data.burnoutData && Array.isArray(data.data.burnoutData)) {
            dataArray = data.data.burnoutData
          } else if (Array.isArray(data.data)) {
            dataArray = data.data
          }
        } else if (data.data) {
          dataArray = Array.isArray(data.data) ? data.data : []
        } else {
          // Check if any property contains an array
          const values = Object.values(data)
          const arrayValue = values.find(val => Array.isArray(val))
          if (arrayValue) {
            dataArray = arrayValue
          }
        }
      }
      
      console.log('Burnout data fetched:', dataArray)
      
      // Set current burnout data (latest entry)
      if (dataArray.length > 0) {
        const latestData = dataArray[dataArray.length - 1]
        setBurnoutData(latestData)
      }
      
      setHistory(dataArray)
    } catch (error) {
      console.error('Error fetching burnout data:', error)
      toast.error('Failed to load burnout data')
      setHistory([])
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

  const getLevelColor = (level) => {
    switch (level) {
      case 'HIGH': return 'text-accent-600 bg-accent-50'
      case 'MODERATE': return 'text-warning-600 bg-warning-50'
      default: return 'text-success-600 bg-success-50'
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-accent-600'
    if (score >= 60) return 'text-warning-600'
    return 'text-success-600'
  }

  const getTrendIcon = (current, previous) => {
    if (current > previous) return <TrendingUp className="h-4 w-4 text-accent-500" />
    if (current < previous) return <TrendingUp className="h-4 w-4 text-success-500 rotate-180" />
    return <Activity className="h-4 w-4 text-gray-500" />
  }

  const latestScore = history[history.length - 1]?.score || 0
  const previousScore = history[history.length - 2]?.score || latestScore

  return (
    <div className="p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Burnout Insights</h1>
        <p className="text-gray-600">Monitor your burnout risk and take preventive measures</p>
      </div>

      {/* Current Burnout Status */}
      {burnoutData && (
        <BurnoutAlert burnout={burnoutData} />
      )}

      {/* Burnout Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Score</p>
              <p className={`text-3xl font-bold ${getScoreColor(burnoutData?.score || 0)}`}>
                {burnoutData?.score || 0}/100
              </p>
            </div>
            <Brain className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Risk Level</p>
              <p className={`text-lg font-semibold ${getLevelColor(burnoutData?.level || 'LOW')}`}>
                {burnoutData?.level || 'LOW'}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">7-Day Trend</p>
              <div className="flex items-center">
                {getTrendIcon(latestScore, previousScore)}
                <span className="ml-2 text-lg font-semibold text-gray-900">
                  {latestScore > previousScore ? '+' : ''}{latestScore - previousScore}
                </span>
              </div>
            </div>
            <TrendingUp className="h-8 w-8 text-secondary-500" />
          </div>
        </div>
      </div>

      {/* Burnout History */}
      <div className="card mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">7-Day Burnout History</h2>
        <div className="space-y-3">
          {history.map((record, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-lg ${getLevelColor(record.level)}`}>
                  <Brain className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{record.date.toLocaleDateString()}</p>
                  <p className="text-sm text-gray-600">{record.level} Risk</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className={`text-lg font-semibold ${getScoreColor(record.score)}`}>
                    {record.score}
                  </p>
                  <p className="text-xs text-gray-500">score</p>
                </div>
                {index < history.length - 1 && getTrendIcon(record.score, history[index + 1].score)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contributing Factors */}
      {burnoutData?.reasons && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              <AlertTriangle className="inline h-5 w-5 mr-2 text-warning-500" />
              Contributing Factors
            </h2>
            <div className="space-y-3">
              {burnoutData?.reasons?.map((reason, index) => (
                <div key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-warning-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p className="text-gray-700">{reason}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recovery Suggestions */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              <Shield className="inline h-5 w-5 mr-2 text-success-500" />
              Recovery Suggestions
            </h2>
            <div className="space-y-3">
              {burnoutData?.suggestions?.map((suggestion, index) => (
                <div key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-success-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p className="text-gray-700">{suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Wellness Tips */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          <Heart className="inline h-5 w-5 mr-2 text-primary-500" />
          Wellness Tips
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-primary-100 rounded-lg p-4 mb-3">
              <Brain className="h-8 w-8 text-primary-600 mx-auto" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Mental Health</h3>
            <p className="text-sm text-gray-600">
              Practice mindfulness and meditation for 10 minutes daily
            </p>
          </div>
          
          <div className="text-center">
            <div className="bg-success-100 rounded-lg p-4 mb-3">
              <Heart className="h-8 w-8 text-success-600 mx-auto" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Physical Health</h3>
            <p className="text-sm text-gray-600">
              Ensure 7-8 hours of quality sleep and regular exercise
            </p>
          </div>
          
          <div className="text-center">
            <div className="bg-warning-100 rounded-lg p-4 mb-3">
              <Shield className="h-8 w-8 text-warning-600 mx-auto" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Study Balance</h3>
            <p className="text-sm text-gray-600">
              Take regular breaks and maintain a consistent study schedule
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card mt-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="btn btn-primary flex items-center justify-center">
            <Brain className="h-5 w-5 mr-2" />
            Log Mood
          </button>
          <button className="btn btn-success flex items-center justify-center">
            <Heart className="h-5 w-5 mr-2" />
            Log Sleep
          </button>
          <button className="btn btn-secondary flex items-center justify-center">
            <Activity className="h-5 w-5 mr-2" />
            View Analytics
          </button>
        </div>
      </div>
    </div>
  )
}

export default BurnoutInsights
