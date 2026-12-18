import type { Metadata } from 'next'
import { Commissioner, Crimson_Pro } from 'next/font/google'
import GoogleTagManager from '@/components/GoogleTagManager'
import './globals.css'

const commissioner = Commissioner({ subsets: ['latin'], variable: '--font-commissioner' })
const crimson = Crimson_Pro({ subsets: ['latin'], variable: '--font-crimson' })

export const metadata: Metadata = {
  title: 'Analytics Dashboard',
  description: 'Professional analytics dashboard built with Next.js 14',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');document.documentElement.classList.toggle('dark',t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches))}catch(e){}})();` }} />
      </head>
      <body className={`${commissioner.variable} ${crimson.variable}`}>
        <GoogleTagManager containerId={process.env.NEXT_PUBLIC_GTM_ID} />
        {children}
      </body>
    </html>
  )
}
