import { Suspense } from 'react'
import { ReportingSkeleton } from '@/components/trace/ReportingState'
import TraceDashboard from '@/components/trace/TraceDashboard'
export default function EngagementPage() { return <Suspense fallback={<ReportingSkeleton />}><TraceDashboard screen="engagement" /></Suspense> }
