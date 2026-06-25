import { z } from 'zod'

import { createZodStore } from '../lib/store/createZodStore'

export const appStateSchema = z.object({
})

export type AppState = z.infer<typeof appStateSchema>

const initialAppState: AppState = {
}

const appStoreApi = createZodStore({
  schema: appStateSchema,
  initialState: initialAppState,
  storageKey: 'langpal-desktop:app',
})

export const appStore = appStoreApi.store
export const getAppState = appStoreApi.getState
export const setAppState = appStoreApi.setState
export const replaceAppState = appStoreApi.replaceState
export const resetAppState = appStoreApi.reset
export const useAppStore = appStoreApi.useZodStore
