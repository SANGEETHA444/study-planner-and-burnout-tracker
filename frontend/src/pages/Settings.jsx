import { useState, useEffect } from 'react'
import { Settings, Bell, Shield, Palette, Database, HelpCircle, LogOut, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const SettingsPage = () => {
  const { user, logout } = useAuth()
  const [notifications, setNotifications] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [studyReminders, setStudyReminders] = useState(true)
  const [breakReminders, setBreakReminders] = useState(true)

  const handleLogout = () => {
    logout()
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage your account settings and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Settings Navigation */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Settings</h2>
            <nav className="space-y-2">
              <button className="w-full text-left px-3 py-2 rounded-lg bg-primary-100 text-primary-700 font-medium">
                <User className="inline h-4 w-4 mr-2" />
                Account
              </button>
              <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100">
                <Bell className="inline h-4 w-4 mr-2" />
                Notifications
              </button>
              <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100">
                <Palette className="inline h-4 w-4 mr-2" />
                Appearance
              </button>
              <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100">
                <Shield className="inline h-4 w-4 mr-2" />
                Privacy & Security
              </button>
              <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100">
                <Database className="inline h-4 w-4 mr-2" />
                Data & Storage
              </button>
              <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100">
                <HelpCircle className="inline h-4 w-4 mr-2" />
                Help & Support
              </button>
            </nav>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Account Settings */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Settings</h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Profile Information</p>
                  <p className="text-sm text-gray-600">Update your personal information</p>
                </div>
                <button className="btn btn-secondary">Edit Profile</button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Email Address</p>
                  <p className="text-sm text-gray-600">{user?.email}</p>
                </div>
                <button className="btn btn-secondary">Change Email</button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Password</p>
                  <p className="text-sm text-gray-600">Last changed 30 days ago</p>
                </div>
                <button className="btn btn-secondary">Change Password</button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Account Type</p>
                  <p className="text-sm text-gray-600">Free Plan</p>
                </div>
                <button className="btn btn-primary">Upgrade</button>
              </div>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Notification Preferences</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Email Notifications</p>
                  <p className="text-sm text-gray-600">Receive study reminders and updates via email</p>
                </div>
                <button
                  onClick={() => setEmailNotifications(!emailNotifications)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    emailNotifications ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      emailNotifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Study Reminders</p>
                  <p className="text-sm text-gray-600">Get notified about scheduled study sessions</p>
                </div>
                <button
                  onClick={() => setStudyReminders(!studyReminders)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    studyReminders ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      studyReminders ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Break Reminders</p>
                  <p className="text-sm text-gray-600">Reminders to take breaks during study sessions</p>
                </div>
                <button
                  onClick={() => setBreakReminders(!breakReminders)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    breakReminders ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      breakReminders ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Push Notifications</p>
                  <p className="text-sm text-gray-600">Receive notifications in your browser</p>
                </div>
                <button
                  onClick={() => setNotifications(!notifications)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notifications ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      notifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Appearance Settings */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Appearance</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Dark Mode</p>
                  <p className="text-sm text-gray-600">Use dark theme across the application</p>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    darkMode ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      darkMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Compact View</p>
                  <p className="text-sm text-gray-600">Show more content in less space</p>
                </div>
                <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200">
                  <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-1" />
                </button>
              </div>
            </div>
          </div>

          {/* Privacy & Security */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Privacy & Security</h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                  <p className="text-sm text-gray-600">Add an extra layer of security to your account</p>
                </div>
                <button className="btn btn-secondary">Enable 2FA</button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Active Sessions</p>
                  <p className="text-sm text-gray-600">Manage devices logged into your account</p>
                </div>
                <button className="btn btn-secondary">Manage Sessions</button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Data Export</p>
                  <p className="text-sm text-gray-600">Download all your data in JSON format</p>
                </div>
                <button className="btn btn-secondary">Export Data</button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Delete Account</p>
                  <p className="text-sm text-gray-600">Permanently delete your account and all data</p>
                </div>
                <button className="btn btn-danger">Delete Account</button>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="card border-accent-200">
            <h2 className="text-xl font-semibold text-accent-900 mb-4">Danger Zone</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Sign Out</p>
                  <p className="text-sm text-gray-600">Sign out of your current session</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn btn-secondary flex items-center"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
