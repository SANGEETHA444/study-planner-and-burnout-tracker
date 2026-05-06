import { useState, useEffect } from 'react'
import { Repeat, Plus, Edit, Trash2, Target, Calendar, CheckCircle, Circle } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'

const Habits = () => {
  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    // Mock data for now
    setTimeout(() => {
      setHabits([
        {
          id: '1',
          name: 'Morning Study Session',
          description: 'Study for 1 hour every morning',
          targetValue: 1,
          habitLogs: [
            { date: new Date(), completed: true, value: 1 },
            { date: new Date(Date.now() - 86400000), completed: true, value: 1 },
            { date: new Date(Date.now() - 2 * 86400000), completed: false, value: 0 },
            { date: new Date(Date.now() - 3 * 86400000), completed: true, value: 1 },
            { date: new Date(Date.now() - 4 * 86400000), completed: true, value: 1 },
            { date: new Date(Date.now() - 5 * 86400000), completed: false, value: 0 },
            { date: new Date(Date.now() - 6 * 86400000), completed: true, value: 1 }
          ]
        },
        {
          id: '2',
          name: 'Drink Water',
          description: 'Drink 8 glasses of water daily',
          targetValue: 8,
          habitLogs: [
            { date: new Date(), completed: true, value: 6 },
            { date: new Date(Date.now() - 86400000), completed: true, value: 8 },
            { date: new Date(Date.now() - 2 * 86400000), completed: false, value: 5 },
            { date: new Date(Date.now() - 3 * 86400000), completed: true, value: 7 },
            { date: new Date(Date.now() - 4 * 86400000), completed: true, value: 8 },
            { date: new Date(Date.now() - 5 * 86400000), completed: true, value: 9 },
            { date: new Date(Date.now() - 6 * 86400000), completed: false, value: 4 }
          ]
        },
        {
          id: '3',
          name: 'Exercise',
          description: 'Exercise for 30 minutes',
          targetValue: 1,
          habitLogs: [
            { date: new Date(), completed: false, value: 0 },
            { date: new Date(Date.now() - 86400000), completed: true, value: 1 },
            { date: new Date(Date.now() - 2 * 86400000), completed: true, value: 1 },
            { date: new Date(Date.now() - 3 * 86400000), completed: false, value: 0 },
            { date: new Date(Date.now() - 4 * 86400000), completed: true, value: 1 },
            { date: new Date(Date.now() - 5 * 86400000), completed: true, value: 1 },
            { date: new Date(Date.now() - 6 * 86400000), completed: false, value: 0 }
          ]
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

  const getStreak = (habitLogs) => {
    let streak = 0
    const today = new Date()
    
    for (let i = 0; i < habitLogs.length; i++) {
      const logDate = new Date(habitLogs[i].date)
      const daysDiff = Math.floor((today - logDate) / (1000 * 60 * 60 * 24))
      
      if (daysDiff === i && habitLogs[i].completed) {
        streak++
      } else {
        break
      }
    }
    
    return streak
  }

  const getCompletionRate = (habitLogs) => {
    if (habitLogs.length === 0) return 0
    const completed = habitLogs.filter(log => log.completed).length
    return Math.round((completed / habitLogs.length) * 100)
  }

  const getTodayStatus = (habitLogs) => {
    const today = new Date().toDateString()
    const todayLog = habitLogs.find(log => log.date.toDateString() === today)
    return todayLog || { completed: false, value: 0 }
  }

  const totalHabits = habits.length
  const completedToday = habits.filter(habit => getTodayStatus(habit.habitLogs).completed).length
  const avgCompletionRate = habits.length > 0 
    ? Math.round(habits.reduce((acc, habit) => acc + getCompletionRate(habit.habitLogs), 0) / habits.length)
    : 0

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Habits</h1>
          <p className="text-gray-600 mt-1">Build and maintain productive study habits</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Habit
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Habits</p>
              <p className="text-2xl font-bold text-gray-900">{totalHabits}</p>
            </div>
            <Repeat className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed Today</p>
              <p className="text-2xl font-bold text-gray-900">{completedToday}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-success-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Completion</p>
              <p className="text-2xl font-bold text-gray-900">{avgCompletionRate}%</p>
            </div>
            <Target className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Longest Streak</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.max(...habits.map(h => getStreak(h.habitLogs)))}
              </p>
            </div>
            <Calendar className="h-8 w-8 text-secondary-500" />
          </div>
        </div>
      </div>

      {/* Habits List */}
      <div className="space-y-6">
        {habits.map((habit) => {
          const streak = getStreak(habit.habitLogs)
          const completionRate = getCompletionRate(habit.habitLogs)
          const todayStatus = getTodayStatus(habit.habitLogs)
          
          return (
            <div key={habit.id} className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${todayStatus.completed ? 'bg-success-100' : 'bg-gray-100'}`}>
                    {todayStatus.completed ? (
                      <CheckCircle className="h-6 w-6 text-success-600" />
                    ) : (
                      <Circle className="h-6 w-6 text-gray-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{habit.name}</h3>
                    <p className="text-gray-600 text-sm">{habit.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-600">Streak</p>
                    <p className="text-lg font-bold text-warning-600">{streak}</p>
                  </div>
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

              {/* Progress and Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Today's Progress</span>
                    <span className="text-sm font-medium text-gray-900">
                      {todayStatus.value} / {habit.targetValue}
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-bar-fill bg-primary-500"
                      style={{ width: `${(todayStatus.value / habit.targetValue) * 100}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Completion Rate</span>
                    <span className="text-sm font-medium text-gray-900">{completionRate}%</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className={`progress-bar-fill ${completionRate >= 80 ? 'bg-success-500' : completionRate >= 60 ? 'bg-warning-500' : 'bg-accent-500'}`}
                      style={{ width: `${completionRate}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">7-Day History</span>
                    <span className="text-sm font-medium text-gray-900">
                      {habit.habitLogs.filter(log => log.completed).length}/7
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    {habit.habitLogs.slice(0, 7).reverse().map((log, index) => (
                      <div
                        key={index}
                        className={`w-6 h-6 rounded-full ${
                          log.completed ? 'bg-success-500' : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  {todayStatus.completed ? (
                    <span className="text-success-600 font-medium">Great job! Habit completed today!</span>
                  ) : (
                    <span>{habit.targetValue - todayStatus.value} remaining</span>
                  )}
                </div>
                <div className="flex space-x-2">
                  <button className="btn btn-sm btn-secondary">Update Progress</button>
                  {!todayStatus.completed && (
                    <button className="btn btn-sm btn-success">Mark Complete</button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {habits.length === 0 && (
        <div className="text-center py-12">
          <Repeat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No habits found</p>
        </div>
      )}

      {/* Add Habit Form */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Add New Habit</h2>
            <form className="space-y-4">
              <div>
                <label className="label">Habit Name</label>
                <input type="text" className="input" placeholder="e.g., Morning Study Session" />
              </div>
              
              <div>
                <label className="label">Description</label>
                <input type="text" className="input" placeholder="e.g., Study for 1 hour every morning" />
              </div>
              
              <div>
                <label className="label">Daily Target</label>
                <input type="number" className="input" placeholder="e.g., 1" />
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
                  Add Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Habits
