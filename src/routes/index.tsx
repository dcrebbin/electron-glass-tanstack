import { createFileRoute } from '@tanstack/react-router'
import { TestingView } from '#/views/TestingView'

export const Route = createFileRoute('/')({ component: Home })

function Home() {

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden mb-4">
        <TestingView />
      </div>
    </div>
  )
}
