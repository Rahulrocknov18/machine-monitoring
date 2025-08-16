"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/use-toast"
import { Play, Download, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from "@/components/ui/chart"

// Mock data for models
const mockModels = [
  {
    id: "model-1",
    name: "LSTM Failure Prediction v1",
    type: "LSTM",
    accuracy: 0.92,
    created: "2025-04-01T10:30:00Z",
    status: "active",
  },
  {
    id: "model-2",
    name: "Component Interaction Model",
    type: "Neural Network",
    accuracy: 0.87,
    created: "2025-03-15T14:20:00Z",
    status: "inactive",
  },
  {
    id: "model-3",
    name: "Threshold Optimization Model",
    type: "Random Forest",
    accuracy: 0.89,
    created: "2025-02-28T09:45:00Z",
    status: "inactive",
  },
]

// Mock performance metrics data
const performanceData = [
  { epoch: 1, loss: 0.25, accuracy: 0.65 },
  { epoch: 2, loss: 0.2, accuracy: 0.72 },
  { epoch: 3, loss: 0.15, accuracy: 0.78 },
  { epoch: 4, loss: 0.12, accuracy: 0.83 },
  { epoch: 5, loss: 0.1, accuracy: 0.87 },
  { epoch: 6, loss: 0.08, accuracy: 0.9 },
  { epoch: 7, loss: 0.07, accuracy: 0.92 },
]

export default function ModelsPage() {
  const router = useRouter()
  const [models, setModels] = useState(mockModels)
  const [activeModel, setActiveModel] = useState(mockModels[0])

  const handleActivateModel = (modelId: string) => {
    setModels(
      models.map((model) => ({
        ...model,
        status: model.id === modelId ? "active" : "inactive",
      })),
    )

    const model = models.find((m) => m.id === modelId)
    if (model) {
      setActiveModel(model)
      toast({
        title: "Model activated",
        description: `${model.name} is now the active model`,
      })
    }
  }

  const handleDeleteModel = (modelId: string) => {
    const model = models.find((m) => m.id === modelId)

    if (model?.status === "active") {
      toast({
        title: "Cannot delete active model",
        description: "Please activate another model before deleting this one",
        variant: "destructive",
      })
      return
    }

    setModels(models.filter((model) => model.id !== modelId))

    toast({
      title: "Model deleted",
      description: `Model has been deleted successfully`,
    })
  }

  const handleTrainNewModel = () => {
    toast({
      title: "Redirecting to model training",
      description: "You'll be able to configure and train a new model.",
    })
    router.push("/models/train")
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">ML Models</h1>
          <p className="text-muted-foreground">Manage and train machine learning models</p>
        </div>
        <Button onClick={handleTrainNewModel}>Train New Model</Button>
      </div>

      <Tabs defaultValue="models">
        <TabsList>
          <TabsTrigger value="models">Models</TabsTrigger>
          <TabsTrigger value="active">Active Model</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Models</CardTitle>
              <CardDescription>Manage your trained machine learning models</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Accuracy</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {models.map((model) => (
                    <TableRow key={model.id}>
                      <TableCell className="font-medium">{model.name}</TableCell>
                      <TableCell>{model.type}</TableCell>
                      <TableCell>{(model.accuracy * 100).toFixed(1)}%</TableCell>
                      <TableCell>{new Date(model.created).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={model.status === "active" ? "default" : "outline"}>
                          {model.status === "active" ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {model.status !== "active" && (
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleActivateModel(model.id)}
                              title="Activate Model"
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          )}
                          <Button variant="outline" size="icon" title="Download Model">
                            <Download className="h-4 w-4" />
                          </Button>
                          {model.status !== "active" && (
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleDeleteModel(model.id)}
                              title="Delete Model"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Model: {activeModel.name}</CardTitle>
              <CardDescription>Details and performance of the currently active model</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Model Type</h3>
                  <p>{activeModel.type}</p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Accuracy</h3>
                  <p>{(activeModel.accuracy * 100).toFixed(1)}%</p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Created</h3>
                  <p>{new Date(activeModel.created).toLocaleString()}</p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-medium">Model Architecture</h3>
                <Card>
                  <CardContent className="p-4">
                    <pre className="text-xs overflow-auto">
                      {`{
  "type": "LSTM",
  "layers": [
    {"type": "LSTM", "units": 50, "return_sequences": true},
    {"type": "Dropout", "rate": 0.2},
    {"type": "LSTM", "units": 50, "return_sequences": false},
    {"type": "Dropout", "rate": 0.2},
    {"type": "Dense", "units": 1}
  ],
  "optimizer": "adam",
  "loss": "mse"
}`}
                    </pre>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-medium">Performance Metrics</h3>
                <Card>
                  <CardContent className="p-4">
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={performanceData}>
                          <XAxis dataKey="epoch" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                          <Line type="monotone" dataKey="loss" stroke="#ef4444" name="Loss" />
                          <Line type="monotone" dataKey="accuracy" stroke="#3b82f6" name="Accuracy" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
