import { useEffect, useMemo, useState } from 'react'

import {
  AuxWindowShell,
  ElectronOnlyNotice,
  useAutoScroll,
  useAuxWindowClose,
  useCopyFeedback,
} from '../components/AuxWindowShell'
import {
  clearDebugLogs,
  getDebugLogs,
  subscribeDebugLogs,
  syncDebugLogs,
  type DebugLogEntry,
  type DebugLogLevel,
} from '../services/debugLog.service'

const LEVELS: Array<DebugLogLevel | 'all'> = ['all', 'debug', 'info', 'warn', 'error']

const LEVEL_COLORS: Record<DebugLogLevel, string> = {
  debug: 'text-white/45',
  info: 'text-sky-300/90',
  warn: 'text-amber-300/90',
  error: 'text-rose-300/90',
}

function formatLogLine(entry: DebugLogEntry) {
  const time = new Date(entry.timestamp).toLocaleTimeString()
  const dataSuffix =
    entry.data !== undefined ? ` ${JSON.stringify(entry.data)}` : ''
  return `[${time}] [${entry.level.toUpperCase()}] [${entry.source}] ${entry.message}${dataSuffix}`
}

export function DebugLogView() {
  const isElectron = window.electronAPI?.isElectron === true
  const handleClose = useAuxWindowClose(
    () => window.electronAPI?.closeDebugWindow?.() ?? Promise.resolve({ open: false }),
  )

  const [logs, setLogs] = useState<DebugLogEntry[]>(() => getDebugLogs())
  const [levelFilter, setLevelFilter] = useState<DebugLogLevel | 'all'>('all')
  const [autoScroll, setAutoScroll] = useState(true)
  const { copied, copyText } = useCopyFeedback()

  const filteredLogs = useMemo(() => {
    if (levelFilter === 'all') return logs
    return logs.filter((entry) => entry.level === levelFilter)
  }, [logs, levelFilter])

  const scrollRef = useAutoScroll<HTMLDivElement>(autoScroll, filteredLogs.length)

  useEffect(() => {
    if (!isElectron) return

    void window.electronAPI?.getDebugLogs?.().then((entries) => {
      if (entries) {
        syncDebugLogs(entries)
      }
    })

    const unsubEntry = window.electronAPI?.onDebugLogEntry?.((entry) => {
      setLogs((current) => {
        if (current.some((item) => item.id === entry.id)) {
          return current
        }
        return [...current, entry]
      })
    })

    const unsubCleared = window.electronAPI?.onDebugLogCleared?.(() => {
      setLogs([])
    })

    return () => {
      unsubEntry?.()
      unsubCleared?.()
    }
  }, [isElectron])

  useEffect(() => {
    return subscribeDebugLogs(setLogs)
  }, [])

  if (!isElectron) {
    return (
      <AuxWindowShell title="Debug Log" onClose={handleClose}>
        <ElectronOnlyNotice feature="The debug log viewer" />
      </AuxWindowShell>
    )
  }

  function handleClear() {
    clearDebugLogs()
    setLogs([])
  }

  function handleCopyAll() {
    void copyText(filteredLogs.map(formatLogLine).join('\n'))
  }

  return (
    <AuxWindowShell title="Debug Log" onClose={handleClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={levelFilter}
            onChange={(event) => setLevelFilter(event.target.value as DebugLogLevel | 'all')}
            className="rounded-lg border border-white/15 bg-black/20 px-2 py-1.5 text-xs text-white/80 outline-none"
          >
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {level === 'all' ? 'All levels' : level}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/80 transition hover:bg-white/10"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={handleCopyAll}
            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/80 transition hover:bg-white/10"
          >
            {copied ? 'Copied' : 'Copy all'}
          </button>

          <label className="ml-auto flex items-center gap-2 text-xs text-white/60">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(event) => setAutoScroll(event.target.checked)}
              className="accent-sky-400"
            />
            Auto-scroll
          </label>
        </div>

        <div
          ref={scrollRef}
          className="glass-card min-h-0 flex-1 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed"
        >
          {filteredLogs.length === 0 ? (
            <p className="text-white/40">No log entries yet.</p>
          ) : (
            filteredLogs.map((entry) => (
              <div key={entry.id} className={`mb-1 ${LEVEL_COLORS[entry.level]}`}>
                {formatLogLine(entry)}
              </div>
            ))
          )}
        </div>
      </div>
    </AuxWindowShell>
  )
}
