import { Suspense } from 'react'
import TraceDashboard from '@/components/trace/TraceDashboard'
export default function CustomersPage() { return <Suspense><TraceDashboard screen="customers" /></Suspense> }
