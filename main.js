const { app, BrowserWindow, ipcMain, dialog, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

let mainWindow;

function createWindow() {
  // Vytvor okno
  mainWindow = new BrowserWindow({
    width: 420,
    height: 700,
    x: 100,
    y: 100,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    // Floating window - vždy na vrchu
    alwaysOnTop: true,
    // Bez rámčeka - čistý dizajn
    frame: true,
    // Priehľadnosť (voliteľne)
    transparent: false,
    // Ikona
    icon: path.join(__dirname, 'icon.png')
  });

  // Načítaj HTML
  mainWindow.loadFile('index.html');

  // DevTools (vypnuté - iba pre development)
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Vytvor menu
  createMenu();
}

function createMenu() {
  const template = [
    {
      label: 'Súbor',
      submenu: [
        {
          label: 'Nahrať checklist...',
          accelerator: 'CmdOrCtrl+O',
          click: () => openChecklistFile()
        },
        {
          label: 'Uložiť checklist...',
          accelerator: 'CmdOrCtrl+S',
          click: () => saveChecklistFile()
        },
        {
          label: 'Exportovať checklist...',
          accelerator: 'CmdOrCtrl+E',
          click: () => exportChecklistFile()
        },
        { type: 'separator' },
        {
          label: 'Skončiť',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Úpravy',
      submenu: [
        {
          label: 'Editovať checklist',
          accelerator: 'CmdOrCtrl+E',
          click: () => editChecklist()
        }
      ]
    },
    {
      label: 'Pomoc',
      submenu: [
        {
          label: 'O aplikácii',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'O aplikácii',
              message: 'Checklist',
              detail: 'Verzia 1.0.0\nFloating checklist aplikácia'
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

async function openChecklistFile() {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Checklist súbory', extensions: ['json'] },
      { name: 'Všetky súbory', extensions: ['*'] }
    ]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const filePath = result.filePaths[0];
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      const checklist = JSON.parse(data);
      mainWindow.webContents.send('load-checklist', checklist);
    } catch (err) {
      dialog.showErrorBox('Chyba', 'Chyba pri načítaní súboru: ' + err.message);
    }
  }
}

async function saveChecklistFile() {
  const result = await dialog.showSaveDialog(mainWindow, {
    properties: ['createDirectory'],
    filters: [
      { name: 'Checklist súbory', extensions: ['json'] },
      { name: 'Všetky súbory', extensions: ['*'] }
    ]
  });

  if (!result.canceled && result.filePath) {
    try {
      mainWindow.webContents.send('request-checklist-data');
    } catch (err) {
      dialog.showErrorBox('Chyba', 'Chyba pri ukladaní súboru: ' + err.message);
    }
  }
}

async function exportChecklistFile() {
  const result = await dialog.showSaveDialog(mainWindow, {
    properties: ['createDirectory'],
    filters: [
      { name: 'Checklist súbory', extensions: ['json'] },
      { name: 'Všetky súbory', extensions: ['*'] }
    ]
  });

  if (!result.canceled && result.filePath) {
    try {
      mainWindow.webContents.send('request-checklist-export', result.filePath);
    } catch (err) {
      dialog.showErrorBox('Chyba', 'Chyba pri exportovaní súboru: ' + err.message);
    }
  }
}

function editChecklist() {
  mainWindow.webContents.send('open-edit-dialog');
}

// Aplikácia startup
app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// IPC - Ulož stav
ipcMain.handle('save-state', (event, state) => {
  // Stav sa uloží do userData
  const userData = app.getPath('userData');
  const filePath = path.join(userData, 'checklist-state.json');
  fs.writeFileSync(filePath, JSON.stringify(state));
  return true;
});

// IPC - Načítaj stav
ipcMain.handle('load-state', (event) => {
  const userData = app.getPath('userData');
  const filePath = path.join(userData, 'checklist-state.json');
  
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Chyba pri načítaní stavu:', err);
  }
  
  return null;
});

// IPC - Otvor link v Google Chrome (fallback: default browser)
ipcMain.handle('open-link', async (event, url) => {
  try {
    const chromePaths = [
      'C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe',
      'C:\\\\Program Files (x86)\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe'
    ];
    const chromeExe = chromePaths.find(p => fs.existsSync(p));
    if (chromeExe) {
      execFile(chromeExe, [url], { windowsHide: true });
    } else {
      await shell.openExternal(url);
    }
    return true;
  } catch (err) {
    console.error('Chyba open-link:', err);
    try { await shell.openExternal(url); } catch {}
    return false;
  }
});

// IPC - Ulož checklist
ipcMain.handle('save-checklist', (event, filePath, checklistData) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(checklistData, null, 2), 'utf8');
    dialog.showMessageBox(mainWindow, {
      type: 'info',
      title: 'Úspech',
      message: 'Checklist bol úspešne uložený.'
    });
    return true;
  } catch (err) {
    dialog.showErrorBox('Chyba', 'Chyba pri ukladaní checklistu: ' + err.message);
    return false;
  }
});

// IPC - Exportuj checklist
ipcMain.handle('export-checklist', (event, filePath, checklistData) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(checklistData, null, 2), 'utf8');
    dialog.showMessageBox(mainWindow, {
      type: 'info',
      title: 'Úspech',
      message: 'Checklist bol úspešne exportovaný.'
    });
    return true;
  } catch (err) {
    dialog.showErrorBox('Chyba', 'Chyba pri exportovaní checklistu: ' + err.message);
    return false;
  }
});

