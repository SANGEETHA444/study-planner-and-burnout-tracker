import { useState, useEffect } from 'react'
import { Library, Plus, Edit, Trash2, FileText, Link, Video, Download, Search, Filter } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'

const Resources = () => {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')

  useEffect(() => {
    // Mock data for now
    setTimeout(() => {
      setResources([
        {
          id: '1',
          title: 'Database Design Notes',
          subject: 'Database Management Systems',
          type: 'NOTE',
          contentOrUrl: 'Comprehensive notes on database normalization and design principles',
          tags: ['normalization', 'sql', 'design'],
          createdAt: new Date()
        },
        {
          id: '2',
          title: 'React Tutorial Video',
          subject: 'Web Development',
          type: 'VIDEO',
          contentOrUrl: 'https://example.com/react-tutorial',
          tags: ['react', 'javascript', 'frontend'],
          createdAt: new Date(Date.now() - 86400000)
        },
        {
          id: '3',
          title: 'Algorithm Cheat Sheet',
          subject: 'Data Structures & Algorithms',
          type: 'PDF',
          contentOrUrl: 'https://example.com/algorithms.pdf',
          tags: ['algorithms', 'complexity', 'sorting'],
          createdAt: new Date(Date.now() - 2 * 86400000)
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

  const getTypeIcon = (type) => {
    switch (type) {
      case 'NOTE': return <FileText className="h-5 w-5" />
      case 'PDF': return <FileText className="h-5 w-5" />
      case 'LINK': return <Link className="h-5 w-5" />
      case 'VIDEO': return <Video className="h-5 w-5" />
      default: return <FileText className="h-5 w-5" />
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'NOTE': return 'bg-primary-100 text-primary-800'
      case 'PDF': return 'bg-accent-100 text-accent-800'
      case 'LINK': return 'bg-success-100 text-success-800'
      case 'VIDEO': return 'bg-warning-100 text-warning-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesType = filterType === 'all' || resource.type === filterType
    
    return matchesSearch && matchesType
  })

  const resourceStats = {
    total: resources.length,
    notes: resources.filter(r => r.type === 'NOTE').length,
    pdfs: resources.filter(r => r.type === 'PDF').length,
    videos: resources.filter(r => r.type === 'VIDEO').length,
    links: resources.filter(r => r.type === 'LINK').length
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Resources</h1>
          <p className="text-gray-600 mt-1">Organize and access your study materials and resources</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Resource
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{resourceStats.total}</p>
            </div>
            <Library className="h-8 w-8 text-primary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Notes</p>
              <p className="text-2xl font-bold text-gray-900">{resourceStats.notes}</p>
            </div>
            <FileText className="h-8 w-8 text-secondary-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">PDFs</p>
              <p className="text-2xl font-bold text-gray-900">{resourceStats.pdfs}</p>
            </div>
            <FileText className="h-8 w-8 text-accent-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Videos</p>
              <p className="text-2xl font-bold text-gray-900">{resourceStats.videos}</p>
            </div>
            <Video className="h-8 w-8 text-warning-500" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Links</p>
              <p className="text-2xl font-bold text-gray-900">{resourceStats.links}</p>
            </div>
            <Link className="h-8 w-8 text-success-500" />
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center space-x-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
          />
        </div>
        
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="input"
        >
          <option value="all">All Types</option>
          <option value="NOTE">Notes</option>
          <option value="PDF">PDFs</option>
          <option value="VIDEO">Videos</option>
          <option value="LINK">Links</option>
        </select>
      </div>

      {/* Resources List */}
      <div className="space-y-4">
        {filteredResources.map((resource) => (
          <div key={resource.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-lg ${getTypeColor(resource.type)}`}>
                  {getTypeIcon(resource.type)}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{resource.title}</h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-100">
                      {resource.subject}
                    </span>
                    <div className="flex items-center space-x-2">
                      {resource.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className="text-xs px-2 py-1 rounded-full bg-gray-100">
                          #{tag}
                        </span>
                      ))}
                      {resource.tags.length > 3 && (
                        <span className="text-xs text-gray-500">+{resource.tags.length - 3} more</span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                    {resource.type === 'LINK' || resource.type === 'VIDEO' 
                      ? resource.contentOrUrl 
                      : resource.contentOrUrl
                    }
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <button className="text-gray-400 hover:text-gray-600">
                  <Download className="h-4 w-4" />
                </button>
                <button className="text-gray-400 hover:text-gray-600">
                  <Edit className="h-4 w-4" />
                </button>
                <button className="text-gray-400 hover:text-accent-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-12">
          <Library className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            {searchTerm || filterType !== 'all' 
              ? 'No resources found matching your search criteria' 
              : 'No resources found'
            }
          </p>
        </div>
      )}

      {/* Add Resource Form */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Add New Resource</h2>
            <form className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input type="text" className="input" placeholder="e.g., Database Design Notes" />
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
                <label className="label">Type</label>
                <select className="input">
                  <option value="NOTE">Note</option>
                  <option value="PDF">PDF</option>
                  <option value="LINK">Link</option>
                  <option value="VIDEO">Video</option>
                </select>
              </div>
              
              <div>
                <label className="label">Content or URL</label>
                <textarea 
                  className="input" 
                  rows="3" 
                  placeholder={
                    filterType === 'LINK' || filterType === 'VIDEO' 
                      ? 'Enter URL here' 
                      : 'Enter content or description here'
                  }
                />
              </div>
              
              <div>
                <label className="label">Tags (comma separated)</label>
                <input type="text" className="input" placeholder="e.g., algorithms, complexity, sorting" />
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
                  Add Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Resources
