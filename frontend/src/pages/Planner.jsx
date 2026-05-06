import { useState, useEffect } from 'react'
import { Calendar, Clock, Plus, Edit, Trash2, BookOpen } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { studyPlansAPI, subjectsAPI } from '../api'
import toast from 'react-hot-toast'

const Planner = () => {
  const [studyPlans, setStudyPlans] = useState([])
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [editingPlan, setEditingPlan] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    fetchStudyPlans()
    fetchSubjects()
  }, [])

  const fetchSubjects = async () => {
    try {
      const data = await subjectsAPI.getAll()
      
      // Handle different response formats
      let subjectsArray = []
      if (Array.isArray(data)) {
        subjectsArray = data
      } else if (data && typeof data === 'object') {
        if (data.status === 'success' && data.data) {
          subjectsArray = Array.isArray(data.data) ? data.data : []
        } else if (data.data) {
          subjectsArray = Array.isArray(data.data) ? data.data : []
        } else {
          const values = Object.values(data)
          const arrayValue = values.find(val => Array.isArray(val))
          if (arrayValue) {
            subjectsArray = arrayValue
          }
        }
      }
      
      setSubjects(subjectsArray)
    } catch (error) {
      console.error('Error fetching subjects:', error)
      setSubjects([])
    }
  }

  const fetchStudyPlans = async () => {
    try {
      setLoading(true)
      const data = await studyPlansAPI.getAll()
      
      // Handle different response formats
      let plansArray = []
      if (Array.isArray(data)) {
        plansArray = data
      } else if (data && typeof data === 'object') {
        if (data.status === 'success' && data.data) {
          // Handle nested structure: {status: 'success', data: {studyPlans: [...]}}
          if (data.data.studyPlans && Array.isArray(data.data.studyPlans)) {
            plansArray = data.data.studyPlans
          } else if (Array.isArray(data.data)) {
            plansArray = data.data
          }
        } else if (data.data) {
          plansArray = Array.isArray(data.data) ? data.data : []
        } else {
          // Check if any property contains an array
          const values = Object.values(data)
          const arrayValue = values.find(val => Array.isArray(val))
          if (arrayValue) {
            plansArray = arrayValue
          }
        }
      }
      
      console.log('Study plans fetched:', plansArray)
      setStudyPlans(plansArray)
    } catch (error) {
      console.error('Error fetching study plans:', error)
      toast.error('Failed to load study plans')
      setStudyPlans([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddStudyPlan = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    try {
      const planData = {
        title: formData.get('title'),
        subject: formData.get('subject'),
        date: formData.get('date'),
        startTime: formData.get('startTime'),
        endTime: formData.get('endTime'),
        type: formData.get('type')
      }
      
      console.log('Creating study plan with data:', planData)
      await studyPlansAPI.create(planData)
      toast.success('Study plan added successfully!')
      setShowAddForm(false)
      fetchStudyPlans() // Refresh the list
    } catch (error) {
      console.error('Error adding study plan:', error)
      toast.error('Failed to add study plan')
    }
  }

  const handleEditStudyPlan = (plan) => {
    setEditingPlan(plan)
    setShowAddForm(true)
  }

  const handleUpdateStudyPlan = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    try {
      const planData = {
        title: formData.get('title'),
        subject: formData.get('subject'),
        date: formData.get('date'),
        startTime: formData.get('startTime'),
        endTime: formData.get('endTime'),
        type: formData.get('type')
      }
      
      await studyPlansAPI.update(editingPlan.id, planData)
      toast.success('Study plan updated successfully!')
      setEditingPlan(null)
      setShowAddForm(false)
      fetchStudyPlans() // Refresh the list
    } catch (error) {
      console.error('Error updating study plan:', error)
      toast.error('Failed to update study plan')
    }
  }

  const handleDeleteStudyPlan = async (id) => {
    if (!window.confirm('Are you sure you want to delete this study plan?')) {
      return
    }
    
    try {
      await studyPlansAPI.delete(id)
      toast.success('Study plan deleted successfully!')
      fetchStudyPlans() // Refresh the list
    } catch (error) {
      console.error('Error deleting study plan:', error)
      toast.error('Failed to delete study plan')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'STUDY': return 'bg-primary-100 text-primary-800'
      case 'REVISION': return 'bg-warning-100 text-warning-800'
      case 'PRACTICE': return 'bg-success-100 text-success-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'text-success-600'
      case 'IN_PROGRESS': return 'text-warning-600'
      case 'PENDING': return 'text-gray-600'
      default: return 'text-gray-600'
    }
  }

  const getTodaySessions = () => {
    if (!Array.isArray(studyPlans)) return 0
    const today = new Date().toDateString()
    return studyPlans.filter(plan => 
      plan.date && new Date(plan.date).toDateString() === today
    ).length
  }

  const getCompletedCount = () => {
    if (!Array.isArray(studyPlans)) return 0
    return studyPlans.filter(plan => plan.status === 'COMPLETED').length
  }

  const getTotalHours = () => {
    if (!Array.isArray(studyPlans)) return 0
    return studyPlans.reduce((total, plan) => {
      if (plan.startTime && plan.endTime) {
        const start = new Date(`2000-01-01T${plan.startTime}`)
        const end = new Date(`2000-01-01T${plan.endTime}`)
        const hours = (end - start) / (1000 * 60 * 60)
        return total + hours
      }
      return total
    }, 0).toFixed(1)
  }

  const getWeeklyHours = () => {
    if (!Array.isArray(studyPlans)) return 0
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    weekStart.setHours(0, 0, 0, 0)
    
    return studyPlans.reduce((total, plan) => {
      if (plan.date && new Date(plan.date) >= weekStart) {
        if (plan.startTime && plan.endTime) {
          const start = new Date(`2000-01-01T${plan.startTime}`)
          const end = new Date(`2000-01-01T${plan.endTime}`)
          const hours = (end - start) / (1000 * 60 * 60)
          return total + hours
        }
      }
      return total
    }, 0).toFixed(1)
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Planner</h1>
          <p className="text-gray-600 mt-1">Organize your study schedule and manage your time</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Study Plan
        </button>
      </div>

      {/* Week View */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">This Week</h2>
          <div className="flex items-center space-x-2">
            <button className="btn btn-sm btn-secondary">Previous</button>
            <span className="text-sm font-medium text-gray-600">
              {currentWeek.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - 
              {new Date(currentWeek.getTime() + 6 * 86400000).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <button className="btn btn-sm btn-secondary">Next</button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
            <div key={day} className="text-center">
              <div className="text-xs font-medium text-gray-500 mb-1">{day}</div>
              <div className="bg-gray-100 rounded-lg p-2 text-sm">
                {new Date(currentWeek.getTime() + index * 86400000).getDate()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Study Plans List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Upcoming Study Sessions</h2>
        
        {studyPlans.map((plan) => (
          <div key={plan.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-lg ${getTypeColor(plan.type)}`}>
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{plan.title}</h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(plan.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {plan.startTime} - {plan.endTime}
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-100">
                      {plan.subject?.subjectName || plan.subject}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <span className={`text-sm font-medium ${getStatusColor(plan.status)}`}>
                  {plan.status}
                </span>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleEditStudyPlan(plan)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteStudyPlan(plan.id)}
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

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today's Sessions</p>
              <p className="text-2xl font-bold text-gray-900">{getTodaySessions()}</p>
            </div>
            <Calendar className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Hours</p>
              <p className="text-2xl font-bold text-gray-900">{getTotalHours()}h</p>
            </div>
            <Clock className="h-8 w-8 text-success-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{getCompletedCount()}</p>
            </div>
            <div className="h-8 w-8 bg-success-100 rounded-full flex items-center justify-center">
              <span className="text-success-600 text-sm">{getCompletedCount()}/{studyPlans.length}</span>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">This Week</p>
              <p className="text-2xl font-bold text-gray-900">{getWeeklyHours()}h</p>
            </div>
            <Clock className="h-8 w-8 text-warning-500" />
          </div>
        </div>
      </div>

      {/* Add/Edit Study Plan Form */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingPlan ? 'Edit Study Plan' : 'Add Study Plan'}
            </h2>
            <form onSubmit={editingPlan ? handleUpdateStudyPlan : handleAddStudyPlan} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input 
                  type="text" 
                  name="title"
                  className="input" 
                  placeholder="e.g., Study Arrays and Linked Lists" 
                  defaultValue={editingPlan?.title}
                  required
                />
              </div>
              
              <div>
                <label className="label">Subject</label>
                <input 
                  type="text" 
                  name="subject"
                  className="input" 
                  placeholder="e.g., Data Structures & Algorithms" 
                  defaultValue={editingPlan?.subject || editingPlan?.subject?.subjectName}
                  required
                />
              </div>
              
              <div>
                <label className="label">Date</label>
                <input 
                  type="date" 
                  name="date"
                  className="input" 
                  defaultValue={editingPlan?.date}
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Start Time</label>
                  <input 
                    type="time" 
                    name="startTime"
                    className="input" 
                    defaultValue={editingPlan?.startTime}
                    required
                  />
                </div>
                
                <div>
                  <label className="label">End Time</label>
                  <input 
                    type="time" 
                    name="endTime"
                    className="input" 
                    defaultValue={editingPlan?.endTime}
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="label">Type</label>
                <select name="type" className="input" defaultValue={editingPlan?.type}>
                  <option value="STUDY">Study</option>
                  <option value="PRACTICE">Practice</option>
                  <option value="REVISION">Revision</option>
                  <option value="REVIEW">Review</option>
                </select>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false)
                    setEditingPlan(null)
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingPlan ? 'Update Plan' : 'Add Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Planner
