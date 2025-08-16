"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/use-toast"
import { Save } from "lucide-react"

export default function SettingsPage() {
  // User profile settings
  const [name, setName] = useState("Admin User")
  const [email, setEmail] = useState("admin@example.com")
  const [role, setRole] = useState("Administrator")

  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [smsNotifications, setSmsNotifications] = useState(false)
  const [criticalAlerts, setCriticalAlerts] = useState(true)
  const [warningAlerts, setWarningAlerts] = useState(true)
  const [infoAlerts, setInfoAlerts] = useState(false)
  const [maintenanceReminders, setMaintenanceReminders] = useState(true)
  const [predictionUpdates, setPredictionUpdates] = useState(true)

  // Application settings
  const [refreshInterval, setRefreshInterval] = useState(10)
  const [dataRetentionDays, setDataRetentionDays] = useState(90)
  const [theme, setTheme] = useState("system")
  const [autoBackup, setAutoBackup] = useState(true)
  const [backupFrequency, setBackupFrequency] = useState("daily")

  // Threshold settings
  const [defaultFailureProbThreshold, setDefaultFailureProbThreshold] = useState(70)
  const [defaultWarningThreshold, setDefaultWarningThreshold] = useState(30)
  const [autoAdjustThresholds, setAutoAdjustThresholds] = useState(true)

  // API settings
  const [apiKey, setApiKey] = useState("sk_test_abcdefghijklmnopqrstuvwxyz123456")
  const [apiEndpoint, setApiEndpoint] = useState("https://api.example.com/v1")
  const [apiEnabled, setApiEnabled] = useState(true)

  const handleSaveSettings = (section: string) => {
    // In a real application, this would save to a database or API
    toast({
      title: "Settings saved",
      description: `Your ${section} settings have been saved successfully.`,
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your application settings and preferences.</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="application">Application</TabsTrigger>
          <TabsTrigger value="thresholds">Thresholds</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Profile Settings</CardTitle>
              <CardDescription>Manage your account information and preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Administrator">Administrator</SelectItem>
                      <SelectItem value="Technician">Technician</SelectItem>
                      <SelectItem value="Analyst">Analyst</SelectItem>
                      <SelectItem value="Viewer">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Security</h3>
                <div className="space-y-2">
                  <Button variant="outline">Change Password</Button>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="2fa">Two-factor Authentication</Label>
                    <Switch id="2fa" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Add an extra layer of security to your account by enabling two-factor authentication.
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSaveSettings("profile")}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>Configure how and when you receive notifications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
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
                  <p className="text-sm text-muted-foreground">Receive notifications via email.</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sms-notifications">SMS Notifications</Label>
                    <Switch id="sms-notifications" checked={smsNotifications} onCheckedChange={setSmsNotifications} />
                  </div>
                  <p className="text-sm text-muted-foreground">Receive notifications via SMS.</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Alert Types</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="critical-alerts">Critical Alerts</Label>
                    <Switch id="critical-alerts" checked={criticalAlerts} onCheckedChange={setCriticalAlerts} />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="warning-alerts">Warning Alerts</Label>
                    <Switch id="warning-alerts" checked={warningAlerts} onCheckedChange={setWarningAlerts} />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="info-alerts">Informational Alerts</Label>
                    <Switch id="info-alerts" checked={infoAlerts} onCheckedChange={setInfoAlerts} />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Other Notifications</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="maintenance-reminders">Maintenance Reminders</Label>
                    <Switch
                      id="maintenance-reminders"
                      checked={maintenanceReminders}
                      onCheckedChange={setMaintenanceReminders}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="prediction-updates">Prediction Updates</Label>
                    <Switch
                      id="prediction-updates"
                      checked={predictionUpdates}
                      onCheckedChange={setPredictionUpdates}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSaveSettings("notification")}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="application" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Application Settings</CardTitle>
              <CardDescription>Configure general application settings and preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Data Refresh Interval (seconds)</Label>
                    <span>{refreshInterval}</span>
                  </div>
                  <Slider
                    value={[refreshInterval]}
                    min={5}
                    max={60}
                    step={5}
                    onValueChange={(value) => setRefreshInterval(value[0])}
                  />
                  <p className="text-sm text-muted-foreground">
                    How often the dashboard data is automatically refreshed.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Data Retention Period (days)</Label>
                    <span>{dataRetentionDays}</span>
                  </div>
                  <Slider
                    value={[dataRetentionDays]}
                    min={30}
                    max={365}
                    step={30}
                    onValueChange={(value) => setDataRetentionDays(value[0])}
                  />
                  <p className="text-sm text-muted-foreground">How long historical data is kept in the system.</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Appearance</h3>
                <div className="space-y-2">
                  <Label htmlFor="theme">Theme</Label>
                  <Select value={theme} onValueChange={setTheme}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select theme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Backup & Recovery</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-backup">Automatic Backup</Label>
                    <Switch id="auto-backup" checked={autoBackup} onCheckedChange={setAutoBackup} />
                  </div>
                </div>
                {autoBackup && (
                  <div className="space-y-2">
                    <Label htmlFor="backup-frequency">Backup Frequency</Label>
                    <Select value={backupFrequency} onValueChange={setBackupFrequency}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="pt-2">
                  <Button variant="outline">Manual Backup</Button>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSaveSettings("application")}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="thresholds" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Threshold Settings</CardTitle>
              <CardDescription>Configure alert thresholds and prediction parameters.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Default Failure Probability Threshold (%)</Label>
                    <span>{defaultFailureProbThreshold}%</span>
                  </div>
                  <Slider
                    value={[defaultFailureProbThreshold]}
                    min={50}
                    max={95}
                    step={5}
                    onValueChange={(value) => setDefaultFailureProbThreshold(value[0])}
                  />
                  <p className="text-sm text-muted-foreground">
                    Probability threshold for triggering critical failure alerts.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Default Warning Threshold (%)</Label>
                    <span>{defaultWarningThreshold}%</span>
                  </div>
                  <Slider
                    value={[defaultWarningThreshold]}
                    min={10}
                    max={50}
                    step={5}
                    onValueChange={(value) => setDefaultWarningThreshold(value[0])}
                  />
                  <p className="text-sm text-muted-foreground">Probability threshold for triggering warning alerts.</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-adjust">Auto-adjust Thresholds</Label>
                    <Switch id="auto-adjust" checked={autoAdjustThresholds} onCheckedChange={setAutoAdjustThresholds} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Automatically adjust thresholds based on historical data and machine learning.
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Component-specific Thresholds</h3>
                <p className="text-sm text-muted-foreground">
                  Configure thresholds for specific components and parameters.
                </p>
                <Button variant="outline">Configure Component Thresholds</Button>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSaveSettings("threshold")}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>API Settings</CardTitle>
              <CardDescription>Configure API connections and integrations.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="api-enabled">API Access</Label>
                    <Switch id="api-enabled" checked={apiEnabled} onCheckedChange={setApiEnabled} />
                  </div>
                  <p className="text-sm text-muted-foreground">Enable or disable API access.</p>
                </div>
              </div>

              {apiEnabled && (
                <>
                  <Separator />

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="api-key">API Key</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="api-key"
                          value={apiKey}
                          onChange={(e) => setApiKey(e.target.value)}
                          type="password"
                          className="flex-1"
                        />
                        <Button variant="outline">Regenerate</Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="api-endpoint">API Endpoint</Label>
                      <Input id="api-endpoint" value={apiEndpoint} onChange={(e) => setApiEndpoint(e.target.value)} />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">API Documentation</h3>
                    <p className="text-sm text-muted-foreground">
                      Access the API documentation to learn how to integrate with our system.
                    </p>
                    <Button variant="outline">View API Documentation</Button>
                  </div>
                </>
              )}

              <div className="flex justify-end">
                <Button onClick={() => handleSaveSettings("api")}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
