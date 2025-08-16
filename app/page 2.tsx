import { Suspense } from "react"
import DashboardContent from "@/components/dashboard/dashboard-content"
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Predictive Maintenance Dashboard</h1>
          <p className="text-muted-foreground">Monitor machine health and predict failures.</p>
        </div>
        <Link href="/predictions/new">
          <Button>Run New Prediction</Button>
        </Link>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  )
}
