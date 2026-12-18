'use client'

import { useEffect, useState } from 'react'

export default function DarkModeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  useEffect(() => {
    const sync = () => setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
    sync()
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const systemChange = () => {
      if (!localStorage.getItem('theme')) {
        document.documentElement.classList.toggle('dark', media.matches)
        sync()
      }
    }
    const storageChange = () => {
      const saved = localStorage.getItem('theme')
      document.documentElement.classList.toggle('dark', saved === 'dark' || (!saved && media.matches))
      sync()
    }
    storageChange()
    media.addEventListener('change', systemChange)
    window.addEventListener('storage', storageChange)
    return () => { media.removeEventListener('change', systemChange); window.removeEventListener('storage', storageChange) }
  }, [])
  const select = (value: 'light' | 'dark') => {
    document.documentElement.classList.toggle('dark', value === 'dark')
    localStorage.setItem('theme', value)
    setTheme(value)
  }
  return <div className="appearance-toggle" role="group" aria-label="Appearance">
    <button type="button" aria-label="Light mode" aria-pressed={theme === 'light'} onClick={() => select('light')}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg></button>
    <button type="button" aria-label="Dark mode" aria-pressed={theme === 'dark'} onClick={() => select('dark')}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/></svg></button>
  </div>
}
