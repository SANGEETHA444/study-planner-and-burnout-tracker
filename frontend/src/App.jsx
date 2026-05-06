import { Routes, Route, Navigate } from 'react-router-dom'
import { useContext } from 'react'
import { AuthContext } from './context/AuthContext'
import Layout from './layouts/Layout'
import PublicLayout from './layouts/PublicLayout'

// Public Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

// Protected Pages
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Subjects from './pages/Subjects'
import Planner from './pages/Planner'
import Tasks from './pages/Tasks'
import Goals from './pages/Goals'
import FocusTimer from './pages/FocusTimer'
import StudyLogs from './pages/StudyLogs'
import MoodTracker from './pages/MoodTracker'
import SleepTracker from './pages/SleepTracker'
import BurnoutInsights from './pages/BurnoutInsights'
import Analytics from './pages/Analytics'
import Exams from './pages/Exams'
import Resources from './pages/Resources'
import Habits from './pages/Habits'
import Journal from './pages/Journal'
import SettingsPage from './pages/Settings'

// Loading component
import LoadingSpinner from './components/LoadingSpinner'

function App() {
  const { user, loading } = useContext(AuthContext)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={user ? <Layout /> : <Navigate to="/login" />}
      >
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="subjects" element={<Subjects />} />
        <Route path="planner" element={<Planner />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="goals" element={<Goals />} />
        <Route path="focus-timer" element={<FocusTimer />} />
        <Route path="study-logs" element={<StudyLogs />} />
        <Route path="mood-tracker" element={<MoodTracker />} />
        <Route path="sleep-tracker" element={<SleepTracker />} />
        <Route path="burnout-insights" element={<BurnoutInsights />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="exams" element={<Exams />} />
        <Route path="resources" element={<Resources />} />
        <Route path="habits" element={<Habits />} />
        <Route path="journal" element={<Journal />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Redirect all other routes */}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} />} />
    </Routes>
  )
}

export default App
