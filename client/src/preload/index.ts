import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  buzzShake: () => ipcRenderer.send('buzz:shake'),
});
