import { z } from 'zod'

import { createZodStore } from '../lib/store/createZodStore'

export const settingsStateSchema = z.object({
  romanizationFontSizePx: z.number().min(8).max(24),
  characterFontSizePx: z.number().min(12).max(48),
  segmentGapPx: z.number().min(2).max(24),
})

export type SettingsState = z.infer<typeof settingsStateSchema>

const initialSettingsState: SettingsState = {
  romanizationFontSizePx: 11,
  characterFontSizePx: 16,
  segmentGapPx: 8,
}

const settingsStoreApi = createZodStore({
  schema: settingsStateSchema,
  initialState: initialSettingsState,
  storageKey: 'langpal-desktop:settings',
})

export const settingsStore = settingsStoreApi.store
export const getSettingsState = settingsStoreApi.getState
export const setSettingsState = settingsStoreApi.setState
export const replaceSettingsState = settingsStoreApi.replaceState
export const resetSettingsState = settingsStoreApi.reset
export const useSettingsStore = settingsStoreApi.useZodStore
