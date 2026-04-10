import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';

let mainWindow: BrowserWindow | null = null;

const isDev = process.env.NODE_ENV !== 'production';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 960,
    height: 700,
    minWidth: 700,
    minHeight: 500,
    title: 'YoTalk',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    backgroundColor: '#1E1E2E',
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Handle Buzz — shake the window
ipcMain.on('buzz:shake', () => {
  if (!mainWindow) return;

  const [startX, startY] = mainWindow.getPosition();
  const shakes = [
    [-8, 0], [8, 0], [-6, 0], [6, 0],
    [-4, 0], [4, 0], [-2, 0], [2, 0], [0, 0],
  ];

  let i = 0;
  const interval = setInterval(() => {
    if (i >= shakes.length || !mainWindow) {
      clearInterval(interval);
      return;
    }
    mainWindow.setPosition(startX + shakes[i][0], startY + shakes[i][1]);
    i++;
  }, 50);
});

// Flash taskbar when window is not focused
ipcMain.on('taskbar:flash', () => {
  if (!mainWindow || mainWindow.isFocused()) return;
  mainWindow.flashFrame(true);
});

// Check if window is focused
ipcMain.handle('window:isFocused', () => {
  return mainWindow?.isFocused() ?? false;
});

// Stop flashing when window gains focus
app.on('browser-window-focus', () => {
  mainWindow?.flashFrame(false);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
