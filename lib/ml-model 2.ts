import type { ComponentData, PredictionData, ThresholdData, ModelData } from "./types"

// Normalize data between 0 and 1
function normalizeData(data: number[], min?: number, max?: number): { normalized: number[]; min: number; max: number } {
  const dataMin = min !== undefined ? min : Math.min(...data)
  const dataMax = max !== undefined ? max : Math.max(...data)
  const range = dataMax - dataMin

  // Avoid division by zero
  if (range === 0) {
    return {
      normalized: data.map(() => 0.5),
      min: dataMin,
      max: dataMax,
    }
  }

  return {
    normalized: data.map((value) => (value - dataMin) / range),
    min: dataMin,
    max: dataMax,
  }
}

// Denormalize data back to original scale
function denormalizeData(normalizedData: number[], min: number, max: number): number[] {
  const range = max - min
  return normalizedData.map((value) => value * range + min)
}

// Calculate cross-correlation between two time series
function calculateCrossCorrelation(ts1: number[], ts2: number[]): number {
  // Simple implementation of cross-correlation
  const mean1 = ts1.reduce((sum, val) => sum + val, 0) / ts1.length
  const mean2 = ts2.reduce((sum, val) => sum + val, 0) / ts2.length

  const normalized1 = ts1.map((val) => val - mean1)
  const normalized2 = ts2.map((val) => val - mean2)

  let correlation = 0
  for (let i = 0; i < normalized1.length; i++) {
    correlation += normalized1[i] * normalized2[i]
  }

  // Normalize by length
  correlation /= normalized1.length

  return Math.abs(correlation)
}

// Create effect matrix based on cross-correlations
function createEffectMatrix(data: Record<string, number[]>): number[][] {
  const parameters = Object.keys(data)
  const matrix = Array(parameters.length)
    .fill(0)
    .map(() => Array(parameters.length).fill(0))

  for (let i = 0; i < parameters.length; i++) {
    for (let j = 0; j < parameters.length; j++) {
      if (i !== j) {
        matrix[i][j] = calculateCrossCorrelation(data[parameters[i]], data[parameters[j]])
      }
    }
  }

  // Normalize matrix
  const maxValue = Math.max(...matrix.flat())
  if (maxValue > 0) {
    for (let i = 0; i < parameters.length; i++) {
      for (let j = 0; j < parameters.length; j++) {
        matrix[i][j] /= maxValue
      }
    }
  }

  return matrix
}

// Simplified LSTM prediction (using weighted average for simplicity)
function predictNextValues(
  historicalData: Record<string, number[]>,
  effectMatrix: number[][],
  modelData: ModelData,
): number[] {
  const parameters = Object.keys(historicalData)
  const lastValues = parameters.map((param) => {
    const values = historicalData[param]
    return values[values.length - 1]
  })

  // Apply effect matrix and model weights
  const predictions = Array(parameters.length).fill(0)

  for (let i = 0; i < parameters.length; i++) {
    let weightedSum = 0
    for (let j = 0; j < parameters.length; j++) {
      weightedSum += lastValues[j] * effectMatrix[i][j] * modelData.weights[i][j]
    }
    predictions[i] = weightedSum + modelData.biases[i]
  }

  return predictions
}

// Check if a value is outside thresholds
function isOutsideThresholds(value: number, lowerLimit: number, upperLimit: number): boolean {
  return value < lowerLimit || value > upperLimit
}

// Calculate failure probability based on threshold violations
function calculateFailureProbability(
  predictions: PredictionData[],
  thresholds: ThresholdData[],
  daysAhead: number,
): number {
  let probability = 0

  for (const prediction of predictions) {
    const threshold = thresholds.find(
      (t) => t.component === prediction.component && t.parameter === prediction.parameter,
    )

    if (threshold) {
      if (isOutsideThresholds(prediction.value, threshold.lowerLimit, threshold.upperLimit)) {
        // Convert string probability to numeric value
        const probWeight = { High: 0.05, Medium: 0.03, Low: 0.01 }[threshold.failureProbability] || 0.01

        // Increase probability based on how far in the future and severity
        probability += 0.1 * probWeight * (1 + daysAhead / 10)
      }
    }
  }

  // Cap at 1.0
  return Math.min(probability, 1.0)
}

