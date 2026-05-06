import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, Calendar, Download, Filter } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import StudyHoursChart from '../components/charts/StudyHoursChart'
import SubjectProgressChart from '../components/charts/SubjectProgressChart'
import MoodTrendChart from '../components/charts/MoodTrendChart'
import { dashboardAPI } from '../api'
import toast from 'react-hot-toast'

const Analytics = () => {
  const [period, setPeriod] = useState('30')
  const [analyticsData, setAnalyticsData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalyticsData()
  }, [period])

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true)
      
      // Fetch all analytics data in parallel
      const [studyHoursData, subjectProgressData, taskCompletionData, moodTrendData] = await Promise.all([
        dashboardAPI.getStudyHoursChart(period),
        dashboardAPI.getSubjectProgressChart(),
        dashboardAPI.getTaskCompletionChart(period),
        dashboardAPI.getBurnoutTrendChart(period)
      ])

      // Handle different response formats for each API call
      const processChartData = (data) => {
        if (Array.isArray(data)) {
          return data
        } else if (data && typeof data === 'object') {
          if (data.status === 'success' && data.data) {
            return Array.isArray(data.data) ? data.data : data.data.chartData || []
          } else if (data.data) {
            return Array.isArray(data.data) ? data.data : data.data.chartData || []
          }
        }
        return []
      }

      setAnalyticsData({
        studyHours: {
          chartData: processChartData(studyHoursData)
        },
        subjectProgress: Array.isArray(subjectProgressData) ? subjectProgressData : 
                      (subjectProgressData?.data?.subjectProgress || subjectProgressData?.data || []),
        moodTrend: processChartData(moodTrendData),
        taskCompletion: processChartData(taskCompletionData)
      })
    } catch (error) {
      console.error('Error fetching analytics data:', error)
      toast.error('Failed to load analytics data')
      setAnalyticsData(null)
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

  if (!analyticsData) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <p>Unable to load analytics data. Please try again later.</p>
      </div>
    )
  }

  const totalStudyHours = analyticsData?.studyHours?.chartData?.reduce((acc, day) => acc + (day.hours || 0), 0) || 0
  const avgDailyHours = analyticsData?.studyHours?.chartData?.length ? totalStudyHours / analyticsData.studyHours.chartData.length : 0
  const avgProgress = analyticsData?.subjectProgress && Array.isArray(analyticsData.subjectProgress) 
    ? analyticsData.subjectProgress.reduce((acc, subject) => acc + (subject.progressPercentage || 0), 0) / analyticsData.subjectProgress.length 
    : 0

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">Deep insights into your study patterns and performance</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="input"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
          <button className="btn btn-secondary flex items-center">
            <Download className="h-5 w-5 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Study Hours</p>
              <p className="text-2xl font-bold text-gray-900">{totalStudyHours.toFixed(1)}h</p>
            </div>
            <BarChart3 className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Daily Average</p>
              <p className="text-2xl font-bold text-gray-900">{avgDailyHours.toFixed(1)}h</p>
            </div>
            <TrendingUp className="h-8 w-8 text-success-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Progress</p>
              <p className="text-2xl font-bold text-gray-900">{avgProgress.toFixed(0)}%</p>
            </div>
            <Calendar className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Days</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData?.studyHours?.chartData?.length || 0}</p>
            </div>
            <Filter className="h-8 w-8 text-secondary-500" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Study Hours Trend</h3>
          <StudyHoursChart data={analyticsData?.studyHours?.chartData || []} />
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Subject Progress</h3>
          <SubjectProgressChart data={analyticsData?.subjectProgress || []} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Mood & Energy Trends</h3>
          <MoodTrendChart data={analyticsData?.moodTrend || []} />
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Completion Rate</h3>
          <div className="h-64">
            <div className="space-y-2">
              {(analyticsData?.taskCompletion || []).slice(0, 10).reverse().map((day, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{day.date}</span>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-success-500 h-2 rounded-full"
                          style={{ width: `${(day.completed / (day.completed + day.pending)) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500">
                        {day.completed}/{day.completed + day.pending}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Study Patterns</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Most Productive Day</span>
              <span className="text-sm font-medium text-gray-900">Wednesday</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Peak Study Time</span>
              <span className="text-sm font-medium text-gray-900">2:00 PM - 4:00 PM</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Avg Session Length</span>
              <span className="text-sm font-medium text-gray-900">1.8 hours</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Best Subject</span>
              <span className="text-sm font-medium text-gray-900">Data Structures</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Wellness Insights</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Avg Sleep</span>
              <span className="text-sm font-medium text-success-600">7.2 hours</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Avg Stress</span>
              <span className="text-sm font-medium text-warning-600">5.4/10</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Avg Motivation</span>
              <span className="text-sm font-medium text-primary-600">7.1/10</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Burnout Risk</span>
              <span className="text-sm font-medium text-warning-600">Moderate</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Study Streak</span>
              <span className="text-sm font-medium text-gray-900">12 days</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Tasks Completed</span>
              <span className="text-sm font-medium text-gray-900">28</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Goals Achieved</span>
              <span className="text-sm font-medium text-gray-900">5</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total XP</span>
              <span className="text-sm font-medium text-primary-600">450</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics
