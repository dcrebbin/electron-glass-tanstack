import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

type AuxWindowShellProps = {
  title: string
  onClose: () => void
  children: React.ReactNode
}

export function AuxWindowShell({ title, onClose, children }: AuxWindowShellProps) {
  useEffect(() => {
    const api = window.electronAPI
    if (!api?.isElectron) return

    document.documentElement.dataset.electron = ''
    document.documentElement.dataset.platform = api.platform
  }, [])

  return (
    <div className="glass-window relative flex min-h-screen flex-col overflow-hidden p-3">
      <div className="app-region-drag absolute inset-x-0 top-0 z-10 h-10" />

      <header className="app-region-no-drag relative z-20 mb-3 flex items-center justify-between gap-3">
        <h1 className="app-title text-lg text-white">{title}</h1>
        <button
          type="button"
          aria-label="Close window"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      <main className="app-region-no-drag flex min-h-0 flex-1 flex-col overflow-hidden">
        {children}
      </main>
    </div>
  )
}

export function useAuxWindowClose(closeFn: () => Promise<{ open: boolean }> | undefined) {
  return () => {
    void closeFn()
  }
}

export function ElectronOnlyNotice({ feature }: { feature: string }) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <p className="text-center text-sm text-white/55">
        {feature} is available in the Electron Glass Tanstack app.
      </p>
    </div>
  )
}

export function useAutoScroll<T extends HTMLElement>(
  enabled: boolean,
  dependency: unknown,
) {
  const ref = useRef<T>(null)

  useEffect(() => {
    if (!enabled || !ref.current) return
    ref.current.scrollTop = ref.current.scrollHeight
  }, [enabled, dependency])

  return ref
}

export function useCopyFeedback() {
  const [copied, setCopied] = useState(false)

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return { copied, copyText }
}
