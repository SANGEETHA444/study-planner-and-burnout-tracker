import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Mail, BookOpen, GraduationCap, Target, Heart, Settings, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

const profileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  course: z.string().min(1, 'Course is required'),
  department: z.string().min(1, 'Department is required'),
  yearSemester: z.string().min(1, 'Year/Semester is required'),
  preferredStudyHours: z.number().min(1).max(24),
  sleepGoal: z.number().min(1).max(24),
  dailyStudyGoal: z.number().min(0.5).max(24)
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your new password')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
})

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset: resetProfile
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      course: user?.course || '',
      department: user?.department || '',
      yearSemester: user?.yearSemester || '',
      preferredStudyHours: user?.preferredStudyHours || 8,
      sleepGoal: user?.sleepGoal || 8,
      dailyStudyGoal: user?.dailyStudyGoal || 4.0
    }
  })

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword
  } = useForm({
    resolver: zodResolver(passwordSchema)
  })

  useEffect(() => {
    if (user) {
      resetProfile({
        fullName: user.fullName,
        course: user.course,
        department: user.department,
        yearSemester: user.yearSemester,
        preferredStudyHours: user.preferredStudyHours,
        sleepGoal: user.sleepGoal,
        dailyStudyGoal: user.dailyStudyGoal
      })
    }
  }, [user, resetProfile])

  const onProfileSubmit = async (data) => {
    try {
      setLoading(true)
      // API call to update profile
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      })

      if (response.ok) {
        const result = await response.json()
        updateUser(result.data.user)
        toast.success('Profile updated successfully!')
      } else {
        const error = await response.json()
        toast.error(error.message || 'Failed to update profile')
      }
    } catch (error) {
      toast.error('Failed to update profile')
      console.error('Profile update error:', error)
    } finally {
      setLoading(false)
    }
  }

  const onPasswordSubmit = async (data) => {
    try {
      setLoading(true)
      const { confirmPassword, ...passwordData } = data

      const response = await fetch('/api/user/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(passwordData)
      })

      if (response.ok) {
        toast.success('Password changed successfully!')
        resetPassword()
      } else {
        const error = await response.json()
        toast.error(error.message || 'Failed to change password')
      }
    } catch (error) {
      toast.error('Failed to change password')
      console.error('Password change error:', error)
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'profile', label: 'Profile Information', icon: User },
    { id: 'security', label: 'Security', icon: Settings }
  ]

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600 mt-1">Manage your account settings and preferences</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center py-2 px-1 border-b-2 font-medium text-sm
                ${activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              <tab.icon className="h-5 w-5 mr-2" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Profile Information</h2>
          
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">
                  <User className="inline h-4 w-4 mr-1" />
                  Full Name
                </label>
                <input
                  type="text"
                  {...registerProfile('fullName')}
                  className={`input ${profileErrors.fullName ? 'input-error' : ''}`}
                  placeholder="John Doe"
                />
                {profileErrors.fullName && (
                  <p className="mt-1 text-sm text-accent-600">
                    {profileErrors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input bg-gray-100 cursor-not-allowed"
                />
                <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
              </div>
            </div>

            {/* Academic Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="label">
                  <BookOpen className="inline h-4 w-4 mr-1" />
                  Course
                </label>
                <select
                  {...registerProfile('course')}
                  className={`input ${profileErrors.course ? 'input-error' : ''}`}
                >
                  <option value="">Select Course</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Medicine">Medicine</option>
                  <option value="Business">Business</option>
                  <option value="Arts">Arts</option>
                  <option value="Science">Science</option>
                  <option value="Other">Other</option>
                </select>
                {profileErrors.course && (
                  <p className="mt-1 text-sm text-accent-600">
                    {profileErrors.course.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Department</label>
                <input
                  type="text"
                  {...registerProfile('department')}
                  className={`input ${profileErrors.department ? 'input-error' : ''}`}
                  placeholder="Computer Science"
                />
                {profileErrors.department && (
                  <p className="mt-1 text-sm text-accent-600">
                    {profileErrors.department.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Year/Semester</label>
                <input
                  type="text"
                  {...registerProfile('yearSemester')}
                  className={`input ${profileErrors.yearSemester ? 'input-error' : ''}`}
                  placeholder="3rd Year - 1st Semester"
                />
                {profileErrors.yearSemester && (
                  <p className="mt-1 text-sm text-accent-600">
                    {profileErrors.yearSemester.message}
                  </p>
                )}
              </div>
            </div>

            {/* Study Goals */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="label">
                  <Target className="inline h-4 w-4 mr-1" />
                  Preferred Study Hours (per day)
                </label>
                <input
                  type="number"
                  {...registerProfile('preferredStudyHours', { valueAsNumber: true })}
                  className={`input ${profileErrors.preferredStudyHours ? 'input-error' : ''}`}
                  placeholder="8"
                  min="1"
                  max="24"
                />
                {profileErrors.preferredStudyHours && (
                  <p className="mt-1 text-sm text-accent-600">
                    {profileErrors.preferredStudyHours.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">
                  <Heart className="inline h-4 w-4 mr-1" />
                  Sleep Goal (hours)
                </label>
                <input
                  type="number"
                  {...registerProfile('sleepGoal', { valueAsNumber: true })}
                  className={`input ${profileErrors.sleepGoal ? 'input-error' : ''}`}
                  placeholder="8"
                  min="1"
                  max="24"
                />
                {profileErrors.sleepGoal && (
                  <p className="mt-1 text-sm text-accent-600">
                    {profileErrors.sleepGoal.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Daily Study Goal (hours)</label>
                <input
                  type="number"
                  step="0.5"
                  {...registerProfile('dailyStudyGoal', { valueAsNumber: true })}
                  className={`input ${profileErrors.dailyStudyGoal ? 'input-error' : ''}`}
                  placeholder="4"
                  min="0.5"
                  max="24"
                />
                {profileErrors.dailyStudyGoal && (
                  <p className="mt-1 text-sm text-accent-600">
                    {profileErrors.dailyStudyGoal.message}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary disabled:opacity-50"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Change Password</h2>
          
          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-6">
            <div>
              <label className="label">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  {...registerPassword('currentPassword')}
                  className={`input pr-10 ${passwordErrors.currentPassword ? 'input-error' : ''}`}
                  placeholder="Enter current password"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-sm text-accent-600">
                  {passwordErrors.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="label">New Password</label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  {...registerPassword('newPassword')}
                  className={`input pr-10 ${passwordErrors.newPassword ? 'input-error' : ''}`}
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {passwordErrors.newPassword && (
                <p className="mt-1 text-sm text-accent-600">
                  {passwordErrors.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="label">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  {...registerPassword('confirmPassword')}
                  className={`input pr-10 ${passwordErrors.confirmPassword ? 'input-error' : ''}`}
                  placeholder="Confirm new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {passwordErrors.confirmPassword && (
                <p className="mt-1 text-sm text-accent-600">
                  {passwordErrors.confirmPassword.message}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary disabled:opacity-50"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Change Password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Profile
