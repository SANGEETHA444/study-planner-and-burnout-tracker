import { useState, useEffect } from 'react'
import { PenTool, Plus, Calendar, Heart, Brain, TrendingUp, BookOpen, Edit, Trash2 } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { journalAPI } from '../api'
import toast from 'react-hot-toast'

const Journal = () => {
  const [journalEntries, setJournalEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [todayEntry, setTodayEntry] = useState(null)
  const [editingEntry, setEditingEntry] = useState(null)
  const [formData, setFormData] = useState({
    completedToday: '',
    stressReason: '',
    goodThings: '',
    improveTomorrow: ''
  })

  useEffect(() => {
    fetchJournalEntries()
  }, [])

  const fetchJournalEntries = async () => {
    try {
      setLoading(true)
      const data = await journalAPI.getAll()
      
      // Handle different response formats
      let entriesArray = []
      if (Array.isArray(data)) {
        entriesArray = data
      } else if (data && typeof data === 'object') {
        if (data.status === 'success' && data.data) {
          entriesArray = Array.isArray(data.data) ? data.data : data.data.journalEntries || []
        } else if (data.data) {
          entriesArray = Array.isArray(data.data) ? data.data : data.data.journalEntries || []
        }
      }
      
      setJournalEntries(entriesArray)
      
      // Set today's entry
      const today = entriesArray.find(entry => 
        new Date(entry.date).toDateString() === new Date().toDateString()
      )
      setTodayEntry(today)
    } catch (error) {
      console.error('Error fetching journal entries:', error)
      toast.error('Failed to load journal entries')
      setJournalEntries([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddEntry = async (e) => {
    e.preventDefault()
    
    try {
      const entryData = {
        completedToday: formData.completedToday,
        stressReason: formData.stressReason,
        goodThings: formData.goodThings,
        improveTomorrow: formData.improveTomorrow
      }
      
      if (editingEntry) {
        await journalAPI.update(editingEntry.id, entryData)
        toast.success('Journal entry updated successfully!')
      } else {
        await journalAPI.createOrUpdate(entryData)
        toast.success('Journal entry saved successfully!')
      }
      
      // Reset form
      setFormData({
        completedToday: '',
        stressReason: '',
        goodThings: '',
        improveTomorrow: ''
      })
      setShowAddForm(false)
      setEditingEntry(null)
      
      // Fetch fresh data
      await fetchJournalEntries()
    } catch (error) {
      console.error('Error saving journal entry:', error)
      toast.error('Failed to save journal entry')
    }
  }

  const handleDeleteEntry = async (id) => {
    if (!window.confirm('Are you sure you want to delete this journal entry?')) {
      return
    }
    
    try {
      await journalAPI.delete(id)
      toast.success('Journal entry deleted successfully!')
      await fetchJournalEntries()
    } catch (error) {
      console.error('Error deleting journal entry:', error)
      toast.error('Failed to delete journal entry')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const getMoodFromEntry = (entry) => {
    if (!entry) return 'NEUTRAL'
    
    const text = (entry.completedToday + ' ' + entry.goodThings + ' ' + entry.improveTomorrow).toLowerCase()
    if (text.includes('frustrated') || text.includes('overwhelmed') || text.includes('stressed')) {
      return 'STRESSED'
    } else if (text.includes('productive') || text.includes('great') || text.includes('accomplished')) {
      return 'HAPPY'
    }
    return 'NEUTRAL'
  }

  const getMoodColor = (mood) => {
    switch (mood) {
      case 'HAPPY': return 'text-success-600 bg-success-50'
      case 'NEUTRAL': return 'text-gray-600 bg-gray-50'
      case 'STRESSED': return 'text-warning-600 bg-warning-50'
      case 'TIRED': return 'text-accent-600 bg-accent-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const totalEntries = journalEntries.length
  const thisWeekEntries = journalEntries.filter(entry => 
    new Date(entry.date) >= new Date(Date.now() - 7 * 86400000)
  ).length

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Journal</h1>
          <p className="text-gray-600 mt-1">Reflect on your day and track your emotional wellbeing</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Write Entry
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Entries</p>
              <p className="text-2xl font-bold text-gray-900">{totalEntries}</p>
            </div>
            <PenTool className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">This Week</p>
              <p className="text-2xl font-bold text-gray-900">{thisWeekEntries}</p>
            </div>
            <Calendar className="h-8 w-8 text-success-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Streak</p>
              <p className="text-2xl font-bold text-gray-900">3</p>
            </div>
            <TrendingUp className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today's Mood</p>
              <p className="text-lg font-semibold text-gray-900 capitalize">
                {todayEntry ? getMoodFromEntry(todayEntry) : 'Not logged'}
              </p>
            </div>
            <Heart className="h-8 w-8 text-secondary-500" />
          </div>
        </div>
      </div>

      {/* Today's Entry */}
      <div className="card mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Today's Reflection</h2>
        {todayEntry ? (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">What I Accomplished Today</h3>
              <p className="text-gray-900">{todayEntry.completedToday}</p>
            </div>
            
            {todayEntry.stressReason && (
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-2">What Caused Stress</h3>
                <p className="text-gray-900">{todayEntry.stressReason}</p>
              </div>
            )}
            
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">Good Things That Happened</h3>
              <p className="text-gray-900">{todayEntry.goodThings}</p>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">How I Can Improve Tomorrow</h3>
              <p className="text-gray-900">{todayEntry.improveTomorrow}</p>
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <span className={`badge ${getMoodColor(getMoodFromEntry(todayEntry))}`}>
                  {getMoodFromEntry(todayEntry)}
                </span>
                <span className="text-sm text-gray-500">
                  {new Date(todayEntry.date).toLocaleDateString()}
                </span>
              </div>
              <button className="btn btn-secondary btn-sm">Edit</button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <PenTool className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No journal entry for today</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn btn-primary"
            >
              Write Today's Entry
            </button>
          </div>
        )}
      </div>

      {/* Journal Entries History */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900">Recent Entries</h2>
        
        {journalEntries
          .filter(entry => new Date(entry.date).toDateString() !== new Date().toDateString())
          .map((entry) => (
          <div key={entry.id} className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-lg ${getMoodColor(getMoodFromEntry(entry))}`}>
                  <PenTool className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {new Date(entry.date).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                  <span className={`badge ${getMoodColor(getMoodFromEntry(entry))}`}>
                    {getMoodFromEntry(entry)}
                  </span>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button 
                  onClick={() => {
                    setEditingEntry(entry)
                    setFormData({
                      completedToday: entry.completedToday || '',
                      stressReason: entry.stressReason || '',
                      goodThings: entry.goodThings || '',
                      improveTomorrow: entry.improveTomorrow || ''
                    })
                    setShowAddForm(true)
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleDeleteEntry(entry.id)}
                  className="text-gray-400 hover:text-accent-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-medium text-gray-600">Accomplishments</h4>
                <p className="text-gray-900 text-sm">{entry.completedToday}</p>
              </div>
              
              {entry.stressReason && (
                <div>
                  <h4 className="text-sm font-medium text-gray-600">Stress Factors</h4>
                  <p className="text-gray-900 text-sm">{entry.stressReason}</p>
                </div>
              )}
              
              <div>
                <h4 className="text-sm font-medium text-gray-600">Good Things</h4>
                <p className="text-gray-900 text-sm">{entry.goodThings}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-600">Improvement Plan</h4>
                <p className="text-gray-900 text-sm">{entry.improveTomorrow}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {journalEntries.length === 0 && (
        <div className="text-center py-12">
          <PenTool className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No journal entries found</p>
        </div>
      )}

      {/* Add Journal Entry Form */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingEntry ? 'Edit Journal Entry' : 'Write Journal Entry'}
            </h2>
            <form onSubmit={handleAddEntry} className="space-y-4">
              <div>
                <label className="label">What did you accomplish today?</label>
                <textarea 
                  name="completedToday"
                  value={formData.completedToday}
                  onChange={(e) => setFormData({...formData, completedToday: e.target.value})}
                  className="input" 
                  rows="3" 
                  placeholder="Describe your achievements, study sessions, completed tasks..."
                />
              </div>
              
              <div>
                <label className="label">What caused stress today? (Optional)</label>
                <textarea 
                  name="stressReason"
                  value={formData.stressReason}
                  onChange={(e) => setFormData({...formData, stressReason: e.target.value})}
                  className="input" 
                  rows="2" 
                  placeholder="Any challenges, deadlines, or difficult situations..."
                />
              </div>
              
              <div>
                <label className="label">What good things happened today?</label>
                <textarea 
                  name="goodThings"
                  value={formData.goodThings}
                  onChange={(e) => setFormData({...formData, goodThings: e.target.value})}
                  className="input" 
                  rows="2" 
                  placeholder="Positive moments, achievements, or things you're grateful for..."
                />
              </div>
              
              <div>
                <label className="label">How can you improve tomorrow?</label>
                <textarea 
                  name="improveTomorrow"
                  value={formData.improveTomorrow}
                  onChange={(e) => setFormData({...formData, improveTomorrow: e.target.value})}
                  className="input" 
                  rows="2" 
                  placeholder="What changes or improvements would make tomorrow better?"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false)
                    setEditingEntry(null)
                    setFormData({
                      completedToday: '',
                      stressReason: '',
                      goodThings: '',
                      improveTomorrow: ''
                    })
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Journal
