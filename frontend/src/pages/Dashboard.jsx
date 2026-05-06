import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Clock,
  Target,
  Brain,
  Heart,
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Activity,
  Award,
  Flame
} from 'lucide-react'
import { dashboardAPI } from '../api'
import LoadingSpinner from '../components/LoadingSpinner'
import DashboardCard from '../components/DashboardCard'
import BurnoutAlert from '../components/BurnoutAlert'
import StudyHoursChart from '../components/charts/StudyHoursChart'
import SubjectProgressChart from '../components/charts/SubjectProgressChart'
import MoodTrendChart from '../components/charts/MoodTrendChart'

const Dashboard = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const response = await dashboardAPI.getAnalytics()
      console.log('Dashboard API response:', response)
      
      // Handle different response formats
      let dashboardData = null
      if (response && typeof response === 'object') {
        if (response.status === 'success' && response.data) {
          dashboardData = response.data
        } else if (response.data) {
          dashboardData = response.data
        } else {
          dashboardData = response
        }
      }
      
      console.log('Dashboard data extracted:', dashboardData)
      setData(dashboardData)
    } catch (err) {
      setError('Failed to load dashboard data')
      console.error('Dashboard error:', err)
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

  if (error || !data) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-12 w-12 text-accent-500 mx-auto mb-4" />
        <p className="text-gray-600">{error || 'No dashboard data available'}</p>
        <button
          onClick={fetchDashboardData}
          className="btn btn-primary mt-4"
        >
          Try Again
        </button>
      </div>
    )
  }

  const {
    todayStudyHours,
    weeklyStudyHours,
    pendingTasks,
    completedTasksToday,
    currentBurnout,
    latestMoodLog,
    latestWellnessLog,
    upcomingExams,
    studyStreak,
    habitStreak,
    focusStreak,
    totalXP,
    focusSessionsToday,
    subjectProgress,
    weeklyProductivity,
    moodTrend
  } = data

  const getBurnoutColor = (level) => {
    switch (level) {
      case 'HIGH': return 'text-accent-600 bg-accent-50'
      case 'MODERATE': return 'text-warning-600 bg-warning-50'
      default: return 'text-success-600 bg-success-50'
    }
  }

  const getMoodEmoji = (mood) => {
    switch (mood) {
      case 'HAPPY': return 'happy'
      case 'NEUTRAL': return 'neutral'
      case 'SAD': return 'sad'
      case 'STRESSED': return 'stressed'
      case 'TIRED': return 'tired'
      default: return 'neutral'
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's your study overview.</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-right">
            <p className="text-sm text-gray-500">Current Streak</p>
            <div className="flex items-center">
              <Flame className="h-5 w-5 text-warning-500 mr-1" />
              <span className="text-2xl font-bold text-gray-900">{studyStreak}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Burnout Alert */}
      {currentBurnout && currentBurnout.level !== 'LOW' && (
        <BurnoutAlert burnout={currentBurnout} />
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Today's Study Hours"
          value={`${todayStudyHours.toFixed(1)}h`}
          icon={Clock}
          color="primary"
          trend={todayStudyHours >= 4 ? 'up' : 'down'}
          subtitle="Goal: 4 hours"
        />
        
        <DashboardCard
          title="Pending Tasks"
          value={pendingTasks}
          icon={Target}
          color="warning"
          subtitle={`${completedTasksToday} completed today`}
        />
        
        <DashboardCard
          title="Focus Sessions"
          value={focusSessionsToday}
          icon={Brain}
          color="success"
          subtitle={`${weeklyStudyHours.toFixed(1)}h this week`}
        />
        
        <DashboardCard
          title="Total XP"
          value={totalXP}
          icon={Award}
          color="accent"
          subtitle="Level up soon!"
        />
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today's Mood</p>
              <div className="flex items-center mt-1">
                <span className="text-2xl mr-2">
                  {latestMoodLog ? (getMoodEmoji(latestMoodLog.mood) === 'happy' ? 'happy' : 
                   getMoodEmoji(latestMoodLog.mood) === 'neutral' ? 'neutral' : 'sad') : 'neutral'}
                </span>
                <span className="text-lg font-semibold text-gray-900">
                  {latestMoodLog ? latestMoodLog.mood : 'Not logged'}
                </span>
              </div>
            </div>
            <Heart className="h-8 w-8 text-secondary-500" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Last Night's Sleep</p>
              <p className="text-lg font-semibold text-gray-900">
                {latestWellnessLog ? `${latestWellnessLog.sleepHours}h` : 'Not logged'}
              </p>
            </div>
            <Brain className="h-8 w-8 text-primary-500" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming Exams</p>
              <p className="text-lg font-semibold text-gray-900">{upcomingExams}</p>
            </div>
            <Calendar className="h-8 w-8 text-warning-500" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Study Hours</h3>
          <StudyHoursChart data={weeklyProductivity} />
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Subject Progress</h3>
          <SubjectProgressChart data={subjectProgress} />
        </div>
      </div>

      {/* Mood Trend and Subject Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Mood & Energy Trend</h3>
          <MoodTrendChart data={moodTrend} />
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {focusSessionsToday > 0 && (
              <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg">
                <div className="flex items-center">
                  <Brain className="h-5 w-5 text-primary-600 mr-3" />
                  <span className="text-sm font-medium text-gray-900">
                    {focusSessionsToday} focus sessions today
                  </span>
                </div>
                <CheckCircle className="h-5 w-5 text-success-500" />
              </div>
            )}
            
            {completedTasksToday > 0 && (
              <div className="flex items-center justify-between p-3 bg-success-50 rounded-lg">
                <div className="flex items-center">
                  <Target className="h-5 w-5 text-success-600 mr-3" />
                  <span className="text-sm font-medium text-gray-900">
                    {completedTasksToday} tasks completed today
                  </span>
                </div>
                <CheckCircle className="h-5 w-5 text-success-500" />
              </div>
            )}
            
            {todayStudyHours > 0 && (
              <div className="flex items-center justify-between p-3 bg-warning-50 rounded-lg">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-warning-600 mr-3" />
                  <span className="text-sm font-medium text-gray-900">
                    {todayStudyHours.toFixed(1)} hours studied today
                  </span>
                </div>
                <TrendingUp className="h-5 w-5 text-success-500" />
              </div>
            )}
            
            {studyStreak > 0 && (
              <div className="flex items-center justify-between p-3 bg-accent-50 rounded-lg">
                <div className="flex items-center">
                  <Flame className="h-5 w-5 text-accent-600 mr-3" />
                  <span className="text-sm font-medium text-gray-900">
                    {studyStreak} day study streak
                  </span>
                </div>
                <Award className="h-5 w-5 text-accent-500" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/dashboard/focus-timer')}
            className="btn btn-primary flex items-center justify-center"
          >
            <Brain className="h-4 w-4 mr-2" />
            Start Focus
          </button>
          <button
            onClick={() => navigate('/dashboard/tasks')}
            className="btn btn-secondary flex items-center justify-center"
          >
            <Target className="h-4 w-4 mr-2" />
            View Tasks
          </button>
          <button
            onClick={() => navigate('/dashboard/mood-tracker')}
            className="btn btn-success flex items-center justify-center"
          >
            <Heart className="h-4 w-4 mr-2" />
            Log Mood
          </button>
          <button
            onClick={() => navigate('/dashboard/analytics')}
            className="btn btn-outline flex items-center justify-center"
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
