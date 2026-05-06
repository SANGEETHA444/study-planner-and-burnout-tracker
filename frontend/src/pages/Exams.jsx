import { useState, useEffect } from 'react'
import { Award, Plus, Edit, Trash2, Calendar, Clock, Target, AlertTriangle } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'

const Exams = () => {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    // Mock data for now
    setTimeout(() => {
      setExams([
        {
          id: '1',
          examName: 'Midterm Exam - Database Systems',
          subject: 'Database Management Systems',
          examDate: new Date(Date.now() + 14 * 86400000),
          importance: 'HIGH',
          preparationStatus: 65
        },
        {
          id: '2',
          examName: 'Quiz - Algorithms',
          subject: 'Data Structures & Algorithms',
          examDate: new Date(Date.now() + 5 * 86400000),
          importance: 'MEDIUM',
          preparationStatus: 80
        },
        {
          id: '3',
          examName: 'Final Project Presentation',
          subject: 'Web Development',
          examDate: new Date(Date.now() + 21 * 86400000),
          importance: 'HIGH',
          preparationStatus: 45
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

  const getImportanceColor = (importance) => {
    switch (importance) {
      case 'HIGH': return 'bg-accent-100 text-accent-800'
      case 'MEDIUM': return 'bg-warning-100 text-warning-800'
      case 'LOW': return 'bg-success-100 text-success-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getDaysLeft = (examDate) => {
    const today = new Date()
    const diffTime = examDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'bg-success-500'
    if (percentage >= 60) return 'bg-warning-500'
    return 'bg-accent-500'
  }

  const upcomingExams = exams.filter(exam => exam.examDate >= new Date())
  const pastExams = exams.filter(exam => exam.examDate < new Date())

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Exams</h1>
          <p className="text-gray-600 mt-1">Track your upcoming exams and preparation progress</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Exam
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming</p>
              <p className="text-2xl font-bold text-gray-900">{upcomingExams.length}</p>
            </div>
            <Calendar className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Next Exam</p>
              <p className="text-lg font-bold text-gray-900">
                {upcomingExams.length > 0 ? getDaysLeft(upcomingExams[0].examDate) : 0} days
              </p>
            </div>
            <Clock className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">High Priority</p>
              <p className="text-2xl font-bold text-accent-600">
                {upcomingExams.filter(e => e.importance === 'HIGH').length}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-accent-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Preparation</p>
              <p className="text-2xl font-bold text-gray-900">
                {upcomingExams.length > 0 
                  ? Math.round(upcomingExams.reduce((acc, e) => acc + e.preparationStatus, 0) / upcomingExams.length)
                  : 0}%
              </p>
            </div>
            <Target className="h-8 w-8 text-success-500" />
          </div>
        </div>
      </div>

      {/* Upcoming Exams */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900">Upcoming Exams</h2>
        
        {upcomingExams.map((exam) => {
          const daysLeft = getDaysLeft(exam.examDate)
          const isUrgent = daysLeft <= 7 && exam.importance === 'HIGH'
          
          return (
            <div key={exam.id} className={`card ${isUrgent ? 'border-accent-200 bg-accent-50' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${isUrgent ? 'bg-accent-100' : 'bg-primary-100'}`}>
                    <Award className={`h-6 w-6 ${isUrgent ? 'text-accent-600' : 'text-primary-600'}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{exam.examName}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {exam.examDate.toLocaleDateString()}
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100">
                        {exam.subject}
                      </span>
                      <span className={`badge ${getImportanceColor(exam.importance)}`}>
                        {exam.importance}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className={`text-lg font-semibold ${isUrgent ? 'text-accent-600' : 'text-gray-900'}`}>
                      {daysLeft} days left
                    </p>
                    <p className="text-sm text-gray-500">
                      {daysLeft === 0 ? 'Today!' : daysLeft === 1 ? 'Tomorrow' : ''}
                    </p>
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

              {/* Preparation Progress */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Preparation Progress</span>
                  <span className="text-sm font-medium text-gray-900">{exam.preparationStatus}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className={`progress-bar-fill ${getProgressColor(exam.preparationStatus)}`}
                    style={{ width: `${exam.preparationStatus}%` }}
                  />
                </div>
                {exam.preparationStatus < 50 && (
                  <p className="text-xs text-accent-600 mt-2">
                    {isUrgent ? 'Critical: Low preparation for high priority exam!' : 'Consider increasing preparation time'}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Past Exams */}
      {pastExams.length > 0 && (
        <div className="space-y-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900">Past Exams</h2>
          
          {pastExams.map((exam) => (
            <div key={exam.id} className="card opacity-75">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <Award className="h-6 w-6 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{exam.examName}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {exam.examDate.toLocaleDateString()}
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100">
                        {exam.subject}
                      </span>
                      <span className={`badge ${getImportanceColor(exam.importance)}`}>
                        {exam.importance}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-500">Completed</p>
                    <p className="text-sm text-gray-500">
                      {Math.abs(getDaysLeft(exam.examDate))} days ago
                    </p>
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
            </div>
          ))}
        </div>
      )}

      {exams.length === 0 && (
        <div className="text-center py-12">
          <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No exams found</p>
        </div>
      )}

      {/* Add Exam Form */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Add New Exam</h2>
            <form className="space-y-4">
              <div>
                <label className="label">Exam Name</label>
                <input type="text" className="input" placeholder="e.g., Midterm Exam - Database Systems" />
              </div>
              
              <div>
                <label className="label">Subject</label>
                <select className="input">
                  <option value="">Select Subject</option>
                  <option value="Database Management Systems">Database Management Systems</option>
                  <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
                  <option value="Web Development">Web Development</option>
                </select>
              </div>
              
              <div>
                <label className="label">Exam Date</label>
                <input type="date" className="input" />
              </div>
              
              <div>
                <label className="label">Importance</label>
                <select className="input">
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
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
                  Add Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Exams
