import { useState, useEffect, useRef } from 'react'
import { Clock, Play, Pause, RotateCcw, Brain, Target } from 'lucide-react'

const FocusTimer = () => {
  const [mode, setMode] = useState('POMODORO')
  const [duration, setDuration] = useState(25)
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [sessions, setSessions] = useState([])
  const intervalRef = useRef(null)

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      handleSessionComplete()
    } else {
      clearInterval(intervalRef.current)
    }

    return () => clearInterval(intervalRef.current)
  }, [isRunning, timeLeft])

  const handleSessionComplete = () => {
    setIsRunning(false)
    const newSession = {
      id: Date.now(),
      mode,
      duration: duration,
      completedAt: new Date()
    }
    setSessions(prev => [newSession, ...prev])
    
    // Play notification sound or show alert
    if (mode === 'POMODORO') {
      alert('Pomodoro session completed! Time for a break.')
    } else {
      alert('Break time is over! Ready for another session?')
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleStart = () => {
    setIsRunning(true)
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleReset = () => {
    setIsRunning(false)
    setTimeLeft(duration * 60)
  }

  const handleModeChange = (newMode) => {
    setIsRunning(false)
    setMode(newMode)
    
    switch (newMode) {
      case 'POMODORO':
        setDuration(25)
        setTimeLeft(25 * 60)
        break
      case 'SHORT_BREAK':
        setDuration(5)
        setTimeLeft(5 * 60)
        break
      case 'LONG_BREAK':
        setDuration(15)
        setTimeLeft(15 * 60)
        break
      case 'CUSTOM':
        setDuration(30)
        setTimeLeft(30 * 60)
        break
    }
  }

  const getModeColor = (currentMode) => {
    switch (currentMode) {
      case 'POMODORO': return 'text-primary-600 bg-primary-50'
      case 'SHORT_BREAK': return 'text-success-600 bg-success-50'
      case 'LONG_BREAK': return 'text-warning-600 bg-warning-50'
      case 'CUSTOM': return 'text-secondary-600 bg-secondary-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const progressPercentage = ((duration * 60 - timeLeft) / (duration * 60)) * 100

  return (
    <div className="p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Focus Timer</h1>
        <p className="text-gray-600 mt-1">Stay focused and productive with timed study sessions</p>
      </div>

      {/* Mode Selection */}
      <div className="flex justify-center space-x-4 mb-8">
        {['POMODORO', 'SHORT_BREAK', 'LONG_BREAK', 'CUSTOM'].map((modeOption) => (
          <button
            key={modeOption}
            onClick={() => handleModeChange(modeOption)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              mode === modeOption
                ? getModeColor(modeOption)
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {modeOption.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Timer Display */}
      <div className="max-w-md mx-auto">
        <div className="card">
          <div className="text-center">
            <div className="relative inline-flex items-center justify-center w-48 h-48 mb-6">
              <svg className="transform -rotate-90 w-48 h-48">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  className="text-gray-200"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 88}`}
                  strokeDashoffset={`${2 * Math.PI * 88 * (1 - progressPercentage / 100)}`}
                  className={mode === 'POMODORO' ? 'text-primary-500' : 
                           mode === 'SHORT_BREAK' ? 'text-success-500' :
                           mode === 'LONG_BREAK' ? 'text-warning-500' : 'text-secondary-500'}
                />
              </svg>
              <div className="absolute">
                <div className="text-4xl font-bold text-gray-900">
                  {formatTime(timeLeft)}
                </div>
                <div className="text-sm text-gray-500">
                  {mode.replace('_', ' ')}
                </div>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex justify-center space-x-4">
              {!isRunning ? (
                <button
                  onClick={handleStart}
                  className="btn btn-primary flex items-center"
                >
                  <Play className="h-5 w-5 mr-2" />
                  Start
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="btn btn-secondary flex items-center"
                >
                  <Pause className="h-5 w-5 mr-2" />
                  Pause
                </button>
              )}
              <button
                onClick={handleReset}
                className="btn btn-outline flex items-center"
              >
                <RotateCcw className="h-5 w-5 mr-2" />
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Custom Duration Input */}
        {mode === 'CUSTOM' && (
          <div className="card mt-4">
            <label className="label">Custom Duration (minutes)</label>
            <input
              type="number"
              value={duration}
              onChange={(e) => {
                const newDuration = parseInt(e.target.value) || 25
                setDuration(newDuration)
                setTimeLeft(newDuration * 60)
              }}
              className="input"
              min="1"
              max="120"
            />
          </div>
        )}
      </div>

      {/* Today's Sessions */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Today's Sessions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{sessions.length}</p>
              </div>
              <Brain className="h-8 w-8 text-primary-500" />
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Focus Time</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(sessions.reduce((acc, s) => acc + s.duration, 0) / 60 * 10) / 10}h
                </p>
              </div>
              <Clock className="h-8 w-8 text-success-500" />
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Session</p>
                <p className="text-2xl font-bold text-gray-900">
                  {sessions.length > 0 ? Math.round(sessions.reduce((acc, s) => acc + s.duration, 0) / sessions.length) : 0}m
                </p>
              </div>
              <Target className="h-8 w-8 text-warning-500" />
            </div>
          </div>
        </div>

        {/* Session History */}
        {sessions.length > 0 && (
          <div className="card mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Sessions</h3>
            <div className="space-y-2">
              {sessions.slice(0, 5).map((session) => (
                <div key={session.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${getModeColor(session.mode)}`}>
                      <Brain className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{session.mode.replace('_', ' ')}</p>
                      <p className="text-sm text-gray-500">
                        {session.completedAt.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {session.duration} minutes
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default FocusTimer
