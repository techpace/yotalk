import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  buzzShake: () => ipcRenderer.send('buzz:shake'),
  flashTaskbar: () => ipcRenderer.send('taskbar:flash'),
  isFocused: () => ipcRenderer.invoke('window:isFocused'),
});
