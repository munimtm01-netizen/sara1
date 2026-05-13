const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // File operations
  savePng: (data) => ipcRenderer.invoke('file:save-png', data),
  saveBulkFile: (data) => ipcRenderer.invoke('bulk:save-file', data),
  openDialog: (options) => ipcRenderer.invoke('file:open-dialog', options),
  folderDialog: () => ipcRenderer.invoke('file:folder-dialog'),
  openFolder: (folderPath) => ipcRenderer.invoke('file:open-folder', folderPath),
  readFile: (filePath) => ipcRenderer.invoke('file:read', filePath),

  // Database operations
  saveTemplate: (template) => ipcRenderer.invoke('db:save-template', template),
  getTemplates: () => ipcRenderer.invoke('db:get-templates'),
  deleteTemplate: (id) => ipcRenderer.invoke('db:delete-template', id),
  getSetting: (key) => ipcRenderer.invoke('db:get-setting', key),
  setSetting: (key, value) => ipcRenderer.invoke('db:set-setting', key, value),

  // Bulk export (ZIP)
  exportZip: (folderPath) => ipcRenderer.invoke('export:zip', folderPath),

  // Platform info
  platform: process.platform,
})
