import { NextResponse } from "next/server"

// This is a simplified model data structure with weights and biases
// In a real application, this would be the trained model parameters
export async function GET() {
  // Create a simple model with random weights and biases
  // In a real application, these would be the trained model parameters
  const numParameters = 14 // Number of parameters in our dataset

  // Create a matrix of weights (parameter interactions)
  const weights = Array(numParameters)
    .fill(0)
    .map(
      () =>
        Array(numParameters)
          .fill(0)
          .map(() => 0.5 + Math.random() * 0.5), // Random weights between 0.5 and 1.0
    )

  // Create biases
  const biases = Array(numParameters)
    .fill(0)
    .map(() => Math.random() * 0.2) // Small random biases

  return NextResponse.json({
    weights,
    biases,
  })
}
