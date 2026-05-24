// preload.js — Secure context bridge
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('chronosDesktop', {
  getDbPath:   () => ipcRenderer.invoke('get-db-path'),
  getDataDir:  () => ipcRenderer.invoke('get-data-dir'),
  openDataDir: () => ipcRenderer.invoke('open-data-dir'),
  backupDb:    () => ipcRenderer.invoke('backup-db'),
  restoreDb:   () => ipcRenderer.invoke('restore-db'),
  isDesktop:   true,
});
