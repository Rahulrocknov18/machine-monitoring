"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"

export default function TrainModelPage() {
  const router = useRouter()
  const [isTraining, setIsTraining] = useState(false)

  // Model configuration state
  const [modelType, setModelType] = useState("lstm")
  const [epochs, setEpochs] = useState(50)
  const [batchSize, setBatchSize] = useState(32)
  const [learningRate, setLearningRate] = useState(0.001)
  const [dropoutRate, setDropoutRate] = useState(0.2)
  const [lstmLayers, setLstmLayers] = useState(2)
  const [lstmUnits, setLstmUnits] = useState(50)
  const [useCrossValidation, setUseCrossValidation] = useState(true)
  const [validationSplit, setValidationSplit] = useState(0.2)
  const [modelName, setModelName] = useState("New Failure Prediction Model")
  const [modelDescription, setModelDescription] = useState("LSTM-based model for predicting component failures")

  // Data selection state
  const [engineData, setEngineData] = useState(true)
  const [driveData, setDriveData] = useState(true)
  const [fuelData, setFuelData] = useState(true)
  const [miscData, setMiscData] = useState(true)
  const [dataStartDate, setDataStartDate] = useState("09/04/2024")
  const [dataEndDate, setDataEndDate] = useState("09/04/2025")

  const handleTrainModel = async () => {
    setIsTraining(true)

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 3000))

      toast({
        title: "Model training started",
        description: "Your model is now training. This may take several minutes.",
      })

      router.push("/models")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start model training. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsTraining(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Train New Model</h1>
          <p className="text-muted-foreground">Configure and train a new machine learning model</p>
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
              <CardTitle>Basic Model Settings</CardTitle>
              <CardDescription>Configure the basic parameters for your model</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="model-name">Model Name</Label>
                <Input
                  id="model-name"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="Enter a name for your model"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model-description">Model Description</Label>
                <Textarea
                  id="model-description"
                  value={modelDescription}
                  onChange={(e) => setModelDescription(e.target.value)}
                  placeholder="Enter a description for your model"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model-type">Model Type</Label>
                <Select value={modelType} onValueChange={setModelType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select model type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lstm">LSTM (Long Short-Term Memory)</SelectItem>
                    <SelectItem value="gru">GRU (Gated Recurrent Unit)</SelectItem>
                    <SelectItem value="cnn">CNN (Convolutional Neural Network)</SelectItem>
                    <SelectItem value="transformer">Transformer</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  LSTM models are recommended for time-series prediction tasks
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Number of Epochs</Label>
                  <span>{epochs}</span>
                </div>
                <Slider value={[epochs]} min={10} max={200} step={10} onValueChange={(value) => setEpochs(value[0])} />
                <p className="text-sm text-muted-foreground">Number of complete passes through the training dataset</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Batch Size</Label>
                  <span>{batchSize}</span>
                </div>
                <Slider
                  value={[batchSize]}
                  min={8}
                  max={128}
                  step={8}
                  onValueChange={(value) => setBatchSize(value[0])}
                />
                <p className="text-sm text-muted-foreground">Number of samples processed before model update</p>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => {
                    setModelType("lstm")
                    setEpochs(50)
                    setBatchSize(32)
                  }}
                >
                  Reset to Defaults
                </Button>
                <Button onClick={handleTrainModel} disabled={isTraining}>
                  {isTraining ? "Starting Training..." : "Train Model"}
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
                <div className="flex justify-between">
                  <Label>Learning Rate</Label>
                  <span>{learningRate}</span>
                </div>
                <Slider
                  value={[learningRate * 1000]}
                  min={0.1}
                  max={10}
                  step={0.1}
                  onValueChange={(value) => setLearningRate(value[0] / 1000)}
                />
                <p className="text-sm text-muted-foreground">
                  Step size for gradient descent optimization (smaller values are more stable but slower)
                </p>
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
                  step={5}
                  onValueChange={(value) => setDropoutRate(value[0] / 100)}
                />
                <p className="text-sm text-muted-foreground">Dropout rate to prevent overfitting</p>
              </div>

              {(modelType === "lstm" || modelType === "gru") && (
                <>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Number of Layers</Label>
                      <span>{lstmLayers}</span>
                    </div>
                    <Slider
                      value={[lstmLayers]}
                      min={1}
                      max={5}
                      step={1}
                      onValueChange={(value) => setLstmLayers(value[0])}
                    />
                    <p className="text-sm text-muted-foreground">Number of recurrent layers in the neural network</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Units per Layer</Label>
                      <span>{lstmUnits}</span>
                    </div>
                    <Slider
                      value={[lstmUnits]}
                      min={10}
                      max={200}
                      step={10}
                      onValueChange={(value) => setLstmUnits(value[0])}
                    />
                    <p className="text-sm text-muted-foreground">
                      Number of units in each recurrent layer (higher values increase model capacity)
                    </p>
                  </div>
                </>
              )}

              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="cross-validation">Use Cross-Validation</Label>
                <Switch id="cross-validation" checked={useCrossValidation} onCheckedChange={setUseCrossValidation} />
              </div>
              <p className="text-sm text-muted-foreground">
                Use cross-validation to evaluate model performance more robustly
              </p>

              {useCrossValidation && (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Validation Split</Label>
                    <span>{(validationSplit * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[validationSplit * 100]}
                    min={10}
                    max={30}
                    step={5}
                    onValueChange={(value) => setValidationSplit(value[0] / 100)}
                  />
                  <p className="text-sm text-muted-foreground">
                    Percentage of data to use for validation during training
                  </p>
                </div>
              )}

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => {
                    setLearningRate(0.001)
                    setDropoutRate(0.2)
                    setLstmLayers(2)
                    setLstmUnits(50)
                    setUseCrossValidation(true)
                    setValidationSplit(0.2)
                  }}
                >
                  Reset to Defaults
                </Button>
                <Button onClick={handleTrainModel} disabled={isTraining}>
                  {isTraining ? "Starting Training..." : "Train Model"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data">
          <Card>
            <CardHeader>
              <CardTitle>Data Selection</CardTitle>
              <CardDescription>Choose which data sources to include in your model training</CardDescription>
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
                <Button onClick={handleTrainModel} disabled={isTraining}>
                  {isTraining ? "Starting Training..." : "Train Model"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
