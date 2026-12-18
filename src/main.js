const { app, BrowserWindow, Tray, Menu, screen, ipcMain, globalShortcut, nativeImage, shell, net, Notification, powerMonitor } = require('electron');
const path = require('path'), fs = require('fs');
const ledges = require('./ledges'), reader = require('./windows');
const mac = process.platform === 'darwin', win = process.platform === 'win32', KEY = 'Control+Alt+M';
const TOYS = [['yarn', 'Cuộn len'], ['ball', 'Bóng chuông'], ['mouse', 'Chuột bông'], ['laser', 'Đèn laser'], ['wand', 'Cần câu lông vũ'], ['fish', 'Thả cá'], ['bfly', 'Bướm'], ['plant', 'Chậu cây'], ['mug', 'Cốc cà phê']];
if (!app.requestSingleInstanceLock()) app.exit(0);

let over, panel, tray, wins, quitting = false, area, data = {}, live = { tool: null, live: [] }, hideFs = false, last = '', lastWins = '', timers = [];
const file = () => path.join(app.getPath('userData'), 'meo.json');
const load = () => { try { data = JSON.parse(fs.readFileSync(file(), 'utf8')); } catch { data = {}; } data.fs ??= true; };
let st; const store = () => { clearTimeout(st); st = setTimeout(write, 400); };
const write = () => { try { fs.writeFileSync(file() + '.tmp', JSON.stringify(data)); fs.renameSync(file() + '.tmp', file()); } catch (e) { console.error(e.message); } };
const on = () => data.state?.on !== false;
/* ban portable giai nen ra thu muc tam, nen phai tro ve file .exe goc */
const LOGIN = win ? { path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath, args: ['--hidden'] } : {};
const sys = () => ({ auto: app.getLoginItemSettings(LOGIN).openAtLogin, fs: data.fs, mac, version: app.getVersion(), update: upd, checking, checked, errs: errs.slice(-8) });
/* ---- loi: ghi vao file meo-loi.txt canh file cai dat de con xem lai ---- */
const errs = [];
function logErr(m) { m = String(m).slice(0, 1500); if (errs.includes(m)) return; errs.push(m); console.error(m);
  try { const f = path.join(app.getPath('userData'), 'meo-loi.txt'); if (fs.existsSync(f) && fs.statSync(f).size > 200000) fs.renameSync(f, f + '.cu'); fs.appendFileSync(f, new Date().toISOString() + ' v' + app.getVersion() + ' ' + process.platform + '\n' + m + '\n\n'); } catch {}
  setTimeout(ui, 0); }
