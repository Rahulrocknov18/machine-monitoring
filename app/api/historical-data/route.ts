import { NextResponse } from "next/server"

// This is the data from the second attachment (the CSV snippet)
const historicalData = [
  { Time: "12-05-2022 02:05", Component: "Fuel", Parameter: "Water in Fuel", Value: 160.0 }, // Above upper limit
  { Time: "27-05-2022 06:25", Component: "Engine", Parameter: "Temperature", Value: 110.0 }, // Above upper limit
  { Time: "28-06-2022 01:17", Component: "Drive", Parameter: "Brake Control", Value: 0.5 }, // Below lower limit
  { Time: "09-06-2022 02:21", Component: "Drive", Parameter: "Pedal Sensor", Value: 3.9 },
  { Time: "01-06-2022 21:02", Component: "Misc", Parameter: "Exhaust Gas Temperature", Value: 260.0 }, // Close to upper limit
  { Time: "30-05-2022 09:02", Component: "Drive", Parameter: "Brake Control", Value: 2.0 },
  { Time: "08-05-2022 17:09", Component: "Engine", Parameter: "Oil Pressure", Value: 20.0 }, // Below lower limit
  { Time: "13-06-2022 09:02", Component: "Engine", Parameter: "Speed", Value: 1345.0 },
  { Time: "23-06-2022 11:02", Component: "Engine", Parameter: "Speed", Value: 1850.0 }, // Above upper limit
  { Time: "03-06-2022 19:01", Component: "Drive", Parameter: "Pedal Sensor", Value: 3.9 },
  { Time: "22-05-2022 11:05", Component: "Engine", Parameter: "Speed", Value: 1590.0 },
  { Time: "28-05-2022 20:46", Component: "Misc", Parameter: "Hydraulic Pump Rate", Value: 130.0 }, // Above upper limit
  { Time: "02-05-2022 15:33", Component: "Fuel", Parameter: "Temperature", Value: 5.0 }, // Above upper limit
  { Time: "20-05-2022 08:34", Component: "Drive", Parameter: "Pedal Sensor", Value: 4.6 },
  { Time: "17-06-2022 05:25", Component: "Drive", Parameter: "Brake Control", Value: 2.0 },
  { Time: "28-05-2022 10:16", Component: "Misc", Parameter: "Air Filter Pressure", Value: 18.0 }, // Below lower limit
  { Time: "12-05-2022 04:55", Component: "Misc", Parameter: "Air Filter Pressure", Value: 36.0 },
  { Time: "09-05-2022 09:14", Component: "Engine", Parameter: "Speed", Value: 1800.0 },
  { Time: "18-06-2022 12:26", Component: "Misc", Parameter: "System Voltage", Value: 16.0 }, // Above upper limit
  { Time: "06-06-2022 11:23", Component: "Fuel", Parameter: "Water in Fuel", Value: 144.0 },
]

export async function GET() {
  return NextResponse.json(historicalData)
}
