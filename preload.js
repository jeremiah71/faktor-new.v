const { contextBridge, ipcRenderer, webFrame } = require('electron');

contextBridge.exposeInMainWorld('nativeBox', (type, msg) => ipcRenderer.sendSync('box', type, msg));
webFrame.executeJavaScript(
  "window.alert=function(m){nativeBox('alert',m)};window.confirm=function(m){return nativeBox('confirm',m)};"
);
