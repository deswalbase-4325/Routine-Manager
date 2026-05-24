// main.js — Chronos Desktop App
// Starts PHP built-in server, opens app in Electron window

const { app, BrowserWindow, Menu, Tray, shell, dialog, ipcMain } = require('electron');
const path   = require('path');
const fs     = require('fs');
const { spawn, exec } = require('child_process');
const http   = require('http');
const os     = require('os');

// ── Config ────────────────────────────────────────────────────
const APP_PORT    = 8787;
const APP_URL     = `http://127.0.0.1:${APP_PORT}`;
const IS_DEV      = process.env.NODE_ENV === 'development';
const IS_PACKAGED = app.isPackaged;

// ── Paths ─────────────────────────────────────────────────────
// When packaged, resources live in process.resourcesPath
// When dev, they live relative to this file
const RESOURCES = IS_PACKAGED
  ? process.resourcesPath
  : path.join(__dirname);

const PHP_DIR  = path.join(RESOURCES, 'php');
const APP_DIR  = path.join(RESOURCES, 'app');

// PHP executable path (Windows)
const PHP_BIN  = path.join(PHP_DIR, 'php.exe');

// User data dir — where the SQLite database lives
const DATA_DIR = path.join(app.getPath('userData'), 'data');
const DB_PATH  = path.join(DATA_DIR, 'chronos.db');

let mainWindow  = null;
let phpProcess  = null;
let tray        = null;
let appReady    = false;

// ── Ensure data directory exists ──────────────────────────────
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// ── Start PHP built-in server ─────────────────────────────────
function startPHP() {
  return new Promise((resolve, reject) => {
    ensureDataDir();

    // Write a .env file into the app dir so PHP can find the DB
    const envContent = [
      `DB_PATH=${DB_PATH}`,
      `APP_PORT=${APP_PORT}`,
      `APP_DEBUG=false`,
      `APP_TIMEZONE=UTC`,
      `APP_NAME=Chronos`,
    ].join('\n');

    const envPath = path.join(APP_DIR, '.env');
    fs.writeFileSync(envPath, envContent, 'utf8');

    if (!fs.existsSync(PHP_BIN)) {
      reject(new Error(
        `PHP not found at: ${PHP_BIN}\n\nPlease download PHP 8.x for Windows and place it in the php/ folder.`
      ));
      return;
    }

    // PHP built-in server: php.exe -S 127.0.0.1:8787 -t app/public app/public/index.php
    phpProcess = spawn(PHP_BIN, [
      '-S', `127.0.0.1:${APP_PORT}`,
      '-t', path.join(APP_DIR, 'public'),
      path.join(APP_DIR, 'public', 'router.php'),
    ], {
      cwd: APP_DIR,
      env: {
        ...process.env,
        CHRONOS_DB_PATH: DB_PATH,
        CHRONOS_APP_DIR: APP_DIR,
      },
      windowsHide: true,  // hide PHP console window
    });

    phpProcess.stdout.on('data', d => { if (IS_DEV) console.log('[PHP]', d.toString()); });
    phpProcess.stderr.on('data', d => { if (IS_DEV) console.log('[PHP ERR]', d.toString()); });

    phpProcess.on('error', err => reject(err));

    // Poll until PHP is ready
    let attempts = 0;
    const poll = setInterval(() => {
      attempts++;
      http.get(APP_URL, res => {
        clearInterval(poll);
        resolve();
      }).on('error', () => {
        if (attempts > 30) {
          clearInterval(poll);
          reject(new Error('PHP server failed to start after 15 seconds.'));
        }
      });
    }, 500);
  });
}

// ── Stop PHP server ───────────────────────────────────────────
function stopPHP() {
  if (phpProcess) {
    phpProcess.kill('SIGTERM');
    phpProcess = null;
  }
}

