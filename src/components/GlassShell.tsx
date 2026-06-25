import { Bug } from 'lucide-react'
import { useEffect } from 'react'
import { HeaderIconButton } from './HeaderIconButton'
import { SettingsMenu } from './SettingsMenu'
import { WindowControls } from './WindowControls'

type GlassShellProps = {
  children: React.ReactNode
}

function isElectron() {
  return typeof window !== 'undefined' && window.electronAPI?.isElectron === true
}

export function GlassShell({ children }: GlassShellProps) {
  useEffect(() => {
    const api = window.electronAPI
    if (!api?.isElectron) return

    document.documentElement.dataset.electron = ''
    document.documentElement.dataset.platform = api.platform
  }, [])

  function handleOpenDebug() {
    if (!isElectron()) return
    void window.electronAPI?.openDebugWindow()
  }

  return (
    <div className="glass-window relative flex min-h-screen flex-col overflow-hidden p-3">
      <div className="app-region-drag absolute inset-x-0 top-0 z-10 h-10" />
      <div className="w-full absolute top-3 z-20 flex items-center gap-3 pr-5 justify-between">
        <div className="app-region-no-drag flex items-center gap-2">
          <span className="app-title text-xl text-white pointer-events-none select-none">
            Electron Glass Tanstack
          </span>
          <HeaderIconButton
            ariaLabel="Debug log"
            title={isElectron() ? 'Open debug log' : 'Available in desktop app'}
            disabled={!isElectron()}
            onClick={handleOpenDebug}
          >
            <Bug className="h-4 w-4" />
          </HeaderIconButton>
          <SettingsMenu />
        </div>
        <WindowControls />
      </div>
      <main className="mt-4 flex flex-1 app-region-no-drag flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}
