// Shadow Survivors - Electron masaustu kabugu + otomatik guncelleme
const { app, BrowserWindow, Menu, ipcMain, globalShortcut } = require('electron');
const path = require('path');

let autoUpdater = null;
try {
  ({ autoUpdater } = require('electron-updater'));
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
} catch (_) {
  autoUpdater = null;
}

let win = null;

function sendUpdaterStatus(payload) {
  if (win && !win.isDestroyed()) {
    win.webContents.send('updater:status', payload);
  }
}

function wireAutoUpdater() {
  if (!autoUpdater) return;
  autoUpdater.on('checking-for-update', () => sendUpdaterStatus({ state: 'checking' }));
  autoUpdater.on('update-available', (info) => sendUpdaterStatus({ state: 'available', version: info && info.version }));
  autoUpdater.on('update-not-available', () => sendUpdaterStatus({ state: 'up-to-date' }));
  autoUpdater.on('download-progress', (p) => sendUpdaterStatus({ state: 'progress', percent: Math.round(p.percent || 0) }));
  autoUpdater.on('update-downloaded', (info) => sendUpdaterStatus({ state: 'downloaded', version: info && info.version }));
  autoUpdater.on('error', () => sendUpdaterStatus({ state: 'offline' }));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 500,
    fullscreen: true,
    backgroundColor: '#07090d',
    title: 'Shadow Survivors',
    icon: path.join(__dirname, '..', 'www', 'icons', 'icon-512.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  win.once('ready-to-show', () => {
    win.show();
    if (app.isPackaged && autoUpdater) {
      setTimeout(() => { autoUpdater.checkForUpdates().catch(() => {}); }, 3500);
    }
  });

  // F11 tam ekran, F12 gelistirici araclari (sadece gelistirme)
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    } else if (input.key === 'F12' && !app.isPackaged) {
      win.webContents.toggleDevTools();
    }
  });

  win.on('closed', () => { win = null; });
}

ipcMain.handle('updater:version', () => app.getVersion());
ipcMain.handle('updater:check', async () => {
  if (!app.isPackaged) {
    sendUpdaterStatus({ state: 'dev' });
    return { state: 'dev' };
  }
  if (!autoUpdater) return { state: 'offline' };
  try {
    await autoUpdater.checkForUpdates();
    return { state: 'checking' };
  } catch (_) {
    sendUpdaterStatus({ state: 'offline' });
    return { state: 'offline' };
  }
});
ipcMain.handle('updater:install', () => {
  if (autoUpdater) autoUpdater.quitAndInstall(false, true);
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    wireAutoUpdater();
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
  app.on('will-quit', () => globalShortcut.unregisterAll());
}
