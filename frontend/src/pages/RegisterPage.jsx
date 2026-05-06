import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, BookOpen, User, Mail, Lock, GraduationCap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your password'),
  course: z.string().min(1, 'Please select your course'),
  department: z.string().min(1, 'Please enter your department'),
  yearSemester: z.string().min(1, 'Please enter your year/semester'),
  preferredStudyHours: z.number().min(1).max(24),
  sleepGoal: z.number().min(1).max(24),
  dailyStudyGoal: z.number().min(0.5).max(24)
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
})

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { register: registerUser, loading } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(registerSchema)
  })

  const onSubmit = async (data) => {
    const { confirmPassword, ...userData } = data
    const result = await registerUser(userData)
    if (result.success) {
      navigate('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-primary-600 rounded-lg p-3">
              <BookOpen className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Join Smart Study Planner
          </h1>
          <p className="text-gray-600">
            Start tracking your studies and preventing burnout today
          </p>
        </div>

        {/* Registration Form */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">
            Create Your Account
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div>
                <label className="label">
                  <User className="inline h-4 w-4 mr-1" />
                  Full Name
                </label>
                <input
                  type="text"
                  {...register('fullName', { valueAsNumber: false })}
                  className={`input ${errors.fullName ? 'input-error' : ''}`}
                  placeholder="John Doe"
                />
                {errors.fullName && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="label">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Email Address
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className={`input ${errors.email ? 'input-error' : ''}`}
                  placeholder="student@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">
                  <Lock className="inline h-4 w-4 mr-1" />
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
                    placeholder="Min. 6 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">
                  <Lock className="inline h-4 w-4 mr-1" />
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...register('confirmPassword')}
                    className={`input pr-10 ${errors.confirmPassword ? 'input-error' : ''}`}
                    placeholder="Confirm password"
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
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            {/* Academic Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="label">
                  <GraduationCap className="inline h-4 w-4 mr-1" />
                  Course
                </label>
                <select
                  {...register('course')}
                  className={`input ${errors.course ? 'input-error' : ''}`}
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
                {errors.course && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.course.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Department</label>
                <input
                  type="text"
                  {...register('department')}
                  className={`input ${errors.department ? 'input-error' : ''}`}
                  placeholder="Computer Science"
                />
                {errors.department && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.department.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Year/Semester</label>
                <input
                  type="text"
                  {...register('yearSemester')}
                  className={`input ${errors.yearSemester ? 'input-error' : ''}`}
                  placeholder="3rd Year - 1st Semester"
                />
                {errors.yearSemester && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.yearSemester.message}
                  </p>
                )}
              </div>
            </div>

            {/* Study Goals */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="label">Preferred Study Hours (per day)</label>
                <input
                  type="number"
                  {...register('preferredStudyHours', { valueAsNumber: true })}
                  className={`input ${errors.preferredStudyHours ? 'input-error' : ''}`}
                  placeholder="8"
                  min="1"
                  max="24"
                />
                {errors.preferredStudyHours && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.preferredStudyHours.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Sleep Goal (hours)</label>
                <input
                  type="number"
                  {...register('sleepGoal', { valueAsNumber: true })}
                  className={`input ${errors.sleepGoal ? 'input-error' : ''}`}
                  placeholder="8"
                  min="1"
                  max="24"
                />
                {errors.sleepGoal && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.sleepGoal.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Daily Study Goal (hours)</label>
                <input
                  type="number"
                  step="0.5"
                  {...register('dailyStudyGoal', { valueAsNumber: true })}
                  className={`input ${errors.dailyStudyGoal ? 'input-error' : ''}`}
                  placeholder="4"
                  min="0.5"
                  max="24"
                />
                {errors.dailyStudyGoal && (
                  <p className="mt-1 text-sm text-accent-600">
                    {errors.dailyStudyGoal.message}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full py-3 text-lg disabled:opacity-50"
            >
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Sign In Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-primary-600 hover:text-primary-500 font-medium"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
