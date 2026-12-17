/* Doc vi tri cua so dang mo. Chi lay vi tri va kich thuoc, khong doc tieu de hay noi dung. */
const { spawn } = require('child_process');

/* ---------- Windows: goi thang user32 / dwmapi ---------- */
function win32(skip) {
  const koffi = require('koffi');
  const u = koffi.load('user32.dll'), d = koffi.load('dwmapi.dll');
  const RECT = koffi.struct('RECT', { left: 'int32_t', top: 'int32_t', right: 'int32_t', bottom: 'int32_t' });
  const GetTopWindow = u.func('intptr_t __stdcall GetTopWindow(intptr_t h)');
  const GetWindow = u.func('intptr_t __stdcall GetWindow(intptr_t h, uint32_t cmd)');
  const IsWindowVisible = u.func('int __stdcall IsWindowVisible(intptr_t h)');
  const IsIconic = u.func('int __stdcall IsIconic(intptr_t h)');
  const GetWindowLongW = u.func('int32_t __stdcall GetWindowLongW(intptr_t h, int i)');
  const GetClassNameW = u.func('int __stdcall GetClassNameW(intptr_t h, _Out_ uint16_t *s, int n)');
  const GetForegroundWindow = u.func('intptr_t __stdcall GetForegroundWindow()');
  const GetWindowRect = u.func('int __stdcall GetWindowRect(intptr_t h, _Out_ RECT *r)');
  const AttrRect = d.func('int32_t __stdcall DwmGetWindowAttribute(intptr_t h, uint32_t a, _Out_ RECT *r, uint32_t n)');
  const AttrInt = d.func('int32_t __stdcall DwmGetWindowAttribute(intptr_t h, uint32_t a, _Out_ uint32_t *v, uint32_t n)');
  const size = koffi.sizeof(RECT), shell = /^(Progman|WorkerW|Shell_TrayWnd|Shell_SecondaryTrayWnd|Windows\.UI\.Core\.CoreWindow|XamlExplorerHostIslandWindow)$/;
  const cls = h => { const b = new Uint16Array(64), n = GetClassNameW(h, b, 64); return String.fromCharCode(...b.slice(0, n)); };
  const rect = h => { const r = {}; if (AttrRect(h, 9, r, size) !== 0 && !GetWindowRect(h, r)) return null; return { x: r.left, y: r.top, w: r.right - r.left, h: r.bottom - r.top }; };
  return {
    read() {
      const list = [];
      for (let h = GetTopWindow(0), n = 0; h && n < 800 && list.length < 40; h = GetWindow(h, 2), n++) {
        if (!IsWindowVisible(h) || IsIconic(h) || String(h) === skip) continue;
        if (GetWindowLongW(h, -20) & (0x80 | 0x20)) continue;           /* cua so cong cu, lop phu trong suot */
        const c = [0]; AttrInt(h, 14, c, 4); if (c[0]) continue;         /* o man hinh ao khac */
        const r = rect(h); if (!r || r.w < 60 || r.h < 40 || shell.test(cls(h))) continue;
        list.push({ id: 'w' + h, ...r });
      }
      const f = GetForegroundWindow(); let front = null;
      if (f && String(f) !== skip && !shell.test(cls(f))) front = rect(f);
      return { list, front };
    }, stop() {}
  };
}

/* ---------- macOS: osascript chay ngam, hoi CoreGraphics ---------- */
const JXA = `
ObjC.import('CoreGraphics'); ObjC.import('Foundation');
var out = $.NSFileHandle.fileHandleWithStandardOutput, i, bound = false;
try { ObjC.bindFunction('CGWindowListCopyWindowInfo', ['id', ['unsigned int', 'unsigned int']]); bound = true; } catch (e) {}
for (i = 0; i < 1500; i++) {
  var ref = $.CGWindowListCopyWindowInfo(17, 0), a = ObjC.deepUnwrap(bound ? ref : ObjC.castRefToObject(ref)) || [], l = [];
  a.forEach(function (w) { var b = w.kCGWindowBounds;
    if (w.kCGWindowLayer === 0 && w.kCGWindowAlpha > 0.05 && b && b.Width > 60 && b.Height > 40) l.push({ id: 'm' + w.kCGWindowNumber, x: b.X, y: b.Y, w: b.Width, h: b.Height }); });
  out.writeData($(JSON.stringify(l) + '\\n').dataUsingEncoding($.NSUTF8StringEncoding));
  $.NSThread.sleepForTimeInterval(0.1);
}`;
function darwin() {
  let p = null, list = [], buf = '', stopped = false, fails = 0;
  const go = () => {
    if (stopped) return;
    const t0 = Date.now(); buf = '';
    p = spawn('/usr/bin/osascript', ['-l', 'JavaScript', '-e', JXA], { stdio: ['ignore', 'pipe', 'ignore'] });
    p.stdout.on('data', d => { buf += d; const L = buf.split('\n'); buf = L.pop(); for (const s of L) try { list = JSON.parse(s); } catch {} });
    p.on('error', () => {});
    p.on('close', () => { p = null; fails = Date.now() - t0 < 4000 ? fails + 1 : 0; if (fails < 5) setTimeout(go, 400); else list = []; });
  };
  go();
  return { read: () => ({ list, front: null }), stop() { stopped = true; if (p) p.kill(); } };
}

module.exports = function (skip) {
  try {
    if (process.env.MEO_WINDOWS) { const fs = require('fs'); return { read: () => JSON.parse(fs.readFileSync(process.env.MEO_WINDOWS)), stop() {} }; }
    if (process.platform === 'win32') return win32(skip);
    if (process.platform === 'darwin') return darwin();
  } catch (e) { global.meoLoi = e.message; console.error('Khong doc duoc cua so:', e.message); }
  return { read: () => ({ list: [], front: null }), stop() {} };   /* meo van chay tren mep duoi man hinh */
};
