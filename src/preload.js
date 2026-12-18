const { contextBridge, ipcRenderer } = require('electron');
const OUT = ['ready', 'state', 'hit', 'idle', 'tip', 'panel', 'cmd', 'panelReady', 'err', 'needs', 'hungry'];
const IN = ['init', 'geom', 'cur', 'wins', 'cmd', 'hide', 'tip', 'state', 'tab', 'clock', 'needs'];
contextBridge.exposeInMainWorld('api', {
  send: (c, ...a) => { if (OUT.includes(c)) ipcRenderer.send(c, ...a); },
  on: (c, f) => { if (IN.includes(c)) ipcRenderer.on(c, (_e, ...a) => f(...a)); }
});