process.on('uncaughtException', e => logErr('main: ' + (e.stack || e)));
/* ---- ban moi: hoi GitHub ban phat hanh moi nhat cua minhanh12o/meo-duoi-chuot ---- */
const REPO = 'minhanh12o/meo-duoi-chuot', PAGE = `https://github.com/${REPO}/releases/latest`;
let upd = null, checking = false, checked = false;
const newer = (a, b) => { const p = s => String(s).replace(/^v/, '').split('.').map(n => parseInt(n) || 0); const x = p(a), y = p(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
async function check(loud) {
  if (checking) return; checking = true; ui();
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { 'User-Agent': 'MeoDuoiChuot', Accept: 'application/vnd.github+json' } });
    checked = true;
    if (r.ok) { const j = await r.json(), v = String(j.tag_name || '').replace(/^v/, '');
      if (newer(v, app.getVersion())) { const want = mac ? new RegExp(`Mac-${process.arch}.*\\.dmg$`) : /Windows.*\.exe$/, a = (j.assets || []).find(x => want.test(x.name));
        const was = upd && upd.v; upd = { v, url: a ? a.browser_download_url : j.html_url, page: j.html_url };
        if (was !== v && Notification.isSupported()) { const n = new Notification({ title: 'Mèo Đuổi Chuột có bản mới ' + v, body: 'Bấm để tải về.' }); n.on('click', () => openUpdate()); n.show(); } }
      else upd = null; }
    else if (loud && r.status !== 404) toOver('tip', 'Chưa kiểm tra được bản mới (mã ' + r.status + ').');
  } catch (e) { if (loud) toOver('tip', 'Chưa kiểm tra được bản mới. Kiểm tra mạng rồi thử lại.'); }
  checking = false; ui();
}
const openUpdate = () => { const u = upd ? upd.url : PAGE; if (/^https:\/\/github\.com\//.test(u)) shell.openExternal(u); };
const toOver = (...a) => over && !over.isDestroyed() && over.webContents.send(...a);
const toPanel = (...a) => panel && !panel.isDestroyed() && panel.webContents.send(...a);
const ui = () => { if (data.state) toPanel('state', data.state, live, sys()); trayMenu(); };
const display = () => screen.getAllDisplays().find(d => d.id === data.display) || screen.getPrimaryDisplay();

function place() {
  area = display().workArea;
  if (!over || over.isDestroyed()) return;
  over.setBounds(area); toOver('geom', area.width, area.height); last = lastWins = '';
}
function makeOverlay() {
  area = display().workArea;
  over = new BrowserWindow({ ...area, show: false, frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false, resizable: false, movable: false, minimizable: false, maximizable: false, fullscreenable: false,
    skipTaskbar: true, focusable: false, alwaysOnTop: true, title: 'Mèo', ...(mac ? { type: 'panel' } : {}), webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false } });
  over.setAlwaysOnTop(true, mac ? 'floating' : 'screen-saver');
  if (mac) over.setVisibleOnAllWorkspaces(true, { skipTransformProcessType: true });
  over.setIgnoreMouseEvents(true);
  over.webContents.on('render-process-gone', (e, d) => { logErr('overlay crashed: ' + (d && d.reason)); if (!quitting) over.reload(); });
  over.loadFile(path.join(__dirname, 'overlay.html'));
  let skip = ''; if (win) { const b = over.getNativeWindowHandle(); skip = String(b.length === 8 ? b.readBigInt64LE() : b.readInt32LE()); }
  wins = reader(skip);
}
function openPanel(tab) {
  if (!panel || panel.isDestroyed()) {
    const a = display().workArea;
    panel = new BrowserWindow({ width: 392, height: Math.min(730, a.height - 40), x: a.x + a.width - 416, y: a.y + 24, minWidth: 360, minHeight: 420, maxWidth: 560, show: false, title: 'Nhà mèo', backgroundColor: '#fffaf4', fullscreenable: false, maximizable: false, autoHideMenuBar: true,
      icon: path.join(__dirname, '../assets/icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js') } });
    panel.setMenuBarVisibility(false);
    panel.on('close', e => { if (!quitting) { e.preventDefault(); panel.hide(); } });
    panel.once('ready-to-show', () => { panel.show(); panel.focus(); if (tab) toPanel('tab', tab); });
    panel.loadFile(path.join(__dirname, 'panel.html'));
    return;
  }
  if (panel.isMinimized()) panel.restore();
  panel.show(); panel.focus(); if (tab) toPanel('tab', tab);
}
const cmd = (...a) => { if (a[0] === 'power' ? a[1] ?? !on() : a[0] === 'choose') show(); toOver('cmd', ...a); };
const show = () => { if (over && !over.isDestroyed() && !hideFs && !over.isVisible()) { over.showInactive(); if (win) over.setAlwaysOnTop(true, 'screen-saver'); } };

