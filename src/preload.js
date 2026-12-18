const { contextBridge, ipcRenderer } = require('electron');
const OUT = ['ready', 'state', 'hit', 'idle', 'tip', 'panel', 'cmd', 'panelReady', 'err'];
const IN = ['init', 'geom', 'cur', 'wins', 'cmd', 'hide', 'tip', 'state', 'tab'];
contextBridge.exposeInMainWorld('api', {
  send: (c, ...a) => { if (OUT.includes(c)) ipcRenderer.send(c, ...a); },
  on: (c, f) => { if (IN.includes(c)) ipcRenderer.on(c, (_e, ...a) => f(...a)); }
});
