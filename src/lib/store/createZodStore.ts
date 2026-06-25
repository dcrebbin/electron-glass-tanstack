import { createStore, type Store } from '@tanstack/store'
import { useStore } from '@tanstack/react-store'
import type { z } from 'zod'

type ZodState<TSchema extends z.ZodType> = z.infer<TSchema>

type ZodStoreApi<TSchema extends z.ZodType> = {
  store: Store<ZodState<TSchema>>
  schema: TSchema
  getState: () => ZodState<TSchema>
  setState: (
    updater:
      | Partial<ZodState<TSchema>>
      | ((prev: ZodState<TSchema>) => Partial<ZodState<TSchema>>),
  ) => void
  replaceState: (
    updater: ZodState<TSchema> | ((prev: ZodState<TSchema>) => ZodState<TSchema>),
  ) => void
  reset: () => void
  useZodStore: <TSelected>(
    selector: (state: ZodState<TSchema>) => TSelected,
  ) => TSelected
}

type CreateZodStoreOptions<TSchema extends z.ZodType> = {
  schema: TSchema
  initialState: ZodState<TSchema>
  storageKey?: string
}

function readPersistedState<T>(storageKey: string): T | undefined {
  if (typeof window === 'undefined') {
    return undefined
  }

  const raw = window.localStorage.getItem(storageKey)
  if (!raw) {
    return undefined
  }

  try {
    return JSON.parse(raw) as T
  } catch {
    return undefined
  }
}

function writePersistedState(storageKey: string, value: unknown) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(storageKey, JSON.stringify(value))
}

export function createZodStore<TSchema extends z.ZodType>({
  schema,
  initialState,
  storageKey,
}: CreateZodStoreOptions<TSchema>): ZodStoreApi<TSchema> {
  const persistedState = storageKey ? readPersistedState<unknown>(storageKey) : undefined
  const defaultState = schema.parse(persistedState ?? initialState)
  const store = createStore(defaultState)

  function parseState(state: unknown): ZodState<TSchema> {
    return schema.parse(state)
  }

  function getState() {
    return store.state
  }

  function replaceState(
    updater: ZodState<TSchema> | ((prev: ZodState<TSchema>) => ZodState<TSchema>),
  ) {
    const next =
      typeof updater === 'function'
        ? parseState((updater as (prev: ZodState<TSchema>) => ZodState<TSchema>)(store.state))
        : parseState(updater)

    store.setState(() => next)
  }

  function setState(
    updater:
      | Partial<ZodState<TSchema>>
      | ((prev: ZodState<TSchema>) => Partial<ZodState<TSchema>>),
  ) {
    const patch =
      typeof updater === 'function'
        ? (updater as (prev: ZodState<TSchema>) => Partial<ZodState<TSchema>>)(store.state)
        : updater

    replaceState((prev) => ({ ...prev, ...patch }))
  }

  function reset() {
    replaceState(schema.parse(initialState))
  }

  function useZodStore<TSelected>(selector: (state: ZodState<TSchema>) => TSelected) {
    return useStore(store, selector)
  }

  if (storageKey) {
    store.subscribe(() => {
      writePersistedState(storageKey, store.state)
    })
  }

  return {
    store,
    schema,
    getState,
    setState,
    replaceState,
    reset,
    useZodStore,
  }
}
