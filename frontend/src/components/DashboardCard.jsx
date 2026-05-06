import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

const DashboardCard = ({ title, value, icon: Icon, color, trend, subtitle }) => {
  const getColorClasses = (color) => {
    switch (color) {
      case 'primary':
        return 'bg-primary-500 text-white'
      case 'secondary':
        return 'bg-secondary-500 text-white'
      case 'success':
        return 'bg-success-500 text-white'
      case 'warning':
        return 'bg-warning-500 text-white'
      case 'accent':
        return 'bg-accent-500 text-white'
      default:
        return 'bg-gray-500 text-white'
    }
  }

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-success-500" />
      case 'down':
        return <TrendingDown className="h-4 w-4 text-accent-500" />
      default:
        return <Minus className="h-4 w-4 text-gray-400" />
    }
  }

  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <div className="flex items-center mt-2">
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {trend && (
              <div className="ml-2">
                {getTrendIcon(trend)}
              </div>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${getColorClasses(color)}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  )
}

export default DashboardCard
