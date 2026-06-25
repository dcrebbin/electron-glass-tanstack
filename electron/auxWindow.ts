import electron from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export function loadAuxWindowContent(window: BrowserWindow, hash: string) {
  const devServerUrl = process.env.VITE_DEV_SERVER_URL
  if (devServerUrl) {
    void window.loadURL(`${devServerUrl}#${hash}`)
    return
  }
  const isDev = !electron.app.isPackaged

  if (isDev) {
    void window.loadURL(`http://localhost:1420#${hash}`)
    return
  }
  void window.loadFile(join(__dirname, '../dist/client/_shell.html'), { hash })
}

export function createAuxWindowOptions(width: number, height: number) {
  const isMac = process.platform === 'darwin'
  const isWindows = process.platform === 'win32'

  return {
    width,
    height,
    minWidth: 320,
    minHeight: 240,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    hasShadow: true,
    show: false,
    ...(isWindows
      ? {
          roundedCorners: true,
          backgroundMaterial: 'acrylic' as const,
        }
      : {}),
    ...(isMac
      ? {
          vibrancy: 'hud' as const,
          visualEffectState: 'active' as const,
        }
      : {}),
    webPreferences: {
      preload: join(__dirname, 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  }
}

export function positionWindowNearMain(
  window: BrowserWindow,
  mainWindow: BrowserWindow,
  width: number,
  height: number,
) {
  const mainBounds = mainWindow.getBounds()
  const x = mainBounds.x + Math.round((mainBounds.width - width) / 2)
  const y = mainBounds.y + Math.round((mainBounds.height - height) / 2)

  window.setBounds({
    x: Math.max(0, x),
    y: Math.max(0, y),
    width,
    height,
  })
}
