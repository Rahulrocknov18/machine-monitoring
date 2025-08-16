// This file serves as a central data store for component information
// to ensure consistency across the application

// Define types
export interface ComponentParameter {
  name: string
  value: number
  unit: string
  minValue: number
  maxValue: number
  threshold: number
  status: "Normal" | "Warning" | "Critical"
}

export interface Component {
  name: string
  health: number
  status: "Healthy" | "Warning" | "Critical"
  parameters: ComponentParameter[]
}

// Create a shared data store with complete parameter sets for each component
// IMPORTANT: These health values MUST be respected by all components
export const componentData: Component[] = [
  {
    name: "Engine",
    health: 85, // Engine health is 85%
    status: "Healthy",
    parameters: [
      {
        name: "Oil Pressure",
        value: 55,
        unit: "PSI",
        minValue: 50,
        maxValue: 100,
        threshold: 75,
        status: "Warning",
      },
      {
        name: "Temperature",
        value: 90,
        unit: "°C",
        minValue: 70,
        maxValue: 105,
        threshold: 87.5,
        status: "Normal",
      },
      {
        name: "Speed",
        value: 1600,
        unit: "RPM",
        minValue: 1188,
        maxValue: 1932,
        threshold: 1560,
        status: "Normal",
      },
      {
        name: "Vibration",
        value: 2.3,
        unit: "mm/s",
        minValue: 0.5,
        maxValue: 4.0,
        threshold: 3.0,
        status: "Normal",
      },
      {
        name: "Fuel Consumption",
        value: 12.5,
        unit: "L/h",
        minValue: 8.0,
        maxValue: 15.0,
        threshold: 13.0,
        status: "Normal",
      },
    ],
  },
  {
    name: "Drive",
    health: 88, // Drive health is 88%
    status: "Warning",
    parameters: [
      {
        name: "Brake Control",
        value: 2,
        unit: "V",
        minValue: 1.0,
        maxValue: 8.0,
        threshold: 4,
        status: "Warning",
      },
      {
        name: "Pedal Sensor",
        value: 4.8,
        unit: "V",
        minValue: 3.5,
        maxValue: 5.0,
        threshold: 4.5,
        status: "Normal",
      },
      {
        name: "Transmission Fluid",
        value: 75,
        unit: "°C",
        minValue: 60,
        maxValue: 90,
        threshold: 80,
        status: "Normal",
      },
      {
        name: "Differential Pressure",
        value: 3.2,
        unit: "bar",
        minValue: 2.0,
        maxValue: 5.0,
        threshold: 4.0,
        status: "Normal",
      },
      {
        name: "Clutch Wear",
        value: 65,
        unit: "%",
        minValue: 0,
        maxValue: 100,
        threshold: 75,
        status: "Normal",
      },
    ],
  },
  {
    name: "Fuel",
    health: 95, // Fuel health is 95%
    status: "Healthy",
    parameters: [
      {
        name: "Water in Fuel",
        value: 144,
        unit: "PPM",
        minValue: 70,
        maxValue: 150,
        threshold: 153.48,
        status: "Normal",
      },
      {
        name: "Level",
        value: 4,
        unit: "L",
        minValue: 1,
        maxValue: 10,
        threshold: 4.82,
        status: "Normal",
      },
      {
        name: "Temperature",
        value: 38,
        unit: "°C",
        minValue: 0,
        maxValue: 40,
        threshold: 35,
        status: "Warning",
      },
      {
        name: "Pressure",
        value: 3.5,
        unit: "bar",
        minValue: 2.0,
        maxValue: 5.0,
        threshold: 4.0,
        status: "Normal",
      },
      {
        name: "Flow Rate",
        value: 25,
        unit: "L/min",
        minValue: 15,
        maxValue: 35,
        threshold: 30,
        status: "Normal",
      },
    ],
  },
  {
    name: "Misc",
    health: 90, // Misc health is 90%
    status: "Healthy",
    parameters: [
      {
        name: "System Voltage",
        value: 13.5,
        unit: "V",
        minValue: 12,
        maxValue: 15,
        threshold: 13,
        status: "Normal",
      },
      {
        name: "Air Filter Pressure",
        value: 28,
        unit: "kPa",
        minValue: 25,
        maxValue: 40,
        threshold: 30,
        status: "Normal",
      },
      {
        name: "Cabin Temperature",
        value: 22,
        unit: "°C",
        minValue: 18,
        maxValue: 26,
        threshold: 24,
        status: "Normal",
      },
      {
        name: "Battery Health",
        value: 85,
        unit: "%",
        minValue: 60,
        maxValue: 100,
        threshold: 75,
        status: "Normal",
      },
      {
        name: "Coolant Level",
        value: 75,
        unit: "%",
        minValue: 50,
        maxValue: 100,
        threshold: 60,
        status: "Normal",
      },
    ],
  },
]

// Helper function to get all components
export function getAllComponents(): Component[] {
  // Return a deep copy to prevent accidental modifications
  return JSON.parse(JSON.stringify(componentData))
}

// Helper function to get a formatted threshold string
export function getThresholdString(parameter: ComponentParameter): string {
  return `${parameter.minValue}-${parameter.maxValue}`
}

// Helper function to get a parameter by component and parameter name
export function getParameter(componentName: string, parameterName: string): ComponentParameter | undefined {
  const component = componentData.find((c) => c.name === componentName)
  if (!component) return undefined

  return component.parameters.find((p) => p.name === parameterName)
}

// Helper function to get all parameters for a component
export function getComponentParameters(componentName: string): ComponentParameter[] {
  const component = componentData.find((c) => c.name === componentName)
  if (!component) return []

  return component.parameters
}

// Helper function to get a component by name
export function getComponent(componentName: string): Component | undefined {
  return componentData.find((c) => c.name === componentName)
}
