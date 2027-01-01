import { Suspense } from "react";
import DashboardContent from "@/components/dashboard/DashboardContent";

export const instant = false;

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}