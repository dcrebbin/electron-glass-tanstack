import { useEffect, useState } from 'react'
import { Minus, Pin, PinOff, X } from 'lucide-react'

function isElectron() {
  return typeof window !== 'undefined' && window.electronAPI?.isElectron === true
}

export function WindowControls() {
  const [pinned, setPinned] = useState(true)

  useEffect(() => {
    if (!isElectron()) return

    window.electronAPI?.getAlwaysOnTop().then(setPinned)
  }, [])

  if (!isElectron()) return null

  const api = window.electronAPI!

  return (
    <div className="app-region-no-drag flex items-center gap-1 rounded-full p-1">
      <button
        type="button"
        aria-label="Minimize window"
        className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
        onClick={() => api.minimize()}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Close window"
        className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-red-500/40 hover:text-white"
        onClick={() => api.close()}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
