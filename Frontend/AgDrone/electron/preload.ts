import { ipcRenderer, contextBridge } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },

  // You can expose other APTs you need here.
  // ...
})

contextBridge.exposeInMainWorld('fs', {
  readFile: (path: string, encoding?: string) => ipcRenderer.invoke('fs:readFile', path, encoding),
  readFileBytes: (path: string) => ipcRenderer.invoke("fs:readFileBytes", path),
  writeFile: (path: string, data: string, encoding?: string) => ipcRenderer.invoke('fs:writeFile', path, data, encoding),
  listFiles: (path: string) => ipcRenderer.invoke('fs:listFiles', path),
});

contextBridge.exposeInMainWorld('drivelist', {
  list: () => ipcRenderer.invoke('drivelist:list'),
});

contextBridge.exposeInMainWorld('electronAPI', {
  captureMapRegion: (rect: Electron.Rectangle) => ipcRenderer.invoke('capture-map-region', rect),
});