"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { format } from "date-fns"
import { CalendarIcon, CheckCircle, Clock, AlertTriangle, Wrench } from "lucide-react"

// Define maintenance task type
interface MaintenanceTask {
  id: string
  component: string
  description: string
  dueDate: string
  priority: "Low" | "Medium" | "High"
  status: "Pending" | "In Progress" | "Completed"
  assignedTo?: string
  notes?: string
}

export default function MaintenancePage() {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedComponent, setSelectedComponent] = useState<string>("")
  const [description, setDescription] = useState<string>("")
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium")
  const [assignedTo, setAssignedTo] = useState<string>("")
  const [notes, setNotes] = useState<string>("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  // Load tasks from localStorage on initial render
  useEffect(() => {
    const savedTasks = localStorage.getItem("maintenanceTasks")
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks))
    } else {
      // If no saved tasks, initialize with mock data
      const initialTasks = getMockMaintenanceTasks()
      setTasks(initialTasks)
      localStorage.setItem("maintenanceTasks", JSON.stringify(initialTasks))
    }
  }, [])

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem("maintenanceTasks", JSON.stringify(tasks))
    }
  }, [tasks])

  const handleAddTask = () => {
    if (!selectedDate || !selectedComponent || !description) {
      alert("Please fill in all required fields")
      return
    }

    const newTask: MaintenanceTask = {
      id: `task-${Date.now()}`,
      component: selectedComponent,
      description,
      dueDate: format(selectedDate, "yyyy-MM-dd"),
      priority,
      status: "Pending",
      assignedTo,
      notes,
    }

    const updatedTasks = [...tasks, newTask]
    setTasks(updatedTasks)

    // Reset form
    setSelectedComponent("")
    setDescription("")
    setPriority("Medium")
    setAssignedTo("")
    setNotes("")
    setIsDialogOpen(false)
  }

  const handleUpdateStatus = (taskId: string, newStatus: "Pending" | "In Progress" | "Completed") => {
    const updatedTasks = tasks.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task))
    setTasks(updatedTasks)
  }

  const pendingTasks = tasks.filter((task) => task.status === "Pending")
  const inProgressTasks = tasks.filter((task) => task.status === "In Progress")
  const completedTasks = tasks.filter((task) => task.status === "Completed")

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Maintenance Schedule</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Wrench className="mr-2 h-4 w-4" />
              Schedule Maintenance
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Schedule Maintenance</DialogTitle>
              <DialogDescription>Create a new maintenance task for a component.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="component" className="text-right">
                  Component
                </label>
                <Select value={selectedComponent} onValueChange={setSelectedComponent}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select component" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Engine">Engine</SelectItem>
                    <SelectItem value="Drive">Drive</SelectItem>
                    <SelectItem value="Fuel">Fuel</SelectItem>
                    <SelectItem value="Misc">Misc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="description" className="text-right">
                  Description
                </label>
                <input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="col-span-3 p-2 border rounded"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="dueDate" className="text-right">
                  Due Date
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className="col-span-3 justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="priority" className="text-right">
                  Priority
                </label>
                <Select value={priority} onValueChange={(value) => setPriority(value as "Low" | "Medium" | "High")}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="assignedTo" className="text-right">
                  Assigned To
                </label>
                <input
                  id="assignedTo"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="col-span-3 p-2 border rounded"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="notes" className="text-right">
                  Notes
                </label>
                <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={handleAddTask}>
                Schedule
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">Pending ({pendingTasks.length})</TabsTrigger>
          <TabsTrigger value="in-progress">In Progress ({inProgressTasks.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedTasks.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingTasks.map((task) => (
              <MaintenanceCard key={task.id} task={task} onUpdateStatus={handleUpdateStatus} />
            ))}
            {pendingTasks.length === 0 && (
              <div className="col-span-3 text-center py-10">
                <p className="text-muted-foreground">No pending maintenance tasks</p>
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="in-progress" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inProgressTasks.map((task) => (
              <MaintenanceCard key={task.id} task={task} onUpdateStatus={handleUpdateStatus} />
            ))}
            {inProgressTasks.length === 0 && (
              <div className="col-span-3 text-center py-10">
                <p className="text-muted-foreground">No in-progress maintenance tasks</p>
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="completed" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedTasks.map((task) => (
              <MaintenanceCard key={task.id} task={task} onUpdateStatus={handleUpdateStatus} />
            ))}
            {completedTasks.length === 0 && (
              <div className="col-span-3 text-center py-10">
                <p className="text-muted-foreground">No completed maintenance tasks</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function MaintenanceCard({
  task,
  onUpdateStatus,
}: {
  task: MaintenanceTask
  onUpdateStatus: (taskId: string, status: "Pending" | "In Progress" | "Completed") => void
}) {
  const isPast = new Date(task.dueDate) < new Date()
  const isToday = new Date(task.dueDate).toDateString() === new Date().toDateString()

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>{task.component}</CardTitle>
            <CardDescription>{task.description}</CardDescription>
          </div>
          {task.status === "Completed" ? (
            <CheckCircle className="h-5 w-5 text-green-500" />
          ) : isPast ? (
            <AlertTriangle className="h-5 w-5 text-red-500" />
          ) : isToday ? (
            <Clock className="h-5 w-5 text-yellow-500" />
          ) : (
            <Clock className="h-5 w-5 text-blue-500" />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Due Date:</span>
            <span className="text-sm font-medium">{format(new Date(task.dueDate), "PPP")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Priority:</span>
            <span
              className={`text-sm font-medium ${
                task.priority === "High"
                  ? "text-red-500"
                  : task.priority === "Medium"
                    ? "text-yellow-500"
                    : "text-green-500"
              }`}
            >
              {task.priority}
            </span>
          </div>
          {task.assignedTo && (
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Assigned To:</span>
              <span className="text-sm font-medium">{task.assignedTo}</span>
            </div>
          )}
          {task.notes && (
            <div className="mt-2">
              <span className="text-sm text-muted-foreground">Notes:</span>
              <p className="text-sm mt-1">{task.notes}</p>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="text-sm text-muted-foreground">Status: {task.status}</div>
        <div className="flex space-x-2">
          {task.status === "Pending" && (
            <Button size="sm" variant="outline" onClick={() => onUpdateStatus(task.id, "In Progress")}>
              Start
            </Button>
          )}
          {task.status === "In Progress" && (
            <Button size="sm" variant="outline" onClick={() => onUpdateStatus(task.id, "Completed")}>
              Complete
            </Button>
          )}
          {task.status === "Completed" && (
            <Button size="sm" variant="outline" onClick={() => onUpdateStatus(task.id, "Pending")}>
              Reopen
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}

// Mock data for initial state
function getMockMaintenanceTasks(): MaintenanceTask[] {
  return [
    {
      id: "task-1",
      component: "Engine",
      description: "Oil Change",
      dueDate: "2025-04-15",
      priority: "High",
      status: "Pending",
      assignedTo: "John Doe",
      notes: "Use synthetic oil",
    },
    {
      id: "task-2",
      component: "Drive",
      description: "Brake Inspection",
      dueDate: "2025-04-20",
      priority: "Medium",
      status: "In Progress",
      assignedTo: "Jane Smith",
    },
    {
      id: "task-3",
      component: "Fuel",
      description: "Fuel Filter Replacement",
      dueDate: "2025-04-10",
      priority: "Low",
      status: "Completed",
      assignedTo: "Mike Johnson",
    },
    {
      id: "task-4",
      component: "Misc",
      description: "Battery Check",
      dueDate: "2025-04-05",
      priority: "Medium",
      status: "Pending",
    },
    {
      id: "task-5",
      component: "Engine",
      description: "Belt Inspection",
      dueDate: "2025-04-25",
      priority: "High",
      status: "Pending",
      assignedTo: "Sarah Williams",
      notes: "Check for wear and tension",
    },
  ]
}
