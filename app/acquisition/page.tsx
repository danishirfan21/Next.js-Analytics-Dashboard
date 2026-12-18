import { Suspense } from 'react'
import { ReportingSkeleton } from '@/components/trace/ReportingState'
import TraceDashboard from '@/components/trace/TraceDashboard'
export default function AcquisitionPage() { return <Suspense fallback={<ReportingSkeleton />}><TraceDashboard screen="acquisition" /></Suspense> }
