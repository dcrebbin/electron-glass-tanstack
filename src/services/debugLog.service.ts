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

let nextId = 1
const logs: DebugLogEntry[] = []
const listeners = new Set<(entries: DebugLogEntry[]) => void>()

function notifyListeners() {
  for (const listener of listeners) {
    listener([...logs])
  }
}

function createEntry(
  level: DebugLogLevel,
  source: string,
  message: string,
  data?: unknown,
): DebugLogEntry {
  return {
    id: String(nextId++),
    timestamp: new Date().toISOString(),
    level,
    source,
    message,
    data,
  }
}

function appendEntry(entry: DebugLogEntry) {
  logs.push(entry)

  if (logs.length > MAX_LOGS) {
    logs.splice(0, logs.length - MAX_LOGS)
  }

  notifyListeners()

  if (typeof window !== 'undefined' && window.electronAPI?.appendDebugLog) {
    void window.electronAPI.appendDebugLog(entry)
  }
}

function log(level: DebugLogLevel, source: string, message: string, data?: unknown) {
  appendEntry(createEntry(level, source, message, data))
}

export function getDebugLogs(): DebugLogEntry[] {
  return [...logs]
}

export function clearDebugLogs() {
  logs.length = 0
  notifyListeners()

  if (typeof window !== 'undefined' && window.electronAPI?.clearDebugLogs) {
    void window.electronAPI.clearDebugLogs()
  }
}

export function subscribeDebugLogs(listener: (entries: DebugLogEntry[]) => void) {
  listeners.add(listener)
  listener([...logs])

  return () => {
    listeners.delete(listener)
  }
}

export function syncDebugLogs(entries: DebugLogEntry[]) {
  logs.length = 0
  logs.push(...entries)
  notifyListeners()
}

export const debugLog = {
  debug: (source: string, message: string, data?: unknown) =>
    log('debug', source, message, data),
  info: (source: string, message: string, data?: unknown) =>
    log('info', source, message, data),
  warn: (source: string, message: string, data?: unknown) =>
    log('warn', source, message, data),
  error: (source: string, message: string, data?: unknown) =>
    log('error', source, message, data),
}