function trayMenu() {
  if (!tray) return;
  const s = data.state || { n: 1, o: {}, sl: [] }, names = (s.sl || []).slice(0, s.n).map(x => x[2] || 'Mèo').join(' và ');
  const m = Menu.buildFromTemplate([
    ...(upd ? [{ label: `Có bản mới ${upd.v}: tải về`, click: openUpdate }, { type: 'separator' }] : []),
    { label: on() ? 'Đang chơi: ' + names : 'Mèo đang tắt', enabled: false },
    { label: on() ? 'Tắt mèo' : 'Bật mèo', accelerator: KEY, registerAccelerator: false, click: () => cmd('power', !on()) },
    { label: 'Cho mèo ăn', enabled: on(), click: () => cmd('feed') },
    { label: 'Cho mèo ngủ yên', type: 'checkbox', checked: !!s.o?.nap, enabled: on(), click: () => cmd('opt', 'nap') },
    { type: 'separator' },
    { label: 'Số mèo', submenu: [1, 2, 3, 4, 5].map(n => ({ label: n + ' mèo', type: 'radio', checked: s.n === n, click: () => cmd('set', { n }) })) },
    { label: 'Độ nghịch', submenu: [[1, 'Hiền'], [2, 'Vừa'], [3, 'Nghịch']].map(([v, l]) => ({ label: l, type: 'radio', checked: (s.o?.act || 3) === v, click: () => cmd('opt', 'act', v) })) },
    { type: 'separator' },
    { label: 'Đồ chơi', enabled: on(), submenu: TOYS.map(([k, n]) => k === 'fish' ? { label: n, click: () => cmd('toy', k) } : { label: n, type: 'checkbox', checked: live.tool === k || live.live.includes(k), click: () => cmd('toy', k) }) },
    { label: 'Mở Nhà mèo…', click: () => openPanel() },
    ...(screen.getAllDisplays().length > 1 ? [{ label: 'Mèo ở màn hình', submenu: screen.getAllDisplays().map((d, i) => ({ label: `Màn hình ${i + 1} (${d.size.width}×${d.size.height})`, type: 'radio', checked: d.id === display().id, click: () => { data.display = d.id; store(); place(); } })) }] : []),
    { type: 'separator' }, { label: `Mèo Đuổi Chuột ${app.getVersion()} · tác giả Minh Anh (Minhanh12o)`, enabled: false },
    { label: 'Kiểm tra bản mới', click: () => check(true) },
    { type: 'separator' }, { label: 'Thoát hẳn', click: () => app.quit() }
  ]);
  tray.setContextMenu(m); tray.setToolTip(on() ? 'Mèo Đuổi Chuột: đang bật' : 'Mèo Đuổi Chuột: đang tắt');
  if (!mac) tray.setImage(icon(on()));
}
const icon = o => { const i = nativeImage.createFromPath(path.join(__dirname, '../assets', mac ? 'trayTemplate.png' : o ? 'tray.png' : 'trayoff.png')); if (mac) i.setTemplateImage(true); return i; };

function poll() {
  if (!over || over.isDestroyed() || !over.isVisible()) return;
  const p = screen.getCursorScreenPoint(), k = p.x + ',' + p.y;
  if (k !== last) { last = k; toOver('cur', p.x - area.x, p.y - area.y); }
}
function look() {
  if (!over || over.isDestroyed() || !on() && !over.isVisible()) return;
  let r; try { r = wins.read(); } catch (e) { console.error(e.message); r = { list: [], front: null }; }
  const dip = b => win ? { ...b, ...(q => ({ x: q.x, y: q.y, w: q.width, h: q.height }))(screen.screenToDipRect(null, { x: b.x, y: b.y, width: b.w, height: b.h })) } : b;
  const d = display().bounds, f = r.front && dip(r.front), full = !!(data.fs && f && f.x <= d.x && f.y <= d.y && f.x + f.w >= d.x + d.width && f.y + f.h >= d.y + d.height);
  if (full !== hideFs) { hideFs = full; if (full) over.hide(); toOver('hide', full); if (!full && on()) show(); }
  if (full) return;
  const l = ledges(r.list.map(dip), area), j = JSON.stringify(l); if (j !== lastWins) { lastWins = j; toOver('wins', l); }
}

