import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  platform: process.platform,
  minimize: () => ipcRenderer.invoke('window:minimize'),
  close: () => ipcRenderer.invoke('window:close'),
  toggleAlwaysOnTop: () =>
    ipcRenderer.invoke('window:toggle-always-on-top') as Promise<boolean>,
  getAlwaysOnTop: () =>
    ipcRenderer.invoke('window:get-always-on-top') as Promise<boolean>,
  startScreenSelection: () =>
    ipcRenderer.invoke('screen-select:start') as Promise<
      { cancelled: true } | { cancelled: false; text: string }
    >,
  openOcrLens: () =>
    ipcRenderer.invoke('ocr-lens:open') as Promise<{ open: boolean }>,
  closeOcrLens: () =>
    ipcRenderer.invoke('ocr-lens:close') as Promise<{ open: boolean }>,
  startOcrLens: (intervalMs: number) =>
    ipcRenderer.invoke('ocr-lens:start', intervalMs) as Promise<{
      running: boolean
      intervalMs: number
    }>,
  stopOcrLens: () =>
    ipcRenderer.invoke('ocr-lens:stop') as Promise<{ running: boolean }>,
  setOcrLensInterval: (intervalMs: number) =>
    ipcRenderer.invoke('ocr-lens:set-interval', intervalMs) as Promise<{
      intervalMs: number
    }>,
  captureOcrLensNow: () =>
    ipcRenderer.invoke('ocr-lens:capture-now') as Promise<{
      captured: boolean
      text?: string
    }>,
  getOcrLensStatus: () =>
    ipcRenderer.invoke('ocr-lens:get-status') as Promise<{
      open: boolean
      running: boolean
      intervalMs: number
      lastCapturedAt: string | null
    }>,
  onOcrLensUpdate: (callback: (text: string) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, text: string) => {
      callback(text)
    }

    ipcRenderer.on('ocr-lens:update', listener)
    return () => {
      ipcRenderer.removeListener('ocr-lens:update', listener)
    }
  },
  onOcrLensStatus: (
    callback: (status: {
      open: boolean
      running: boolean
      intervalMs: number
      lastCapturedAt: string | null
    }) => void,
  ) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      status: {
        open: boolean
        running: boolean
        intervalMs: number
        lastCapturedAt: string | null
      },
    ) => {
      callback(status)
    }

    ipcRenderer.on('ocr-lens:status', listener)
    return () => {
      ipcRenderer.removeListener('ocr-lens:status', listener)
    }
  },
  onOcrLensError: (callback: (message: string) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, message: string) => {
      callback(message)
    }

    ipcRenderer.on('ocr-lens:error', listener)
    return () => {
      ipcRenderer.removeListener('ocr-lens:error', listener)
    }
  },
  openExternal: (url: string) =>
    ipcRenderer.invoke('auth:open-external', url) as Promise<void>,
  getAuthCallbackUrl: () =>
    ipcRenderer.invoke('auth:get-callback-url') as Promise<string>,
  notifyAuthRendererReady: () =>
    ipcRenderer.invoke('auth:renderer-ready') as Promise<void>,
  onAuthCallback: (callback: (url: string) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, url: string) => {
      callback(url)
    }

    ipcRenderer.on('auth:callback', listener)
    return () => {
      ipcRenderer.removeListener('auth:callback', listener)
    }
  },
  connectAsrWebSocket: (url: string, headers: Record<string, string>) =>
    ipcRenderer.invoke('asr-ws:connect', url, headers) as Promise<
      { ok: true } | { ok: false; message: string }
    >,
  sendAsrWebSocket: (data: ArrayBuffer | string) =>
    ipcRenderer.invoke('asr-ws:send', data) as Promise<void>,
  closeAsrWebSocket: () => ipcRenderer.invoke('asr-ws:close') as Promise<void>,
  onAsrWebSocketMessage: (callback: (text: string) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, text: string) => {
      callback(text)
    }

    ipcRenderer.on('asr-ws:message', listener)
    return () => {
      ipcRenderer.removeListener('asr-ws:message', listener)
    }
  },
  onAsrWebSocketClose: (callback: () => void) => {
    const listener = () => {
      callback()
    }

    ipcRenderer.on('asr-ws:close', listener)
    return () => {
      ipcRenderer.removeListener('asr-ws:close', listener)
    }
  },
  onAsrWebSocketError: (callback: () => void) => {
    const listener = () => {
      callback()
    }

    ipcRenderer.on('asr-ws:error', listener)
    return () => {
      ipcRenderer.removeListener('asr-ws:error', listener)
    }
  },
  openDebugWindow: () =>
    ipcRenderer.invoke('debug-window:open') as Promise<{ open: boolean }>,
  closeDebugWindow: () =>
    ipcRenderer.invoke('debug-window:close') as Promise<{ open: boolean }>,
  getDebugWindowStatus: () =>
    ipcRenderer.invoke('debug-window:get-status') as Promise<{ open: boolean }>,
  openHelpWindow: () =>
    ipcRenderer.invoke('help-window:open') as Promise<{ open: boolean }>,
  closeHelpWindow: () =>
    ipcRenderer.invoke('help-window:close') as Promise<{ open: boolean }>,
  getHelpWindowStatus: () =>
    ipcRenderer.invoke('help-window:get-status') as Promise<{ open: boolean }>,
  appendDebugLog: (entry: {
    id: string
    timestamp: string
    level: 'debug' | 'info' | 'warn' | 'error'
    source: string
    message: string
    data?: unknown
  }) => ipcRenderer.invoke('debug-log:append', entry) as Promise<{ ok: boolean }>,
  getDebugLogs: () =>
    ipcRenderer.invoke('debug-log:get-all') as Promise<
      Array<{
        id: string
        timestamp: string
        level: 'debug' | 'info' | 'warn' | 'error'
        source: string
        message: string
        data?: unknown
      }>
    >,
  clearDebugLogs: () =>
    ipcRenderer.invoke('debug-log:clear') as Promise<{ ok: boolean }>,
  onDebugLogEntry: (
    callback: (entry: {
      id: string
      timestamp: string
      level: 'debug' | 'info' | 'warn' | 'error'
      source: string
      message: string
      data?: unknown
    }) => void,
  ) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      entry: {
        id: string
        timestamp: string
        level: 'debug' | 'info' | 'warn' | 'error'
        source: string
        message: string
        data?: unknown
      },
    ) => {
      callback(entry)
    }

    ipcRenderer.on('debug-log:entry', listener)
    return () => {
      ipcRenderer.removeListener('debug-log:entry', listener)
    }
  },
  onDebugLogCleared: (callback: () => void) => {
    const listener = () => {
      callback()
    }

    ipcRenderer.on('debug-log:cleared', listener)
    return () => {
      ipcRenderer.removeListener('debug-log:cleared', listener)
    }
  },
})

contextBridge.exposeInMainWorld('screenSelectAPI', {
  onInit: (
    callback: (payload: {
      screenshot: string
      displayWidth: number
      displayHeight: number
    }) => void,
  ) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      payload: {
        screenshot: string
        displayWidth: number
        displayHeight: number
      },
    ) => {
      callback(payload)
    }

    ipcRenderer.on('screen-select:init', listener)
    return () => {
      ipcRenderer.removeListener('screen-select:init', listener)
    }
  },
  complete: (selection: {
    x: number
    y: number
    width: number
    height: number
  }) => ipcRenderer.invoke('screen-select:complete', selection),
  cancel: () => ipcRenderer.invoke('screen-select:cancel'),
})
