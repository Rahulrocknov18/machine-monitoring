"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { AlertTriangle, CheckCircle, Clock, MoreVertical, Bell, BellOff, ChevronLeft, ChevronRight } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/use-toast"

// Helper function to process alerts data
const processAlertsData = (alerts: any[]) => {
  if (!alerts || !Array.isArray(alerts) || alerts.length === 0) {
    return { newAlerts: [], acknowledgedAlerts: [], resolvedAlerts: [], allAlerts: [] }
  }

  // Group alerts by status
  const newAlerts = alerts.filter((alert) => alert.status === "New")
  const acknowledgedAlerts = alerts.filter((alert) => alert.status === "Acknowledged")
  const resolvedAlerts = alerts.filter((alert) => alert.status === "Resolved")

  return {
    newAlerts,
    acknowledgedAlerts,
    resolvedAlerts,
    allAlerts: alerts,
  }
}

// Helper function to group alerts by severity
const groupAlertsBySeverity = (alerts: any[]) => {
  if (!alerts || !Array.isArray(alerts) || alerts.length === 0) {
    return { highAlerts: [], mediumAlerts: [], lowAlerts: [] }
  }

  const highAlerts = alerts.filter((alert) => alert.severity === "High")
  const mediumAlerts = alerts.filter((alert) => alert.severity === "Medium")
  const lowAlerts = alerts.filter((alert) => alert.severity === "Low")

  return {
    highAlerts,
    mediumAlerts,
    lowAlerts,
  }
}

