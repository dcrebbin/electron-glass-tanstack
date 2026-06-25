import { createFileRoute } from '@tanstack/react-router'

import { DebugLogView } from '../views/DebugLogView'

export const Route = createFileRoute('/debug')({
  component: DebugLogView,
})
