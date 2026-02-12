const { contextBridge, ipcRenderer } = require('electron');

// Bezpečná komunikácia s main procesom
contextBridge.exposeInMainWorld('electronAPI', {
  saveState: (state) => ipcRenderer.invoke('save-state', state),
  loadState: () => ipcRenderer.invoke('load-state'),
  saveChecklist: (filePath, checklistData) => ipcRenderer.invoke('save-checklist', filePath, checklistData),
  exportChecklist: (filePath, checklistData) => ipcRenderer.invoke('export-checklist', filePath, checklistData),
  openLink: (url) => ipcRenderer.invoke('open-link', url),
  onLoadChecklist: (callback) => {
    ipcRenderer.on('load-checklist', (event, checklist) => {
      callback(checklist);
    });
  },
  onRequestChecklistExport: (callback) => {
    ipcRenderer.on('request-checklist-export', (event, filePath) => {
      callback(filePath);
    });
  },
  onOpenEditDialog: (callback) => {
    ipcRenderer.on('open-edit-dialog', (event) => {
      callback();
    });
  }
});
