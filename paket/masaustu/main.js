/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Masaüstü kabuğu: uygulama dosyaları paketin içinden app:// ile sunulur; ağa hiç çıkılmaz.
const { app, BrowserWindow, Menu, dialog, net, protocol, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const WWW = path.join(__dirname, 'www');
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, allowServiceWorkers: true } },
]);

function about() {
  dialog.showMessageBox({
    type: 'info',
    title: 'Hakkında',
    message: `Hat Bakım Görüntüleyici ${app.getVersion()}`,
    detail: 'Hazırlayanlar: Liva Nur Maden, Ozden Onur Dalgic\n© 2026 Tüm hakları saklıdır.\n\nEğitim ve tanıtım amaçlıdır. Bakım işlerinde geçerli AMM, IPC ve MEL esas alınır.',
  });
}

app.whenReady().then(() => {
  protocol.handle('app', req => {
    const rel = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.normalize(path.join(WWW, rel));
    if (!file.startsWith(WWW + path.sep)) return new Response('', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  // Dış ağ isteklerini engelle
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (_, cb) => cb({ cancel: true }));

  const isMac = process.platform === 'darwin';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(isMac ? [{ role: 'appMenu' }] : []),
    { label: 'Görünüm', submenu: [{ role: 'reload', label: 'Yenile' }, { role: 'togglefullscreen', label: 'Tam ekran' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }] },
    { label: 'Yardım', submenu: [{ label: 'Hakkında', click: about }] },
  ]));

  const win = new BrowserWindow({
    width: 1400, height: 900, backgroundColor: '#0f1720', title: 'Hat Bakım',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) e.preventDefault(); });
  win.loadURL('app://hat-bakim/index.html');
});

app.on('window-all-closed', () => app.quit());
