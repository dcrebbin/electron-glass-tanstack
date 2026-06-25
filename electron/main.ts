import electron from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { registerDebugLogHandlers } from './debugLog'
import { closeDebugWindow, getDebugWindow, registerDebugWindowHandlers } from './debugWindow'
const { app, BrowserWindow, ipcMain, systemPreferences } = electron

const __dirname = fileURLToPath(new URL('.', import.meta.url))

const isDev = !app.isPackaged

let mainWindow: BrowserWindow | null = null

function createWindow() {
  const isMac = process.platform === 'darwin'
  const isWindows = process.platform === 'win32'

  mainWindow = new BrowserWindow({
    width: 720,
    height: 340,
    minWidth: 320,
    minHeight: 150,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    hasShadow: true,
    ...(isWindows
      ? {
          roundedCorners: true,
          backgroundMaterial: 'acrylic',
        }
      : {}),
    ...(isMac
      ? {
          vibrancy: 'hud',
          visualEffectState: 'active',
        }
      : {}),
    webPreferences: {
      preload: join(__dirname, 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: !isDev,
    },
  })

  const devServerUrl = process.env.VITE_DEV_SERVER_URL

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl)
  } else if (isDev) {
    mainWindow.loadURL('http://localhost:3000')
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/client/_shell.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

ipcMain.handle('window:minimize', () => {
  mainWindow?.minimize()
})

ipcMain.handle('window:close', () => {
  mainWindow?.close()
})

ipcMain.handle('window:toggle-always-on-top', () => {
  if (!mainWindow) return false

  const next = !mainWindow.isAlwaysOnTop()
  mainWindow.setAlwaysOnTop(next)
  return next
})

ipcMain.handle('window:get-always-on-top', () => {
  return mainWindow?.isAlwaysOnTop() ?? false
})

registerDebugWindowHandlers(() => mainWindow)
registerDebugLogHandlers(getDebugWindow)

app.on('before-quit', () => {
  closeDebugWindow()
})

app.whenReady().then(async () => {
  if (process.platform === 'darwin') {
    systemPreferences.getMediaAccessStatus('screen')
  }

  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})