const from = (w, f) => (e, ...a) => { const x = w(); if (x && !x.isDestroyed() && e.sender === x.webContents) f(...a); };
const O = f => from(() => over, f), P = f => from(() => panel, f);
ipcMain.on('ready', O(() => { last = lastWins = ''; toOver('init', data.state || null, area.width, area.height); clock(true); if (on()) show(); look(); }));
ipcMain.on('state', O((s, l) => { data.state = s; live = l; if (s.on) show(); store(); ui(); }));
ipcMain.on('hit', O(h => over.setIgnoreMouseEvents(!h)));
ipcMain.on('idle', O(() => { over.setIgnoreMouseEvents(true); over.hide(); }));
ipcMain.on('panel', O(t => openPanel(t)));
ipcMain.on('tip', O(m => panel && !panel.isDestroyed() && panel.isVisible() ? toPanel('tip', m) : toOver('tip', m)));
ipcMain.on('panelReady', P(() => ui()));
ipcMain.on('err', (e, m) => logErr(m));
/* do an va giac ngu: luu thua thot, bao khi meo doi */
let dirty = false;
ipcMain.on('needs', O(p => { if (!p || !data.state) return; data.state.nd = p.nd; data.state.food = p.food; dirty = true; toPanel('needs', p); }));
ipcMain.on('hungry', O(names => { if (!Notification.isSupported()) return; const n = new Notification({ title: 'Mèo đói rồi', body: String(names).slice(0, 80) + ' đang đói. Bấm để mở Nhà mèo rồi chọn Cho ăn.' }); n.on('click', () => openPanel('cat')); n.show(); }));
/* dong ho cua meo chi chay khi nguoi dung dang dung may */
let locked = false, asleep = false, liveNow = null;
const clock = force => { let idle = 0; try { idle = powerMonitor.getSystemIdleTime(); } catch {} const v = !locked && !asleep && idle < 300; if (v !== liveNow || force) { liveNow = v; toOver('clock', v); } };
ipcMain.on('cmd', P((n, ...a) => {
  if (n === 'check') return check(true);
  if (n === 'update') return openUpdate();
  if (n === 'opt' && a[0] === 'auto') { app.setLoginItemSettings({ openAtLogin: !!a[1], ...LOGIN }); ui(); return; }
  if (n === 'opt' && a[0] === 'fs') { data.fs = !!a[1]; store(); ui(); return; }
  if (['power', 'toy', 'order', 'opt', 'set', 'choose', 'feed', 'furn', 'pers'].includes(n)) cmd(n, ...a);
}));

app.on('second-instance', () => openPanel());
app.on('activate', () => openPanel());
app.on('window-all-closed', () => {});
app.on('before-quit', () => { quitting = true; timers.forEach(clearInterval); wins?.stop(); clearTimeout(st); write(); globalShortcut.unregisterAll(); });
app.whenReady().then(() => {
  app.setAboutPanelOptions({ applicationName: 'Mèo Đuổi Chuột', applicationVersion: app.getVersion(), copyright: 'Tác giả: Minh Anh (Minhanh12o)', website: `https://github.com/${REPO}` });
  setTimeout(() => check(false), 8000); timers.push(setInterval(() => check(false), 6 * 3600e3));
  app.setAppUserModelId('vn.filmgarden.meoduoichuot'); if (mac) app.dock?.hide(); else Menu.setApplicationMenu(null);
  load(); makeOverlay();
  tray = new Tray(icon(true)); if (!mac) tray.on('click', () => tray.popUpContextMenu()); trayMenu();
  if (!globalShortcut.register(KEY, () => cmd('power', !on()))) console.error('Phim tat dang bi ung dung khac dung');
  timers.push(setInterval(poll, 16), setInterval(look, mac ? 100 : 50), setInterval(() => clock(), 5000), setInterval(() => { if (dirty) { dirty = false; write(); } }, 30000));
  powerMonitor.on('lock-screen', () => { locked = true; clock(); }); powerMonitor.on('unlock-screen', () => { locked = false; clock(); });
  powerMonitor.on('suspend', () => { asleep = true; clock(); }); powerMonitor.on('resume', () => { asleep = false; clock(); });
  for (const e of ['display-metrics-changed', 'display-added', 'display-removed']) screen.on(e, () => { place(); trayMenu(); });
  if (!process.argv.includes('--hidden') && !app.getLoginItemSettings().wasOpenedAtLogin) openPanel();
});
