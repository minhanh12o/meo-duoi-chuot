/* Chay thu ban da dong goi tren may that: mo app, doc cua so that, bat/tat, chup man hinh */
const { _electron } = require('playwright-core'), fs = require('fs'), { execSync, spawn } = require('child_process');
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errs = [], mac = process.platform === 'darwin';
  const reader = require('./src/windows')('');
  const app = await _electron.launch({ executablePath: process.argv[2], timeout: 60000 });
  app.process().stderr.on('data', d => /Khong doc|Error:/.test(d) && errs.push(String(d).slice(0, 300)));
  await wait(6000);
  const O = app.windows().find(w => /overlay/.test(w.url())), P = app.windows().find(w => /panel/.test(w.url()));
  for (const w of [O, P]) w.on('pageerror', e => errs.push(e.message));
  const st = () => O.evaluate(() => ({ cats: DEMO.W.cats.map(c => c.st + ' ' + (c.x | 0) + ',' + (c.y | 0)), plats: DEMO.W.plats.map(p => [p.id, p.x | 0, p.y | 0, p.w | 0]), floor: DEMO.W.floor }));
  const vis = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().map(b => b.getTitle() + ':' + b.isVisible()));
  await wait(1000); const raw = reader.read(); const loi = await app.evaluate(() => global.meoLoi || null); console.log('loi doc cua so trong app:', loi); if (loi) errs.push(loi); console.log('windows read:', raw.list.length, JSON.stringify(raw.list.slice(0, 4)));
  const a = await st(); console.log('start', JSON.stringify(a), await vis());
  const b = await app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows().find(w => /panel/.test(w.webContents.getURL())); w.setBounds({ x: 80, y: 330, width: 392, height: 420 }); return w.getBounds(); });
  await wait(1500); const c = await st(); console.log('panel moved to', JSON.stringify(b), 'ledges', JSON.stringify(c.plats));
  await P.evaluate(() => api.send('cmd', 'order', 'perch')); await wait(5000); console.log('perch', JSON.stringify(await st()));
  fs.mkdirSync('shots', { recursive: true });
  try { mac ? execSync('screencapture -x shots/mac.png') : execSync('powershell -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[System.Windows.Forms.SystemInformation]::VirtualScreen; $i=New-Object System.Drawing.Bitmap $b.Width,$b.Height; [System.Drawing.Graphics]::FromImage($i).CopyFromScreen($b.Location,[System.Drawing.Point]::Empty,$b.Size); $i.Save(\'shots/win.png\')"'); } catch (e) { console.log('no screenshot', e.message.slice(0, 120)); }
  await O.screenshot({ path: 'shots/overlay-' + process.platform + '.png', omitBackground: true }); await P.screenshot({ path: 'shots/panel-' + process.platform + '.png' });
  await P.click('#sw'); await wait(4000); const off = await vis(); console.log('off', off); await P.click('#sw'); await wait(1500); const on = await vis(); console.log('on', on, JSON.stringify((await st()).cats));
  /* 45 giay quan sat 5 meo: dem trang thai khac nhau, do khung hinh, chup man hinh */
  const seen = {}, f0 = await O.evaluate(() => DEMO.frames()), t0 = Date.now();
  for (let i = 0; i < 90; i++) { await wait(500); const l = await O.evaluate(() => DEMO.W.cats.map(c => (c.task ? c.task.k : '-') + '/' + c.st)); l.forEach((v, j) => (seen[j] ??= new Set).add(v));
    if (i % 30 === 29) try { mac ? execSync(`screencapture -x shots/mac-${i}.png`) : 0; } catch {} }
  const fps = (await O.evaluate(() => DEMO.frames()) - f0) / ((Date.now() - t0) / 1000), info = await O.evaluate(() => ({ n: DEMO.W.cats.length, toys: DEMO.W.objs.map(o => o.k + ':' + (o.on === undefined ? 'air' : o.on === null ? 'floor' : 'ledge')) }));
  const tricks = Object.values(seen).map(x => new Set([...x].map(v => v.split('/')[0])).size);
  console.log('cats', info.n, 'toys', info.toys.join(' '), 'fps', fps.toFixed(1), 'distinct tricks per cat in 45s', tricks.join(','));
  if (info.n !== 5) errs.push('so meo ' + info.n); if (fps < (process.platform === 'darwin' && process.arch === 'x64' ? 20 : 30)) errs.push('fps thap ' + fps.toFixed(1)); if (Math.min(...tricks) < 4) errs.push('it tro ' + tricks);
  reader.stop(); await app.close();
  const bad = [!raw.list.length && 'khong doc duoc cua so', !c.plats.length && 'khong co go cua so', off[0] === on[0] && off[1] === on[1] && 'bat tat khong doi', ...errs].filter(Boolean);
  console.log(bad.length ? 'PROBLEMS ' + JSON.stringify(bad) : 'ALL OK'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e); process.exit(1); });
