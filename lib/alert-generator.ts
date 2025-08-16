// Function to generate alerts from component data and thresholds
export function generateAlertsFromComponentData(componentData: any[], thresholds: any[]): any[] {
  if (!componentData || !Array.isArray(componentData) || !thresholds || !Array.isArray(thresholds)) {
    return []
  }

  const alerts: any[] = []
  let alertId = 1

  // Process each component data point
  componentData.forEach((item) => {
    const threshold = thresholds.find((t) => t.component === item.component && t.parameter === item.parameter)

    if (threshold) {
      let severity = "Low"
      const status = "New"
      let description = ""

      // Check if value is outside min/max limits (High severity)
      if (item.value < threshold.lowerLimit || item.value > threshold.upperLimit) {
        severity = "High"
        description = `Value ${item.value} is outside acceptable range (${threshold.lowerLimit} - ${threshold.upperLimit})`

        alerts.push({
          id: alertId++,
          component: item.component,
          parameter: item.parameter,
          value: item.value,
          threshold_min: threshold.lowerLimit,
          threshold_max: threshold.upperLimit,
          severity,
          status,
          description,
          timestamp: item.timestamp,
        })
      }
      // Check if value is approaching threshold (Medium severity)
      else if (
        // For upper thresholds (threshold is closer to upperLimit)
        (threshold.threshold > (threshold.lowerLimit + threshold.upperLimit) / 2 &&
          item.value > threshold.threshold * 0.9) ||
        // For lower thresholds (threshold is closer to lowerLimit)
        (threshold.threshold <= (threshold.lowerLimit + threshold.upperLimit) / 2 &&
          item.value < threshold.threshold * 1.1)
      ) {
        severity = "Medium"
        description = `Value ${item.value} is approaching critical threshold (${threshold.threshold})`

        alerts.push({
          id: alertId++,
          component: item.component,
          parameter: item.parameter,
          value: item.value,
          threshold_min: threshold.lowerLimit,
          threshold_max: threshold.upperLimit,
          severity,
          status,
          description,
          timestamp: item.timestamp,
        })
      }
      // Add low severity alerts for values that are within normal range but worth monitoring
      else if (threshold.failureProbability === "High") {
        // For high failure probability components, we want to monitor even normal values
        severity = "Low"
        description = `Value ${item.value} is within normal range but component has high failure probability`

        alerts.push({
          id: alertId++,
          component: item.component,
          parameter: item.parameter,
          value: item.value,
          threshold_min: threshold.lowerLimit,
          threshold_max: threshold.upperLimit,
          severity,
          status,
          description,
          timestamp: item.timestamp,
        })
      }
    }
  })

  // Sort alerts by severity (High, Medium, Low) and then by timestamp (newest first)
  return alerts.sort((a, b) => {
    const severityOrder = { High: 0, Medium: 1, Low: 2 }
    const severityComparison =
      severityOrder[a.severity as keyof typeof severityOrder] - severityOrder[b.severity as keyof typeof severityOrder]

    if (severityComparison !== 0) {
      return severityComparison
    }

    // If severity is the same, sort by timestamp (newest first)
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  })
}
