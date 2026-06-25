import { HeadContent, Scripts, createRootRoute, useRouterState } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import { AppBootstrap } from '../components/AppBootstrap'
import { GlassShell } from '../components/GlassShell'
import appCss from '../styles.css?url'

const isElectron =
  typeof window !== 'undefined' && window.electronAPI?.isElectron === true

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Langpal',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
})

function isAuxRoute(pathname: string) {
  return pathname === '/debug' || pathname === '/help'
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const auxRoute = isAuxRoute(pathname)

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
          {auxRoute ? (
            children
          ) : (
            <AppBootstrap>
              <GlassShell>{children}</GlassShell>
            </AppBootstrap>
          )}
        {!isElectron && (
          <TanStackDevtools
            config={{
              position: "bottom-right",
            }}
            plugins={[
              {
                name: "Tanstack Router",
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        )}
        <Scripts />
      </body>
    </html>
  );
}
