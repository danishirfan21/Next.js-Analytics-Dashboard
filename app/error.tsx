'use client'

import Link from 'next/link'

export default function ReportError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="min-h-screen bg-surface text-on-surface p-4 md:p-12">
    <header className="border-b border-outline pb-3 font-title text-title-lg">Trace</header>
    <section role="alert" className="reporting-state">
      <span className="state-icon" aria-hidden="true">!</span>
      <h1>Something went wrong</h1>
      <p>We couldn’t display this view. Try loading it again.</p>
      <div className="state-actions">
        <button onClick={reset}>Retry</button>
        <Link href="/">Return to Overview</Link>
      </div>
    </section>
  </main>
}
