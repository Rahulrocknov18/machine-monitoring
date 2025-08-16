// Dashboard data types
export interface DashboardData {
  daysUntilFailure: number
  daysUntilFailureChange: number
  failureRisk: string
  failureRiskChange: string
  componentsMonitored: number
  activeAlerts: number
  alertsChange: number
  failureProbabilityData: FailureProbabilityData[]
  componentInteractions: ComponentInteraction[]
  components: Component[]
  failurePredictions: FailurePrediction[]
  alerts: Alert[]
}

export interface FailureProbabilityData {
  day: string
  probability: number
}

export interface ComponentInteraction {
  name: string
  value: number
}

export interface Component {
  id: string
  name: string
  health: number
  parameters: Parameter[]
  lastMaintenance?: string
  nextMaintenance?: string
}

export interface Parameter {
  id: string
  name: string
  value: number
  minValue: number
  maxValue: number
  threshold: number
  status: string
}

export interface FailurePrediction {
  component: string
  daysUntilFailure: number
}

export interface Alert {
  id: string
  component: string
  parameter: string
  value: number
  threshold?: string
  severity: string
  status: string
  time: string
}

// Component data types
export interface ComponentData {
  component: string
  parameter: string
  value: number
  timestamp: string
}

export interface PredictionData {
  component: string
  parameter: string
  value: number
  timestamp: string
}

export interface ThresholdData {
  component: string
  parameter: string
  lowerLimit: number
  upperLimit: number
  failureProbability: string
}

export interface ModelData {
  weights: number[][]
  biases: number[]
}