// ── Create main window ────────────────────────────────────────
function createWindow() {
  mainWindow = new BrowserWindow({
    width:  1440,
    height: 900,
    minWidth:  800,
    minHeight: 600,
    title: 'Chronos',
    icon:  path.join(__dirname, 'build', 'icon.ico'),
    frame: true,
    show:  false,   // don't show until loaded
    backgroundColor: '#0f0f13',
    webPreferences: {
      preload:            path.join(__dirname, 'preload.js'),
      contextIsolation:   true,
      nodeIntegration:    false,
      webSecurity:        true,
    },
  });

  // Remove default menu bar
  Menu.setApplicationMenu(null);

  // Show loading screen immediately
  mainWindow.loadFile('loading.html');
  mainWindow.show();

  mainWindow.on('closed', () => { mainWindow = null; });

  // Right-click context menu
  mainWindow.webContents.on('context-menu', (e, params) => {
    const menu = Menu.buildFromTemplate([
      { label: 'Back',    enabled: mainWindow.webContents.canGoBack(),    click: () => mainWindow.webContents.goBack() },
      { label: 'Forward', enabled: mainWindow.webContents.canGoForward(), click: () => mainWindow.webContents.goForward() },
      { type: 'separator' },
      { label: 'Reload',  click: () => mainWindow.webContents.reload() },
      { type: 'separator' },
      { label: IS_DEV ? 'DevTools' : 'Reload App', click: () => {
          if (IS_DEV) mainWindow.webContents.openDevTools();
          else mainWindow.webContents.reload();
      }},
    ]);
    menu.popup();
  });
}

// ── Tray icon ─────────────────────────────────────────────────
function createTray() {
  const iconPath = path.join(__dirname, 'build', 'icon.ico');
  if (!fs.existsSync(iconPath)) return;

  tray = new Tray(iconPath);
  tray.setToolTip('Chronos — Personal Workspace');

  const menu = Menu.buildFromTemplate([
    { label: 'Open Chronos', click: () => {
        if (mainWindow) { mainWindow.show(); mainWindow.focus(); }
        else createWindow();
    }},
    { type: 'separator' },
    { label: `Data: ${DB_PATH}`, enabled: false },
    { label: 'Open Data Folder', click: () => shell.openPath(DATA_DIR) },
    { type: 'separator' },
    { label: 'Quit', click: () => { app.isQuiting = true; app.quit(); } },
  ]);

  tray.setContextMenu(menu);
  tray.on('double-click', () => {
    if (mainWindow) { mainWindow.show(); mainWindow.focus(); }
  });
}

// ── IPC handlers (called from renderer via preload) ───────────
ipcMain.handle('get-db-path',   () => DB_PATH);
ipcMain.handle('get-data-dir',  () => DATA_DIR);
ipcMain.handle('open-data-dir', () => shell.openPath(DATA_DIR));

ipcMain.handle('backup-db', async () => {
  const { filePath } = await dialog.showSaveDialog({
    title:       'Backup Chronos Database',
    defaultPath: path.join(os.homedir(), 'Desktop', `chronos-backup-${Date.now()}.db`),
    filters:     [{ name: 'SQLite Database', extensions: ['db'] }],
  });
  if (filePath) {
    fs.copyFileSync(DB_PATH, filePath);
    return { success: true, path: filePath };
  }
  return { success: false };
});

ipcMain.handle('restore-db', async () => {
  const { filePaths } = await dialog.showOpenDialog({
    title:       'Restore Chronos Database',
    filters:     [{ name: 'SQLite Database', extensions: ['db'] }],
    properties:  ['openFile'],
  });
  if (filePaths && filePaths[0]) {
    stopPHP();
    fs.copyFileSync(filePaths[0], DB_PATH);
    await startPHP();
    if (mainWindow) mainWindow.loadURL(APP_URL);
    return { success: true };
  }
  return { success: false };
});

// ── App lifecycle ─────────────────────────────────────────────
app.whenReady().then(async () => {
  createWindow();
  createTray();

  try {
    await startPHP();
    if (mainWindow) {
      mainWindow.loadURL(APP_URL);
    }
  } catch (err) {
    dialog.showErrorBox('Chronos — Startup Error', err.message);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  // On Windows: keep running in tray
  if (process.platform !== 'darwin' && !tray) {
    stopPHP();
    app.quit();
  }
});

app.on('before-quit', () => {
  stopPHP();
});

app.on('activate', () => {
  if (!mainWindow) createWindow();
});
