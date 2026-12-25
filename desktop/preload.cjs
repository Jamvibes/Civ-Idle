const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld(
  'civDesktop',
  Object.freeze({
    unlock: (id) => ipcRenderer.send('threads:achievement', id),
    loadThreads: () => ipcRenderer.invoke('threads:load'),
    saveThreads: (data) => ipcRenderer.invoke('threads:save', data),
    loadSave: () => ipcRenderer.invoke('save:load'),
    saveGame: (raw) => ipcRenderer.invoke('save:write', raw),
  }),
);
