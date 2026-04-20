import { fileURLToPath } from 'url';
import path, { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

import { app, BrowserWindow, ipcMain, screen } from 'electron'
import { promises as fs } from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const drivelist = require('drivelist');
  
// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

ipcMain.handle('fs:readFile', async (_event, path, encoding = 'utf-8') => {
  try {
    return await fs.readFile(path, encoding);
  } catch (err) {
    console.error(`Error reading file at ${path}:`, err);
    return null;
  }
});

ipcMain.handle('fs:readFileBytes', async (_event, path) => {
  try {
    return await fs.readFile(path);
  } catch (err) {
    console.error(`Error reading file at ${path}:`, err);
    return null;
  }
});

ipcMain.handle('fs:writeFile', async (_event, path, data, encoding = 'utf-8') => {
  try {
    await fs.writeFile(path, data, encoding);
    return true;
  } catch (err) {
    console.error(`Error writing file at ${path}:`, err);
    return null;
  }
});

ipcMain.handle('fs:listFiles', async (_event, path) => {
  try {
    const files = await fs.readdir(path);
    return files;
  } catch (err) {
    console.error(`Error listing files in ${path}:`, err);
    return null;
  }
});

ipcMain.handle('drivelist:list', async () => {
  try {
    return await drivelist.list();
  } catch (err) {
    console.error('Error listing drives:', err);
    return null;
  }
});

ipcMain.handle('capture-map-region', async (event, rect) => {
  const webContents = event.sender;

  // Capture the specified region of the webContents
  const nativeImage = await webContents.capturePage(rect);
  return nativeImage.toDataURL();
});


let win: BrowserWindow | null

function createWindow() {
  // size the window to the primary display work area
  const primary = screen.getPrimaryDisplay()
  const { width, height } = primary.workAreaSize
  
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    autoHideMenuBar: true,
    width,
    height,
    x: primary.workArea.x,
    y: primary.workArea.y,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)