export function AlertsTab({ alerts }: { alerts: any[] }) {
  const [localAlerts, setLocalAlerts] = useState(alerts || [])
  const [currentPage, setCurrentPage] = useState(1)
  const alertsPerPage = 10 // Number of alerts to show per page
  const [notificationDialogOpen, setNotificationDialogOpen] = useState(false)

  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [smsNotifications, setSmsNotifications] = useState(false)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [highSeverityAlerts, setHighSeverityAlerts] = useState(true)
  const [mediumSeverityAlerts, setMediumSeverityAlerts] = useState(true)
  const [lowSeverityAlerts, setLowSeverityAlerts] = useState(false)
  const [dailyDigest, setDailyDigest] = useState(true)
  const [realTimeAlerts, setRealTimeAlerts] = useState(true)

  // Process the alerts data
  const { newAlerts, acknowledgedAlerts, resolvedAlerts, allAlerts } = processAlertsData(localAlerts)
  const { highAlerts, mediumAlerts, lowAlerts } = groupAlertsBySeverity(localAlerts)

  // Handle alert status change
  const handleAlertStatusChange = (alertId: number, newStatus: string) => {
    const updatedAlerts = localAlerts.map((alert: any) => {
      if (alert.id === alertId) {
        return { ...alert, status: newStatus }
      }
      return alert
    })
    setLocalAlerts(updatedAlerts)
  }

  // Pagination logic
  const [activeTab, setActiveTab] = useState("all")

  const getAlertsForTab = (tab: string) => {
    switch (tab) {
      case "new":
        return newAlerts
      case "acknowledged":
        return acknowledgedAlerts
      case "resolved":
        return resolvedAlerts
      case "high":
        return highAlerts
      case "medium":
        return mediumAlerts
      case "low":
        return lowAlerts
      default:
        return allAlerts
    }
  }

  const currentAlerts = getAlertsForTab(activeTab)
  const totalPages = Math.ceil(currentAlerts.length / alertsPerPage)

  const paginatedAlerts = currentAlerts.slice((currentPage - 1) * alertsPerPage, currentPage * alertsPerPage)

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    setCurrentPage(1) // Reset to first page when changing tabs
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleSaveNotificationSettings = () => {
    // In a real application, this would save to a database or API
    toast({
      title: "Notification settings saved",
      description: "Your notification preferences have been updated.",
    })
    setNotificationDialogOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Alerts</h2>
        <div className="flex items-center gap-2">
          <div className="text-sm text-muted-foreground">Total: {allAlerts.length} alerts</div>
          <Dialog open={notificationDialogOpen} onOpenChange={setNotificationDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Bell className="mr-2 h-4 w-4" />
                Configure Notifications
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Notification Settings</DialogTitle>
                <DialogDescription>Configure how and when you receive alert notifications.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Notification Channels</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email-notifications">Email Notifications</Label>
                      <Switch
                        id="email-notifications"
                        checked={emailNotifications}
                        onCheckedChange={setEmailNotifications}
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">Receive alerts via email.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="sms-notifications">SMS Notifications</Label>
                      <Switch id="sms-notifications" checked={smsNotifications} onCheckedChange={setSmsNotifications} />
                    </div>
                    <p className="text-sm text-muted-foreground">Receive alerts via SMS.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="push-notifications">Push Notifications</Label>
                      <Switch
                        id="push-notifications"
                        checked={pushNotifications}
                        onCheckedChange={setPushNotifications}
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">Receive alerts via browser push notifications.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Alert Types</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="high-severity">High Severity Alerts</Label>
                      <Switch id="high-severity" checked={highSeverityAlerts} onCheckedChange={setHighSeverityAlerts} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="medium-severity">Medium Severity Alerts</Label>
                      <Switch
                        id="medium-severity"
                        checked={mediumSeverityAlerts}
                        onCheckedChange={setMediumSeverityAlerts}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="low-severity">Low Severity Alerts</Label>
                      <Switch id="low-severity" checked={lowSeverityAlerts} onCheckedChange={setLowSeverityAlerts} />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Notification Frequency</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="real-time">Real-time Alerts</Label>
                      <Switch id="real-time" checked={realTimeAlerts} onCheckedChange={setRealTimeAlerts} />
                    </div>
                    <p className="text-sm text-muted-foreground">Receive notifications as alerts occur.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="daily-digest">Daily Digest</Label>
                      <Switch id="daily-digest" checked={dailyDigest} onCheckedChange={setDailyDigest} />
                    </div>
                    <p className="text-sm text-muted-foreground">Receive a daily summary of all alerts.</p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleSaveNotificationSettings}>Save Changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="all" onValueChange={handleTabChange}>
        <TabsList>
          <TabsTrigger value="all">All Alerts ({allAlerts.length})</TabsTrigger>
          <TabsTrigger value="high" className="text-red-500">
            High ({highAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="medium" className="text-yellow-500">
            Medium ({mediumAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="low" className="text-green-500">
            Low ({lowAlerts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <AlertsList alerts={paginatedAlerts} onStatusChange={handleAlertStatusChange} />
        </TabsContent>

        <TabsContent value="high" className="mt-4">
          <AlertsList alerts={paginatedAlerts} onStatusChange={handleAlertStatusChange} />
        </TabsContent>

        <TabsContent value="medium" className="mt-4">
          <AlertsList alerts={paginatedAlerts} onStatusChange={handleAlertStatusChange} />
        </TabsContent>

        <TabsContent value="low" className="mt-4">
          <AlertsList alerts={paginatedAlerts} onStatusChange={handleAlertStatusChange} />
        </TabsContent>
      </Tabs>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * alertsPerPage + 1} to{" "}
            {Math.min(currentPage * alertsPerPage, currentAlerts.length)} of {currentAlerts.length} alerts
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              // Show 5 page buttons centered around current page
              let pageNum = currentPage
              if (currentPage <= 3) {
                pageNum = i + 1
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i
              } else {
                pageNum = currentPage - 2 + i
              }

              // Ensure page numbers are within valid range
              if (pageNum > 0 && pageNum <= totalPages) {
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(pageNum)}
                  >
                    {pageNum}
                  </Button>
                )
              }
              return null
            })}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function AlertsList({
  alerts,
  onStatusChange,
}: { alerts: any[]; onStatusChange: (id: number, status: string) => void }) {
  if (!alerts || alerts.length === 0) {
    return (
      <div className="text-center py-10">
        <BellOff className="mx-auto h-10 w-10 text-muted-foreground" />
        <p className="mt-2 text-muted-foreground">No alerts found</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {alerts.map((alert) => (
        <AlertCard key={alert.id} alert={alert} onStatusChange={onStatusChange} />
      ))}
    </div>
  )
}

function AlertCard({ alert, onStatusChange }: { alert: any; onStatusChange: (id: number, status: string) => void }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-base font-medium">
            {alert.component} - {alert.parameter}
          </CardTitle>
          <CardDescription>
            {alert.timestamp ? new Date(alert.timestamp).toLocaleString() : "Unknown time"}
          </CardDescription>
        </div>
        <div className="flex items-center space-x-2">
          <SeverityBadge severity={alert.severity} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0" aria-label="Open menu">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {alert.status !== "Acknowledged" && (
                <DropdownMenuItem onClick={() => onStatusChange(alert.id, "Acknowledged")}>
                  <Clock className="mr-2 h-4 w-4" />
                  <span>Acknowledge</span>
                </DropdownMenuItem>
              )}
              {alert.status !== "Resolved" && (
                <DropdownMenuItem onClick={() => onStatusChange(alert.id, "Resolved")}>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  <span>Mark as Resolved</span>
                </DropdownMenuItem>
              )}
              {alert.status !== "New" && (
                <DropdownMenuItem onClick={() => onStatusChange(alert.id, "New")}>
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  <span>Mark as New</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Value:</span>
            <span className="text-sm font-medium">{alert.value}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Threshold:</span>
            <span className="text-sm font-medium">
              {alert.threshold_min} - {alert.threshold_max}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Status:</span>
            <span className="text-sm font-medium">{alert.status}</span>
          </div>
          {alert.description && (
            <div className="mt-2">
              <span className="text-sm text-muted-foreground">Description:</span>
              <p className="text-sm mt-1">{alert.description}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function SeverityBadge({ severity }: { severity: string }) {
  let color = ""
  let icon = null

  switch (severity.toLowerCase()) {
    case "high":
    case "critical":
      color = "bg-red-500 hover:bg-red-600"
      icon = <AlertTriangle className="mr-1 h-3 w-3" />
      break
    case "medium":
      color = "bg-yellow-500 hover:bg-yellow-600"
      icon = <Clock className="mr-1 h-3 w-3" />
      break
    case "low":
      color = "bg-green-500 hover:bg-green-600"
      icon = <CheckCircle className="mr-1 h-3 w-3" />
      break
    default:
      color = "bg-blue-500 hover:bg-blue-600"
      icon = <AlertTriangle className="mr-1 h-3 w-3" />
  }

  return (
    <Badge className={`${color} text-white flex items-center`}>
      {icon}
      {severity}
    </Badge>
  )
}
