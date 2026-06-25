import { Settings } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { setSettingsState, useSettingsStore } from '../stores/settings.store'

function SettingSlider({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  unit: string
  onChange: (value: number) => void
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/70">{label}</span>
        <span className="text-white/50">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="app-region-no-drag w-full accent-sky-400"
      />
    </label>
  )
}

function SettingsPanel() {
  const romanizationFontSizePx = useSettingsStore((state) => state.romanizationFontSizePx)
  const characterFontSizePx = useSettingsStore((state) => state.characterFontSizePx)
  const segmentGapPx = useSettingsStore((state) => state.segmentGapPx)

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm font-medium text-white">Settings</p>
        <p className="mt-0.5 text-xs text-white/55">
          Adjust subtitle and character sizing for transliteration displays.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <SettingSlider
          label="Character size"
          value={characterFontSizePx}
          min={12}
          max={48}
          unit="px"
          onChange={(value) => setSettingsState({ characterFontSizePx: value })}
        />
      </div>
    </div>
  )
}

export function SettingsMenu() {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        aria-label="Settings"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((current) => !current)}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
          open
            ? "border-white/30 bg-white/15 text-white"
            : "text-white/80 hover:bg-white/15 hover:text-white"
        }`}
      >
        <Settings className="h-4 w-4" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Settings"
          className="glass-panel absolute left-0 top-full z-30 mt-2 w-64 p-4 shadow-xl"
        >
          <SettingsPanel />
        </div>
      ) : null}
    </div>
  );
}
