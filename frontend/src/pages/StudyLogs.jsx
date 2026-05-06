import { useState, useEffect } from 'react'
import { FileText, Plus, Calendar, Clock, BookOpen, TrendingUp } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'

const StudyLogs = () => {
  const [studyLogs, setStudyLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    // Mock data for now
    setTimeout(() => {
      setStudyLogs([
        {
          id: '1',
          subject: 'Data Structures & Algorithms',
          topic: 'Arrays and Linked Lists',
          date: new Date(),
          hoursStudied: 2.5,
          notes: 'Reviewed array operations and linked list implementations'
        },
        {
          id: '2',
          subject: 'Database Management Systems',
          topic: 'SQL Basics',
          date: new Date(Date.now() - 86400000),
          hoursStudied: 1.8,
          notes: 'Practiced SELECT, INSERT, UPDATE, DELETE operations'
        },
        {
          id: '3',
          subject: 'Web Development',
          topic: 'React Components',
          date: new Date(Date.now() - 2 * 86400000),
          hoursStudied: 3.2,
          notes: 'Built a reusable card component with props'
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

  const totalHours = studyLogs.reduce((acc, log) => acc + log.hoursStudied, 0)
  const todayHours = studyLogs
    .filter(log => log.date.toDateString() === new Date().toDateString())
    .reduce((acc, log) => acc + log.hoursStudied, 0)
  const weeklyHours = studyLogs
    .filter(log => log.date >= new Date(Date.now() - 7 * 86400000))
    .reduce((acc, log) => acc + log.hoursStudied, 0)

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Logs</h1>
          <p className="text-gray-600 mt-1">Track your study hours and monitor learning progress</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Log Study Session
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today</p>
              <p className="text-2xl font-bold text-gray-900">{todayHours.toFixed(1)}h</p>
            </div>
            <Calendar className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">This Week</p>
              <p className="text-2xl font-bold text-gray-900">{weeklyHours.toFixed(1)}h</p>
            </div>
            <TrendingUp className="h-8 w-8 text-success-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Hours</p>
              <p className="text-2xl font-bold text-gray-900">{totalHours.toFixed(1)}h</p>
            </div>
            <Clock className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Session</p>
              <p className="text-2xl font-bold text-gray-900">
                {studyLogs.length > 0 ? (totalHours / studyLogs.length).toFixed(1) : 0}h
              </p>
            </div>
            <FileText className="h-8 w-8 text-secondary-500" />
          </div>
        </div>
      </div>

      {/* Study Logs List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Recent Study Sessions</h2>
        
        {studyLogs.map((log) => (
          <div key={log.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-primary-100 rounded-lg p-2">
                  <BookOpen className="h-5 w-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{log.subject}</h3>
                  <p className="text-gray-600 text-sm">{log.topic}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {log.date.toLocaleDateString()}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {log.hoursStudied.toFixed(1)} hours
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-lg font-semibold text-gray-900">{log.hoursStudied.toFixed(1)}h</p>
                  <p className="text-sm text-gray-500">session</p>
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
            
            {log.notes && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Notes:</span> {log.notes}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {studyLogs.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No study logs found</p>
        </div>
      )}

      {/* Add Study Log Form */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Log Study Session</h2>
            <form className="space-y-4">
              <div>
                <label className="label">Subject</label>
                <select className="input">
                  <option value="">Select Subject</option>
                  <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
                  <option value="Database Management Systems">Database Management Systems</option>
                  <option value="Web Development">Web Development</option>
                </select>
              </div>
              
              <div>
                <label className="label">Topic</label>
                <input type="text" className="input" placeholder="e.g., Arrays and Linked Lists" />
              </div>
              
              <div>
                <label className="label">Hours Studied</label>
                <input type="number" step="0.5" className="input" placeholder="e.g., 2.5" />
              </div>
              
              <div>
                <label className="label">Notes (Optional)</label>
                <textarea className="input" rows="3" placeholder="What did you study?"></textarea>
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
                  Log Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default StudyLogs