// Estimate days until failure
function estimateDaysToFailure(
  historicalData: ComponentData[],
  thresholds: ThresholdData[],
  modelData: ModelData,
): { daysToFailure: number | null; predictions: PredictionData[] } {
  // Organize data by parameter
  const parameterData: Record<string, { values: number[]; component: string; parameter: string }> = {}

  for (const item of historicalData) {
    const key = `${item.component}_${item.parameter}`
    if (!parameterData[key]) {
      parameterData[key] = {
        values: [],
        component: item.component,
        parameter: item.parameter,
      }
    }
    parameterData[key].values.push(item.value)
  }

  // Normalize data
  const normalizedData: Record<string, number[]> = {}
  const normalizationParams: Record<string, { min: number; max: number }> = {}

  for (const key in parameterData) {
    const { normalized, min, max } = normalizeData(parameterData[key].values)
    normalizedData[key] = normalized
    normalizationParams[key] = { min, max }
  }

  // Create effect matrix
  const effectMatrix = createEffectMatrix(normalizedData)

  // Generate predictions for the next 30 days
  const allPredictions: PredictionData[] = []
  const maxDays = 30
  let failureProbability = 0
  let daysToFailure: number | null = null

  // Current normalized values (last values)
  const currentValues: Record<string, number[]> = {}
  for (const key in normalizedData) {
    currentValues[key] = [...normalizedData[key].slice(-5)] // Use last 5 values
  }

  // Predict day by day
  for (let day = 1; day <= maxDays; day++) {
    const keys = Object.keys(currentValues)
    const flattenedValues = keys.map((key) => currentValues[key][currentValues[key].length - 1])

    // Predict next values
    const nextPredictions = predictNextValues(currentValues, effectMatrix, modelData)

    // Update current values with new predictions
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i]
      currentValues[key].push(nextPredictions[i])
      // Keep only the last 5 values
      if (currentValues[key].length > 5) {
        currentValues[key].shift()
      }
    }

    // Denormalize predictions and create prediction objects
    const dayPredictions: PredictionData[] = []
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i]
      const [component, parameter] = key.split("_")
      const { min, max } = normalizationParams[key]

      const denormalizedValue = nextPredictions[i] * (max - min) + min

      dayPredictions.push({
        component,
        parameter,
        value: denormalizedValue,
        timestamp: new Date(Date.now() + day * 24 * 60 * 60 * 1000).toISOString(),
      })
    }

    // Add to all predictions
    allPredictions.push(...dayPredictions)

    // Calculate failure probability for this day
    const dayProbability = calculateFailureProbability(dayPredictions, thresholds, day)

    // If we reach a high probability and haven't set days to failure yet
    if (dayProbability >= 0.7 && daysToFailure === null) {
      daysToFailure = day
      failureProbability = dayProbability
    }
  }

  // If we never reached high probability
  if (daysToFailure === null) {
    // Use the last day's probability
    const lastDayPredictions = allPredictions.filter(
      (p) => p.timestamp === allPredictions[allPredictions.length - 1].timestamp,
    )
    failureProbability = calculateFailureProbability(lastDayPredictions, thresholds, maxDays)
  }

  return {
    daysToFailure,
    predictions: allPredictions,
  }
}

// Main function to run the model
export async function runModel(
  historicalData: ComponentData[],
  thresholds: ThresholdData[],
  modelData: ModelData,
): Promise<{
  predictions: PredictionData[]
  failureProbability: number
  daysToFailure: number | null
}> {
  try {
    // Sort historical data by timestamp
    const sortedData = [...historicalData].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    )

    // Estimate days to failure and get predictions
    const { daysToFailure, predictions } = estimateDaysToFailure(sortedData, thresholds, modelData)

    // Calculate overall failure probability
    let failureProbability = 0.1 // Base probability

    if (daysToFailure !== null) {
      // Higher probability if failure is predicted
      failureProbability = Math.min(0.3 + (30 - daysToFailure) / 30, 1.0)
    }

    return {
      predictions,
      failureProbability,
      daysToFailure,
    }
  } catch (error) {
    console.error("Error in ML model:", error)
    // Return default values in case of error
    return {
      predictions: [],
      failureProbability: 0,
      daysToFailure: null,
    }
  }
}
