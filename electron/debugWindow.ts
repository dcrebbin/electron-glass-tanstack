import electron from 'electron'

import { createAuxWindowOptions, loadAuxWindowContent, positionWindowNearMain } from './auxWindow'

const { BrowserWindow, ipcMain } = electron

const DEBUG_WIDTH = 640
const DEBUG_HEIGHT = 480

let debugWindow: BrowserWindow | null = null
let getMainWindowRef: (() => BrowserWindow | null) | null = null

export function getDebugWindow() {
  return debugWindow && !debugWindow.isDestroyed() ? debugWindow : null
}

export function closeDebugWindow() {
  if (debugWindow && !debugWindow.isDestroyed()) {
    debugWindow.close()
  }

  debugWindow = null
}

function showDebugWindow(window: BrowserWindow) {
  const mainWindow = getMainWindowRef?.()
  if (mainWindow && !mainWindow.isDestroyed()) {
    positionWindowNearMain(window, mainWindow, DEBUG_WIDTH, DEBUG_HEIGHT)
  }

  window.show()
  window.focus()
}

function createDebugWindow() {
  const window = new BrowserWindow(createAuxWindowOptions(DEBUG_WIDTH, DEBUG_HEIGHT))

  window.on('closed', () => {
    debugWindow = null
  })

  window.once('ready-to-show', () => {
    showDebugWindow(window)
  })

  loadAuxWindowContent(window, '/debug')
  debugWindow = window
  return window
}

export function registerDebugWindowHandlers(getMainWindow: () => BrowserWindow | null) {
  getMainWindowRef = getMainWindow

  ipcMain.handle('debug-window:open', () => {
    if (debugWindow && !debugWindow.isDestroyed()) {
      showDebugWindow(debugWindow)
      return { open: true }
    }

    createDebugWindow()
    return { open: true }
  })

  ipcMain.handle('debug-window:close', () => {
    closeDebugWindow()
    return { open: false }
  })

  ipcMain.handle('debug-window:get-status', () => {
    return {
      open: debugWindow !== null && !debugWindow.isDestroyed(),
    }
  })
}
