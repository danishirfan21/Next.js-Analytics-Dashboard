import { Suspense } from 'react'
import TraceDashboard from '@/components/trace/TraceDashboard'
export default function HomePage() { return <Suspense><TraceDashboard screen="overview" /></Suspense> }
