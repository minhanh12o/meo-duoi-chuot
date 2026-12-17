const {_electron}=require('/opt/npm-tools/node_modules/playwright'),fs=require('fs');const w=ms=>new Promise(r=>setTimeout(r,ms));(async()=>{
const F='/tmp/wins.json';const set=(list,front=null)=>fs.writeFileSync(F,JSON.stringify({list,front}));fs.rmSync('/tmp/meoud',{recursive:true,force:true});
set([{id:'a',x:500,y:200,w:300,h:200},{id:'b',x:150,y:420,w:500,h:300}]);
const app=await _electron.launch({executablePath:process.env.BIN||'node_modules/electron/dist/electron',args:[...(process.env.BIN?[]:['.']),'--no-sandbox','--user-data-dir=/tmp/meoud'],env:{...process.env,MEO_WINDOWS:F}});
app.process().stderr.on('data',d=>/Error|ERR|error:/.test(d)&&!/dbus|gpu|GL|vaapi|Vulkan/i.test(d)&&console.log('STDERR',String(d).slice(0,300)));
await w(3500);const ws=app.windows();const O=ws.find(x=>/overlay/.test(x.url())),P=ws.find(x=>/panel/.test(x.url()));for(const x of[O,P])x.on('pageerror',e=>console.log('PAGEERR',e.message));
const st=()=>O.evaluate(()=>({cats:DEMO.W.cats.map(c=>c.id+':'+c.st+':'+(c.x|0)+','+(c.y|0)),objs:DEMO.W.objs.map(o=>o.k+':'+o.on),plats:DEMO.W.plats.map(p=>p.id+':'+(p.x|0)+'-'+(p.w|0)),on:DEMO.S().on,fps:0}));
const vis=()=>app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().map(b=>b.getTitle()+':'+b.isVisible()));
console.log('start',JSON.stringify(await st()),await vis());await P.screenshot({path:'p1.png'});await O.screenshot({path:'o1.png',omitBackground:true});
await P.click('[data-t=trick]');await P.click('[data-k=perch]');await w(3500);console.log('perch',(await st()).cats);await O.screenshot({path:'o2.png',omitBackground:true});
set([{id:'a',x:500,y:200,w:300,h:200},{id:'b',x:300,y:420,w:500,h:300}]);await w(900);console.log('moved',(await st()).cats,(await st()).plats);
await P.click('[data-t=cat]');await P.click('[data-n="2"]');await P.click('[data-g2=my]');await P.click('[data-b=maine]');await w(1500);console.log('2cats',(await st()).cats);await P.screenshot({path:'p2.png'});
await P.click('[data-t=toy]');await P.click('[data-y=box]');await w(400);await P.screenshot({path:'p3.png'});await P.click('[data-t=set]');await P.screenshot({path:'p4.png'});
set([],{x:0,y:0,w:1280,h:800});await w(500);console.log('fullscreen',await vis());set([{id:'b',x:300,y:420,w:500,h:300}]);await w(600);console.log('back',await vis(),(await st()).cats);
await P.click('#sw');await w(3800);console.log('off',await vis(),(await st()).cats);await P.click('#sw');await w(1200);console.log('on',await vis(),(await st()).cats);
// hit-through: click state near the cat
const c=await O.evaluate(()=>{const c=DEMO.W.cats[0];return[c.x|0,c.y|0]});
await w(600);const m=await app.evaluate(({app})=>app.getAppMetrics().map(p=>p.type+' '+p.cpu.percentCPUUsage.toFixed(1)+'% '+(p.memory.workingSetSize/1024|0)+'MB'));console.log(m.join(' | '));
await P.evaluate(()=>window.close()).catch(()=>{});await app.close();console.log('saved',fs.readFileSync('/tmp/meoud/meo.json','utf8').slice(0,260))})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
