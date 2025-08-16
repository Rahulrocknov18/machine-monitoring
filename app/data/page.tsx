"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/use-toast"
import { uploadCSV, exportData, fetchComponentData } from "@/lib/api"
import { Download, Upload, FileUp } from "lucide-react"
import { useRouter } from "next/navigation"

export default function DataPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [componentData, setComponentData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadSuccess, setUploadSuccess] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchComponentData()
        setComponentData(data)
      } catch (error) {
        console.error("Failed to load component data:", error)
        toast({
          title: "Error",
          description: "Failed to load component data",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [uploadSuccess])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please select a CSV file to upload",
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const result = await uploadCSV(file)
      toast({
        title: "Upload successful",
        description: `Processed ${result.rowsProcessed} rows of data`,
      })
      setFile(null)
      setUploadSuccess((prev) => !prev) // Toggle to trigger useEffect

      // Refresh data
      const data = await fetchComponentData()
      setComponentData(data)
    } catch (error) {
      console.error("Upload failed:", error)
      toast({
        title: "Upload failed",
        description: "Failed to upload CSV file",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleExport = async (type: string) => {
    setExporting(true)

    try {
      await exportData(type)
      toast({
        title: "Export successful",
        description: `${type} data exported successfully`,
      })
    } catch (error) {
      console.error("Export failed:", error)
      toast({
        title: "Export failed",
        description: `Failed to export ${type} data`,
        variant: "destructive",
      })
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Data Management</h1>
        <p className="text-muted-foreground">Import, export, and manage your machine data</p>
      </div>

      <Tabs defaultValue="import">
        <TabsList>
          <TabsTrigger value="import">Import Data</TabsTrigger>
          <TabsTrigger value="export">Export Data</TabsTrigger>
          <TabsTrigger value="view">View Data</TabsTrigger>
        </TabsList>

        <TabsContent value="import" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Import CSV Data</CardTitle>
              <CardDescription>Upload CSV files to import component data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="csv-file">CSV File</Label>
                <Input id="csv-file" type="file" accept=".csv" onChange={handleFileChange} />
              </div>
              <div>
                {file && (
                  <p className="text-sm text-muted-foreground">
                    Selected file: {file.name} ({(file.size / 1024).toFixed(2)} KB)
                  </p>
                )}
              </div>
              <Button onClick={handleUpload} disabled={!file || uploading}>
                <Upload className="mr-2 h-4 w-4" />
                {uploading ? "Uploading..." : "Upload CSV"}
              </Button>

              <div className="mt-6 border-t pt-4">
                <h3 className="text-lg font-medium mb-2">CSV Format Guidelines</h3>
                <p className="text-sm text-muted-foreground mb-2">Your CSV file should have the following columns:</p>
                <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                  <li>Time - Date and time of the reading (format: DD-MM-YYYY HH:MM)</li>
                  <li>Component - Component name (e.g., Engine, Drive, Fuel, Misc)</li>
                  <li>Parameter - Parameter name (e.g., Oil Pressure, Speed, Temperature)</li>
                  <li>Value - Numeric value of the reading</li>
                </ul>
                <div className="mt-4">
                  <Button variant="outline" onClick={() => handleExport("template")}>
                    <Download className="mr-2 h-4 w-4" />
                    Download Template
                  </Button>
                </div>
              </div>

              <div className="mt-6 border-t pt-4">
                <h3 className="text-lg font-medium mb-2">After Upload</h3>
                <p className="text-sm text-muted-foreground mb-2">Once your data is uploaded, you can:</p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button variant="outline" onClick={() => router.push("/")}>
                    View Dashboard
                  </Button>
                  <Button variant="outline" onClick={() => router.push("/predictions/new")}>
                    Run Predictions
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="export" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Export Data</CardTitle>
              <CardDescription>Export data to CSV files</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button onClick={() => handleExport("component")} disabled={exporting}>
                  <Download className="mr-2 h-4 w-4" />
                  Export Component Data
                </Button>
                <Button onClick={() => handleExport("prediction")} disabled={exporting}>
                  <Download className="mr-2 h-4 w-4" />
                  Export Prediction Data
                </Button>
                <Button onClick={() => handleExport("threshold")} disabled={exporting}>
                  <Download className="mr-2 h-4 w-4" />
                  Export Threshold Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="view" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Component Data</CardTitle>
              <CardDescription>View and manage component data</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div>Loading data...</div>
              ) : componentData.length === 0 ? (
                <div className="text-center py-8">
                  <FileUp className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No data available</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Upload a CSV file to see your component data here
                  </p>
                  <Button variant="outline" onClick={() => document.getElementById("csv-file")?.click()}>
                    Upload Data
                  </Button>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Component</TableHead>
                        <TableHead>Parameter</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Timestamp</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {componentData.slice(0, 10).map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{item.component}</TableCell>
                          <TableCell>{item.parameter}</TableCell>
                          <TableCell>{item.value}</TableCell>
                          <TableCell>{new Date(item.timestamp).toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {componentData.length > 10 && (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      Showing 10 of {componentData.length} rows
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
