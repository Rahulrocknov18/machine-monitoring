import type { ComponentData, PredictionData, ThresholdData, ModelData } from "./types"
import { runModel } from "./ml-model"

// Parse the CSV data
const parseCSV = (csvText: string): any[] => {
  const lines = csvText.trim().split("\n")
  const headers = lines[0].split(",")

  return lines.slice(1).map((line) => {
    const values = line.split(",")
    const obj: any = {}

    headers.forEach((header, index) => {
      obj[header.trim()] = values[index] ? values[index].trim() : ""
    })

    return obj
  })
}

// Load the threshold data
const loadThresholds = async (): Promise<ThresholdData[]> => {
  const response = await fetch("/api/thresholds")
  const data = await response.json()

  return data.map((item: any) => ({
    component: item.Component,
    parameter: item.Parameter,
    lowerLimit: Number.parseFloat(item["Threshold Lower limit"]),
    upperLimit: Number.parseFloat(item["Treshold Upper Limit"]),
    failureProbability: item["Probability of Failure"],
  }))
}

// Load the historical data
const loadHistoricalData = async (): Promise<ComponentData[]> => {
  const response = await fetch("/api/historical-data")
  const data = await response.json()

  return data.map((item: any) => ({
    component: item.Component,
    parameter: item.Parameter,
    value: Number.parseFloat(item.Value),
    timestamp: item.Time,
  }))
}

// Generate predictions using the ML model
const generatePredictions = async (
  historicalData: ComponentData[],
  thresholds: ThresholdData[],
  modelData: ModelData,
): Promise<{
  predictions: PredictionData[]
  failureProbability: number
  daysToFailure: number | null
}> => {
  // Run the model to get predictions
  const { predictions, failureProbability, daysToFailure } = await runModel(historicalData, thresholds, modelData)

  return {
    predictions,
    failureProbability,
    daysToFailure,
  }
}

// Fetch the latest data, predictions, and model results
export const fetchLatestData = async () => {
  try {
    // Load thresholds and historical data
    const thresholds = await loadThresholds()
    const historicalData = await loadHistoricalData()

    // Load model data (weights and biases)
    const modelResponse = await fetch("/api/model-data")
    const modelData = await modelResponse.json()

    // Generate predictions
    const { predictions, failureProbability, daysToFailure } = await generatePredictions(
      historicalData,
      thresholds,
      modelData,
    )

    return {
      data: historicalData,
      predictions,
      thresholds,
      failureProbability,
      daysToFailure,
    }
  } catch (error) {
    console.error("Error in fetchLatestData:", error)
    throw error
  }
}

// Fetch predictions only
export const fetchPredictions = async () => {
  const response = await fetch("/api/predictions")
  const data = await response.json()

  return data.map((item: any) => ({
    component: item.component,
    parameter: item.parameter,
    value: Number.parseFloat(item.value),
    timestamp: item.timestamp,
  }))
}
