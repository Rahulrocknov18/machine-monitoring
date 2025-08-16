"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"

export default function NewPredictionPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Basic configuration state
  const [predictionDays, setPredictionDays] = useState(365)
  const [useHistoricalData, setUseHistoricalData] = useState(true)
  const [confidenceThreshold, setConfidenceThreshold] = useState(85)

  // Advanced configuration state
  const [lstmLayers, setLstmLayers] = useState(2)
  const [dropoutRate, setDropoutRate] = useState(0.2)
  const [timeSteps, setTimeSteps] = useState(24)
  const [useCrossCorrelation, setUseCrossCorrelation] = useState(true)

  // Data selection state
  const [engineData, setEngineData] = useState(true)
  const [driveData, setDriveData] = useState(true)
  const [fuelData, setFuelData] = useState(true)
  const [miscData, setMiscData] = useState(true)
  const [dataStartDate, setDataStartDate] = useState("09/04/2024")
  const [dataEndDate, setDataEndDate] = useState("09/04/2025")

  const handleSubmit = async () => {
    setIsSubmitting(true)

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000))

      toast({
        title: "Prediction started",
        description: "Your prediction model is now running. This may take a few minutes.",
      })

      router.push("/")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start prediction. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Run New Prediction</h1>
          <p className="text-muted-foreground">Configure and run a new failure prediction model.</p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>

      <Tabs defaultValue="basic">
        <TabsList>
          <TabsTrigger value="basic">Basic Configuration</TabsTrigger>
          <TabsTrigger value="advanced">Advanced Options</TabsTrigger>
          <TabsTrigger value="data">Data Selection</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card>
            <CardHeader>
              <CardTitle>Basic Prediction Settings</CardTitle>
              <CardDescription>Configure the basic parameters for your prediction model</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Prediction Timeframe (days)</Label>
                  <span>{predictionDays}</span>
                </div>
                <Slider
                  value={[predictionDays]}
                  min={30}
                  max={365}
                  step={1}
                  onValueChange={(value) => setPredictionDays(value[0])}
                />
              </div>

              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="use-historical">Use Historical Data</Label>
                <Switch id="use-historical" checked={useHistoricalData} onCheckedChange={setUseHistoricalData} />
              </div>
              <p className="text-sm text-muted-foreground">
                Include historical data from previous runs to improve prediction accuracy
              </p>

              <div className="space-y-2">
                <Label htmlFor="confidence">Confidence Threshold (%)</Label>
                <Input
                  id="confidence"
                  type="number"
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                  min={0}
                  max={100}
                />
                <p className="text-sm text-muted-foreground">
                  Minimum confidence level required for failure predictions
                </p>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => {
                    setPredictionDays(365)
                    setUseHistoricalData(true)
                    setConfidenceThreshold(85)
                  }}
                >
                  Reset to Defaults
                </Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting ? "Processing..." : "Run Prediction"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced">
          <Card>
            <CardHeader>
              <CardTitle>Advanced Model Configuration</CardTitle>
              <CardDescription>Fine-tune the machine learning model parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="lstm-layers">LSTM Layers</Label>
                <Input
                  id="lstm-layers"
                  type="number"
                  value={lstmLayers}
                  onChange={(e) => setLstmLayers(Number(e.target.value))}
                  min={1}
                  max={5}
                />
                <p className="text-sm text-muted-foreground">Number of LSTM layers in the neural network</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Dropout Rate</Label>
                  <span>{dropoutRate.toFixed(2)}</span>
                </div>
                <Slider
                  value={[dropoutRate * 100]}
                  min={0}
                  max={50}
                  step={1}
                  onValueChange={(value) => setDropoutRate(value[0] / 100)}
                />
                <p className="text-sm text-muted-foreground">Dropout rate to prevent overfitting</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="time-steps">Time Steps</Label>
                <Input
                  id="time-steps"
                  type="number"
                  value={timeSteps}
                  onChange={(e) => setTimeSteps(Number(e.target.value))}
                  min={1}
                  max={100}
                />
                <p className="text-sm text-muted-foreground">Number of time steps to consider for each prediction</p>
              </div>

              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="cross-correlation">Use Cross-Correlation</Label>
                <Switch id="cross-correlation" checked={useCrossCorrelation} onCheckedChange={setUseCrossCorrelation} />
              </div>
              <p className="text-sm text-muted-foreground">
                Calculate cross-correlation between parameters to improve predictions
              </p>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => {
                    setLstmLayers(2)
                    setDropoutRate(0.2)
                    setTimeSteps(24)
                    setUseCrossCorrelation(true)
                  }}
                >
                  Reset to Defaults
                </Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting ? "Processing..." : "Run Prediction"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data">
          <Card>
            <CardHeader>
              <CardTitle>Data Selection</CardTitle>
              <CardDescription>Choose which data sources to include in your prediction model</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="engine-data">Engine Data</Label>
                  <Switch id="engine-data" checked={engineData} onCheckedChange={setEngineData} />
                </div>

                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="drive-data">Drive Data</Label>
                  <Switch id="drive-data" checked={driveData} onCheckedChange={setDriveData} />
                </div>

                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="fuel-data">Fuel Data</Label>
                  <Switch id="fuel-data" checked={fuelData} onCheckedChange={setFuelData} />
                </div>

                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="misc-data">Misc Data</Label>
                  <Switch id="misc-data" checked={miscData} onCheckedChange={setMiscData} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="start-date">Data Start Date</Label>
                <Input
                  id="start-date"
                  type="text"
                  value={dataStartDate}
                  onChange={(e) => setDataStartDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end-date">Data End Date</Label>
                <Input id="end-date" type="text" value={dataEndDate} onChange={(e) => setDataEndDate(e.target.value)} />
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => {
                    setEngineData(true)
                    setDriveData(true)
                    setFuelData(true)
                    setMiscData(true)
                    setDataStartDate("09/04/2024")
                    setDataEndDate("09/04/2025")
                  }}
                >
                  Reset to Defaults
                </Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting ? "Processing..." : "Run Prediction"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
