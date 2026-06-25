import electron from 'electron'

const { ipcMain } = electron

export type DebugLogLevel = 'debug' | 'info' | 'warn' | 'error'

export type DebugLogEntry = {
  id: string
  timestamp: string
  level: DebugLogLevel
  source: string
  message: string
  data?: unknown
}

const MAX_LOGS = 500
const logs: DebugLogEntry[] = []

let getDebugWindowRef: (() => Electron.BrowserWindow | null) | null = null

function broadcast(channel: string, payload?: unknown) {
  const debugWindow = getDebugWindowRef?.()
  if (debugWindow && !debugWindow.isDestroyed()) {
    debugWindow.webContents.send(channel, payload)
  }
}

function appendLog(entry: DebugLogEntry) {
  logs.push(entry)

  if (logs.length > MAX_LOGS) {
    logs.splice(0, logs.length - MAX_LOGS)
  }

  broadcast('debug-log:entry', entry)
}

export function registerDebugLogHandlers(
  getDebugWindow: () => Electron.BrowserWindow | null,
) {
  getDebugWindowRef = getDebugWindow

  ipcMain.handle('debug-log:append', (_event, entry: DebugLogEntry) => {
    appendLog(entry)
    return { ok: true }
  })

  ipcMain.handle('debug-log:get-all', () => {
    return [...logs]
  })

  ipcMain.handle('debug-log:clear', () => {
    logs.length = 0
    broadcast('debug-log:cleared')
    return { ok: true }
  })
}
