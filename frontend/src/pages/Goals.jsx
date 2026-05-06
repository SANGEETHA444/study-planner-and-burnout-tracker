import { useState, useEffect } from 'react'
import { Target, Plus, Edit, Trash2, Calendar, TrendingUp, Award } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'

const Goals = () => {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Mock data for now
    setTimeout(() => {
      setGoals([
        {
          id: '1',
          title: 'Study 4 hours daily',
          targetValue: 4.0,
          achievedValue: 3.2,
          type: 'DAILY',
          deadline: new Date(Date.now() + 7 * 86400000),
          status: 'IN_PROGRESS'
        },
        {
          id: '2',
          title: 'Complete 5 assignments this week',
          targetValue: 5.0,
          achievedValue: 2.0,
          type: 'WEEKLY',
          deadline: new Date(Date.now() + 7 * 86400000),
          status: 'IN_PROGRESS'
        },
        {
          id: '3',
          title: 'Master Database Normalization',
          targetValue: 100.0,
          achievedValue: 100.0,
          type: 'MONTHLY',
          deadline: new Date(Date.now() + 30 * 86400000),
          status: 'COMPLETED'
        }
      ])
      setLoading(false)
    }, 1000)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'DAILY': return 'bg-primary-100 text-primary-800'
      case 'WEEKLY': return 'bg-warning-100 text-warning-800'
      case 'MONTHLY': return 'bg-success-100 text-success-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'text-success-600'
      case 'IN_PROGRESS': return 'text-warning-600'
      default: return 'text-gray-600'
    }
  }

  const getProgressPercentage = (achieved, target) => {
    return Math.min(Math.round((achieved / target) * 100), 100)
  }

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-success-500'
    if (percentage >= 75) return 'bg-primary-500'
    if (percentage >= 50) return 'bg-warning-500'
    return 'bg-accent-500'
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Goals</h1>
          <p className="text-gray-600 mt-1">Track your study goals and monitor progress</p>
        </div>
        <button className="btn btn-primary flex items-center">
          <Plus className="h-5 w-5 mr-2" />
          Add Goal
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Goals</p>
              <p className="text-2xl font-bold text-gray-900">{goals.length}</p>
            </div>
            <Target className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">
                {goals.filter(g => g.status === 'IN_PROGRESS').length}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">
                {goals.filter(g => g.status === 'COMPLETED').length}
              </p>
            </div>
            <Award className="h-8 w-8 text-success-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Progress</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(goals.reduce((acc, g) => acc + getProgressPercentage(g.achievedValue, g.targetValue), 0) / goals.length)}%
              </p>
            </div>
            <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-600 text-sm">%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Goals List */}
      <div className="space-y-6">
        {goals.map((goal) => {
          const progressPercentage = getProgressPercentage(goal.achievedValue, goal.targetValue)
          const progressColor = getProgressColor(progressPercentage)
          
          return (
            <div key={goal.id} className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${getTypeColor(goal.type)}`}>
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{goal.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {goal.deadline.toLocaleDateString()}
                      </div>
                      <span className="badge">{goal.type}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <span className={`text-sm font-medium ${getStatusColor(goal.status)}`}>
                    {goal.status}
                  </span>
                  <div className="flex space-x-2">
                    <button className="text-gray-400 hover:text-gray-600">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button className="text-gray-400 hover:text-accent-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Progress</span>
                  <span className="font-medium text-gray-900">
                    {goal.achievedValue} / {goal.targetValue} ({progressPercentage}%)
                  </span>
                </div>
                <div className="progress-bar">
                  <div 
                    className={`progress-bar-fill ${progressColor}`}
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>

              {/* Quick Actions */}
              {goal.status === 'IN_PROGRESS' && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-600">
                    {progressPercentage >= 100 ? (
                      <span className="text-success-600 font-medium">Goal completed! Great job! </span>
                    ) : (
                      <span>{goal.targetValue - goal.achievedValue} remaining</span>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button className="btn btn-sm btn-secondary">Update Progress</button>
                    {progressPercentage >= 100 && (
                      <button className="btn btn-sm btn-success">Mark Complete</button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {goals.length === 0 && (
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No goals found</p>
        </div>
      )}
    </div>
  )
}

export default Goals
