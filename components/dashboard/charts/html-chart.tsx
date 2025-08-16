"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function HTMLChart() {
  // Sample data
  const data = [50, 100, 150, 120, 200, 180, 250]
  const maxValue = Math.max(...data)

  return (
    <Card>
      <CardHeader>
        <CardTitle>HTML/CSS Chart</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative h-[300px] p-10">
          {/* Chart container */}
          <div className="absolute inset-0 flex flex-col p-10">
            {/* Y-axis */}
            <div className="absolute left-10 top-10 bottom-10 w-[1px] bg-gray-300">
              {/* Y-axis labels */}
              {[0, 50, 100, 150, 200, 250].map((value) => (
                <div
                  key={`y-${value}`}
                  className="absolute transform -translate-y-1/2"
                  style={{
                    left: "-25px",
                    top: `${100 - (value / maxValue) * 100}%`,
                  }}
                >
                  <span className="text-xs text-gray-500">{value}</span>
                </div>
              ))}
            </div>

            {/* X-axis */}
            <div className="absolute left-10 right-10 bottom-10 h-[1px] bg-gray-300"></div>

            {/* Bars container */}
            <div className="absolute left-10 right-10 top-10 bottom-10 flex items-end justify-around">
              {data.map((value, index) => (
                <div key={index} className="flex flex-col items-center">
                  {/* Bar */}
                  <div
                    className="w-8 bg-blue-500 mb-2"
                    style={{
                      height: `${(value / maxValue) * 100}%`,
                    }}
                  ></div>

                  {/* X-axis label */}
                  <div className="text-xs text-gray-500 mt-2">Item {index + 1}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
