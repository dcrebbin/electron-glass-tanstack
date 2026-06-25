import { Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const MIN_LOADING_MS = 400
const FADE_DURATION_MS = 450

type AppBootstrapProps = {
  children: React.ReactNode
}

export function AppBootstrap({ children }: AppBootstrapProps) {
  const mountTimeRef = useRef(Date.now())
  const [isReady, setIsReady] = useState(false)
  const [overlayMounted, setOverlayMounted] = useState(true)

  useEffect(() => {
    if (isReady) return

    const elapsed = Date.now() - mountTimeRef.current
    const delay = Math.max(0, MIN_LOADING_MS - elapsed)

    const timer = window.setTimeout(() => {
      setIsReady(true)
    }, delay)

    return () => window.clearTimeout(timer)
  }, [isReady])

  useEffect(() => {
    if (!isReady) return

    const timer = window.setTimeout(() => {
      setOverlayMounted(false)
    }, FADE_DURATION_MS)

    return () => window.clearTimeout(timer)
  }, [isReady])

  return (
    <>
      <div
        className={`app-bootstrap-content${isReady ? ' app-bootstrap-content--visible' : ''}`}
      >
        {children}
      </div>

      {overlayMounted ? (
        <div
          aria-busy={!isReady}
          aria-hidden={isReady}
          aria-label="Loading application"
          className={`app-bootstrap-overlay${isReady ? ' app-bootstrap-overlay--hidden' : ''}`}
          role="status"
        >
          <Loader2 aria-hidden="true" className="h-8 w-8 animate-spin text-white/70" />
          <span className="app-title mt-3 text-lg text-white/80">Electron Glass Tanstack</span>
        </div>
      ) : null}
    </>
  )
}
