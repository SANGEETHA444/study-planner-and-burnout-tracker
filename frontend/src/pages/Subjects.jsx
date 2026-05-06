import { useState, useEffect } from 'react'
import { BookOpen, Plus, Edit, Trash2, Clock, Target } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { subjectsAPI } from '../api'
import toast from 'react-hot-toast'

const Subjects = () => {
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    fetchSubjects()
  }, [])

  const fetchSubjects = async () => {
    try {
      setLoading(true)
      
      const data = await subjectsAPI.getAll()
      
      
      // Handle different response formats
      let subjectsArray = []
      if (Array.isArray(data)) {
        subjectsArray = data
      } else if (data && typeof data === 'object') {
        console.log('Data object keys:', Object.keys(data))
        console.log('Data.data:', data.data)
        console.log('Data.data type:', typeof data.data)
        console.log('Is data.data array?', Array.isArray(data.data))
        
        // Check if data has subjects property or data property
        if (Array.isArray(data.subjects)) {
          subjectsArray = data.subjects
        } else if (Array.isArray(data.data)) {
          subjectsArray = data.data
        } else if (data.status === 'success' && Array.isArray(data.data)) {
          // Handle {status: 'success', data: [...]} format
          subjectsArray = data.data
        } else if (data.status === 'success' && data.data && typeof data.data === 'object') {
          // Check if data.data has an array property
          console.log('data.data keys:', Object.keys(data.data))
          const dataValues = Object.values(data.data)
          const arrayValue = dataValues.find(val => Array.isArray(val))
          if (arrayValue) {
            subjectsArray = arrayValue
          }
        } else {
          // Check if any property contains an array
          const values = Object.values(data)
          const arrayValue = values.find(val => Array.isArray(val))
          if (arrayValue) {
            subjectsArray = arrayValue
          }
        }
      }
      
      console.log('Extracted subjects array:', subjectsArray)
      setSubjects(subjectsArray)
    } catch (error) {
      console.error('Error fetching subjects:', error)
      toast.error('Failed to load subjects')
      setSubjects([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const handleAddSubject = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    try {
      const subjectData = {
        subjectName: formData.get('subjectName'),
        subjectCode: formData.get('subjectCode')
      }
      
      console.log('Creating subject with data:', subjectData)
      const result = await subjectsAPI.create(subjectData)
      console.log('Subject creation result:', result)
      toast.success('Subject added successfully!')
      setShowAddForm(false)
      
      // Add a small delay before fetching to ensure the database is updated
      setTimeout(() => {
        console.log('Fetching subjects after creation...')
        fetchSubjects() // Refresh the list
      }, 500)
    } catch (error) {
      console.error('Error adding subject:', error)
      toast.error('Failed to add subject')
    }
  }

  const handleDeleteSubject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) {
      return
    }
    
    try {
      await subjectsAPI.delete(id)
      toast.success('Subject deleted successfully!')
      fetchSubjects() // Refresh the list
    } catch (error) {
      console.error('Error deleting subject:', error)
      toast.error('Failed to delete subject')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Subjects</h1>
          <p className="text-gray-600 mt-1">Manage your subjects and track topic progress</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => fetchSubjects()}
            className="btn btn-secondary flex items-center"
          >
            Refresh
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="btn btn-primary flex items-center"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Subject
          </button>
        </div>
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.isArray(subjects) && subjects.map((subject) => (
          <div key={subject.id} className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <div className="bg-primary-100 rounded-lg p-2 mr-3">
                  <BookOpen className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{subject.subjectName}</h3>
                  <p className="text-sm text-gray-500">{subject.subjectCode}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button className="text-gray-400 hover:text-gray-600">
                  <Edit className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleDeleteSubject(subject.id)}
                  className="text-gray-400 hover:text-accent-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Topics</span>
                <span className="font-medium">
                  {Array.isArray(subject.topics) 
                    ? `${subject.topics.filter(t => t.status === 'COMPLETED').length}/${subject.topics.length}`
                    : 'No topics'
                  }
                </span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-bar-fill bg-primary-500"
                  style={{ 
                    width: Array.isArray(subject.topics) && subject.topics.length > 0
                      ? `${(subject.topics.filter(t => t.status === 'COMPLETED').length / subject.topics.length) * 100}%`
                      : '0%'
                  }}
                />
              </div>
              
              <div className="pt-2 space-y-1">
                {Array.isArray(subject.topics) && subject.topics.slice(0, 3).map((topic, index) => (
                  <div key={index} className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{topic.name}</span>
                    <span className={`badge ${
                      topic.status === 'COMPLETED' ? 'badge-success' :
                      topic.status === 'IN_PROGRESS' ? 'badge-warning' : 'badge-primary'
                    }`}>
                      {topic.status}
                    </span>
                  </div>
                ))}
                {!Array.isArray(subject.topics) && (
                  <div className="text-xs text-gray-500">No topics available</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Add New Subject</h2>
            <form onSubmit={handleAddSubject} className="space-y-4">
              <div>
                <label className="label">Subject Name</label>
                <input 
                  type="text" 
                  name="subjectName"
                  className="input" 
                  placeholder="e.g., Data Structures" 
                  required
                />
              </div>
              <div>
                <label className="label">Subject Code</label>
                <input 
                  type="text" 
                  name="subjectCode"
                  className="input" 
                  placeholder="e.g., CS301" 
                  required
                />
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
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Subjects
