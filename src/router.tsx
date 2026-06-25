import { createHashHistory, createRouter as createTanStackRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

function createHistory() {
  if (typeof window !== 'undefined' && window.electronAPI?.isElectron) {
    return createHashHistory()
  }

  return undefined
}

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    history: createHistory(),
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
