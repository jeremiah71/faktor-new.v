const { app, BrowserWindow, shell, ipcMain, dialog, Menu, nativeTheme } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) app.quit();
let win;

function external(url) {
  if (/^(tel|sms|mailto|https?):/i.test(url)) shell.openExternal(url).catch(() => {});
}

// پنجره‌های پیام بومی (رفع مشکل از کار افتادن کادرهای متن بعد از alert در ویندوز)
ipcMain.on('box', (e, type, msg) => {
  const ask = type === 'confirm';
  const r = dialog.showMessageBoxSync(win, {
    message: String(msg), title: 'فاکتور',
    buttons: ask ? ['بله', 'خیر'] : ['باشه'], cancelId: ask ? 1 : 0
  });
  e.returnValue = r === 0;
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  nativeTheme.themeSource = 'dark';
  win = new BrowserWindow({
    width: 430, height: 930, useContentSize: true, backgroundColor: '#101723',
    icon: path.join(__dirname, 'app', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.webContents.setWindowOpenHandler(({ url }) => { external(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file:')) { e.preventDefault(); external(url); }
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
});

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
