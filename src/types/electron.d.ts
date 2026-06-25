export type ScreenSelectionResult =
  | { cancelled: true }
  | { cancelled: false; text: string }

export type OcrLensStatus = {
  open: boolean
  running: boolean
  intervalMs: number
  lastCapturedAt: string | null
}

export type DebugLogLevel = 'debug' | 'info' | 'warn' | 'error'

export type DebugLogEntry = {
  id: string
  timestamp: string
  level: DebugLogLevel
  source: string
  message: string
  data?: unknown
}

export interface ElectronAPI {
  isElectron: true
  platform: NodeJS.Platform
  minimize: () => Promise<void>
  close: () => Promise<void>
  toggleAlwaysOnTop: () => Promise<boolean>
  getAlwaysOnTop: () => Promise<boolean>
  startScreenSelection: () => Promise<ScreenSelectionResult>
  openOcrLens: () => Promise<{ open: boolean }>
  closeOcrLens: () => Promise<{ open: boolean }>
  startOcrLens: (intervalMs: number) => Promise<{ running: boolean; intervalMs: number }>
  stopOcrLens: () => Promise<{ running: boolean }>
  setOcrLensInterval: (intervalMs: number) => Promise<{ intervalMs: number }>
  captureOcrLensNow: () => Promise<{ captured: boolean; text?: string }>
  getOcrLensStatus: () => Promise<OcrLensStatus>
  onOcrLensUpdate: (callback: (text: string) => void) => () => void
  onOcrLensStatus: (callback: (status: OcrLensStatus) => void) => () => void
  onOcrLensError: (callback: (message: string) => void) => () => void
  openExternal: (url: string) => Promise<void>
  getAuthCallbackUrl: () => Promise<string>
  notifyAuthRendererReady: () => Promise<void>
  onAuthCallback: (callback: (url: string) => void) => () => void
  connectAsrWebSocket: (
    url: string,
    headers: Record<string, string>,
  ) => Promise<{ ok: true } | { ok: false; message: string }>
  sendAsrWebSocket: (data: ArrayBuffer | string) => Promise<void>
  closeAsrWebSocket: () => Promise<void>
  onAsrWebSocketMessage: (callback: (text: string) => void) => () => void
  onAsrWebSocketClose: (callback: () => void) => () => void
  onAsrWebSocketError: (callback: () => void) => () => void
  openDebugWindow: () => Promise<{ open: boolean }>
  closeDebugWindow: () => Promise<{ open: boolean }>
  getDebugWindowStatus: () => Promise<{ open: boolean }>
  openHelpWindow: () => Promise<{ open: boolean }>
  closeHelpWindow: () => Promise<{ open: boolean }>
  getHelpWindowStatus: () => Promise<{ open: boolean }>
  appendDebugLog: (entry: DebugLogEntry) => Promise<{ ok: boolean }>
  getDebugLogs: () => Promise<DebugLogEntry[]>
  clearDebugLogs: () => Promise<{ ok: boolean }>
  onDebugLogEntry: (callback: (entry: DebugLogEntry) => void) => () => void
  onDebugLogCleared: (callback: () => void) => () => void
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

export {}
