import { AlertTriangle, Shield, Heart, Clock, Target } from 'lucide-react'

const BurnoutAlert = ({ burnout }) => {
  const getAlertColor = (level) => {
    switch (level) {
      case 'HIGH':
        return 'alert-danger'
      case 'MODERATE':
        return 'alert-warning'
      default:
        return 'alert-info'
    }
  }

  const getAlertIcon = (level) => {
    switch (level) {
      case 'HIGH':
        return <AlertTriangle className="h-5 w-5 text-accent-600" />
      case 'MODERATE':
        return <Shield className="h-5 w-5 text-warning-600" />
      default:
        return <Heart className="h-5 w-5 text-primary-600" />
    }
  }

  const getActionText = (level) => {
    switch (level) {
      case 'HIGH':
        return 'Immediate rest recommended'
      case 'MODERATE':
        return 'Consider reducing workload'
      default:
        return 'Keep up the good work!'
    }
  }

  const getTopSuggestions = (suggestions) => {
    return suggestions.slice(0, 3)
  }

  return (
    <div className={`alert ${getAlertColor(burnout.level)}`}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          {getAlertIcon(burnout.level)}
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium">
            Burnout Risk: {burnout.level} (Score: {burnout.score}/100)
          </h3>
          <div className="mt-2 text-sm">
            <p className="mb-2">
              <span className="font-medium">Status:</span> {getActionText(burnout.level)}
            </p>
            
            {burnout.reasons && burnout.reasons.length > 0 && (
              <div className="mb-2">
                <p className="font-medium mb-1">Contributing factors:</p>
                <ul className="list-disc list-inside space-y-1">
                  {burnout.reasons.map((reason, index) => (
                    <li key={index} className="text-xs">{reason}</li>
                  ))}
                </ul>
              </div>
            )}

            {burnout.suggestions && burnout.suggestions.length > 0 && (
              <div>
                <p className="font-medium mb-1">Recommendations:</p>
                <ul className="list-disc list-inside space-y-1">
                  {getTopSuggestions(burnout.suggestions).map((suggestion, index) => (
                    <li key={index} className="text-xs">{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BurnoutAlert
