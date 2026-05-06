import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Heart, Brain } from 'lucide-react'

const MoodTrendChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <p>No mood data available for this period</p>
      </div>
    )
  }

  // Format data for the chart
  const chartData = data.map(entry => ({
    date: new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    mood: entry.mood === 'HAPPY' ? 5 : entry.mood === 'NEUTRAL' ? 3 : entry.mood === 'SAD' ? 1 : entry.mood === 'STRESSED' ? 2 : entry.mood === 'TIRED' ? 2 : 3,
    stress: entry.stressLevel,
    motivation: entry.motivationLevel
  }))

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900 mb-2">{label}</p>
          <div className="space-y-1">
            <div className="flex items-center text-xs">
              <Heart className="h-3 w-3 text-secondary-500 mr-1" />
              <span className="text-gray-600">Mood:</span>
              <span className="ml-1 font-medium">{data.mood}/5</span>
            </div>
            <div className="flex items-center text-xs">
              <Brain className="h-3 w-3 text-warning-500 mr-1" />
              <span className="text-gray-600">Stress:</span>
              <span className="ml-1 font-medium">{data.stress}/10</span>
            </div>
            <div className="flex items-center text-xs">
              <div className="h-3 w-3 bg-success-500 rounded-full mr-1"></div>
              <span className="text-gray-600">Motivation:</span>
              <span className="ml-1 font-medium">{data.motivation}/10</span>
            </div>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 12 }}
            stroke="#6b7280"
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            stroke="#6b7280"
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{ fontSize: '12px' }}
            iconType="line"
          />
          <Line 
            type="monotone" 
            dataKey="mood" 
            stroke="#10b981" 
            strokeWidth={2}
            dot={{ fill: '#10b981', r: 4 }}
            name="Mood"
          />
          <Line 
            type="monotone" 
            dataKey="stress" 
            stroke="#f59e0b" 
            strokeWidth={2}
            dot={{ fill: '#f59e0b', r: 4 }}
            name="Stress"
          />
          <Line 
            type="monotone" 
            dataKey="motivation" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={{ fill: '#3b82f6', r: 4 }}
            name="Motivation"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MoodTrendChart
