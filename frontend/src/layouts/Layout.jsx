import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Home,
  User,
  BookOpen,
  Calendar,
  CheckSquare,
  Target,
  Clock,
  FileText,
  Heart,
  Brain,
  BarChart3,
  Award,
  Library,
  Repeat,
  PenTool,
  Settings,
  LogOut,
  Menu,
  X,
  Bell
} from 'lucide-react'

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Profile', href: '/dashboard/profile', icon: User },
    { name: 'Subjects', href: '/dashboard/subjects', icon: BookOpen },
    { name: 'Planner', href: '/dashboard/planner', icon: Calendar },
    { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
    { name: 'Goals', href: '/dashboard/goals', icon: Target },
    { name: 'Focus Timer', href: '/dashboard/focus-timer', icon: Clock },
    { name: 'Study Logs', href: '/dashboard/study-logs', icon: FileText },
    { name: 'Mood Tracker', href: '/dashboard/mood-tracker', icon: Heart },
    { name: 'Sleep Tracker', href: '/dashboard/sleep-tracker', icon: Brain },
    { name: 'Burnout Insights', href: '/dashboard/burnout-insights', icon: Brain },
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    { name: 'Exams', href: '/dashboard/exams', icon: Award },
    { name: 'Resources', href: '/dashboard/resources', icon: Library },
    { name: 'Habits', href: '/dashboard/habits', icon: Repeat },
    { name: 'Journal', href: '/dashboard/journal', icon: PenTool },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ]

  const isActiveLink = (href) => {
    if (href === '/dashboard') {
      return location.pathname === href
    }
    return location.pathname.startsWith(href)
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-teal-50 flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white/90 backdrop-blur-md shadow-2xl border-r border-purple-100/50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-purple-100/50">
          <div className="flex items-center">
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-3 shadow-lg">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <span className="ml-3 text-xl font-bold bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text text-transparent">Study Planner</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-primary-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* User info */}
        <div className="p-6 border-b border-purple-100/50">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-100 to-primary-200 rounded-full flex items-center justify-center border-2 border-primary-300">
              <User className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-semibold text-gray-900">{user?.fullName}</p>
              <p className="text-xs text-gray-600">{user?.course}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navigation.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                navigate(item.href)
                setSidebarOpen(false)
              }}
              className={`
                sidebar-link w-full text-left
                ${isActiveLink(item.href) ? 'sidebar-link-active' : 'sidebar-link-inactive'}
              `}
            >
              <item.icon className="h-5 w-5 mr-3" />
              {item.name}
            </button>
          ))}
        </nav>

        {/* Logout button */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="sidebar-link sidebar-link-inactive w-full text-left"
          >
            <LogOut className="h-5 w-5 mr-3" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 lg:ml-0">
        {/* Top bar */}
        <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-purple-100/50">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-400 hover:text-primary-600 transition-colors"
            >
              <Menu className="h-6 w-6" />
            </button>

            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <button className="relative p-2 text-gray-400 hover:text-primary-600 transition-colors">
                <Bell className="h-6 w-6" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-gradient-to-r from-accent-500 to-accent-600 rounded-full animate-pulse"></span>
              </button>

              {/* User menu */}
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-semibold text-gray-900">{user?.fullName}</p>
                  <p className="text-xs text-gray-600">{user?.department}</p>
                </div>
                <div className="w-8 h-8 bg-gradient-to-r from-primary-100 to-primary-200 rounded-full flex items-center justify-center border-2 border-primary-300">
                  <User className="h-5 w-5 text-primary-600" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
