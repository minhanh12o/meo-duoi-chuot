/* Lop phu trong suot: meo va do choi song o day */
const $=i=>document.getElementById(i),E=MeoEngine,W=new E.World;W.opt.mark=true;
const DP=Math.min(2.5,devicePixelRatio||1);
const seen=new Set,report=e=>{const m=String(e&&(e.stack||e.message)||e).slice(0,900);if(seen.has(m)||seen.size>20)return;seen.add(m);try{api.send('err','overlay: '+m)}catch{}};addEventListener('error',e=>report(e.error||e.message));addEventListener('unhandledrejection',e=>report(e.reason));
const KEYS=['yarn','plant','mug','box','bfly','fish'],num=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.min(b,Math.max(a,v)):d};
/* du lieu luu co the cu hoac hong: sua lai tung muc thay vi de meo bien mat */
function clean(){const ok=a=>Array.isArray(a)&&typeof a[0]==='string'&&(a[0]==='x'||E.BREEDS.some(b=>b.id===a[0]))&&isFinite(+a[1]);
 S.sl=(Array.isArray(S.sl)?S.sl:[]).slice(0,MAX).map((a,i)=>ok(a)?[a[0],+a[1],String(a[2]==null?DEF[i][2]:a[2]).slice(0,16)]:[...DEF[i]]);while(S.sl.length<MAX)S.sl.push([...DEF[S.sl.length]]);
 S.n=Math.round(num(S.n,1,MAX,MAX));S.sel=Math.round(num(S.sel,0,S.n-1,0));S.s=num(S.s,.6,1.7,1);S.on=S.on!==false;S.toys=(Array.isArray(S.toys)?S.toys:[]).filter(k=>KEYS.includes(k));if(S.o&&typeof S.o==='object')S.o.act=Math.round(num(S.o.act,1,3,3))}
const DEF=[['tamthe',11,'Bông'],['vang',3,'Mướp'],['xiem',8,'Miu'],['mun',21,'Đậu'],['anh',5,'Mochi']],MAX=5;
let S={v:2,on:true,n:5,sel:0,sl:DEF.map(a=>[...a]),s:1,o:null,toys:['yarn','plant','mug','box']};
const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let tt;const tip=m=>api.send('tip',m);api.on('tip',m=>{$('tip').textContent=m;$('tip').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('tip').classList.remove('on'),3200)});
let pt;const push=()=>{clearTimeout(pt);pt=setTimeout(()=>{S.s=W.S;S.o={...W.opt};api.send('state',S,{tool:W.tool,live:W.objs.map(o=>o.k)})},30)},save=push;
function size(c){const z=W.S*c.g.size,e=c.el;e.width=E.BOX.w*z*DP;e.height=E.BOX.h*z*DP;e.style.width=E.BOX.w*z+'px';e.style.height=E.BOX.h*z+'px';c.cx=e.getContext('2d');c.cx.setTransform(z*DP,0,0,z*DP,0,0)}
function kill(c){const i=W.cats.indexOf(c);if(i>=0)W.cats.splice(i,1);c.el.remove();for(const o of W.objs){if(o.grab===c)o.grab=null;if(o.eater===c)o.eater=null}}
function bring(i,at){const[id,seed,name]=S.sl[i],c=new E.Cat(id,seed,name);c.slot=i;c.el=document.createElement('canvas');c.el.className='ct';document.body.append(c.el);size(c);
 if(at){Object.assign(c,{x:at.x,y:at.y,on:at.on,px:at.px,dir:at.dir,fl:at.dir});c.emit('note')}else{const s=i&1?1:-1;c.x=W.w*(.12+.76*((i*.37+.2)%1));c.y=W.floor;c.dir=c.fl=-s;c.alpha=0;c.mt=.3+i*.4;c.emit('note')}W.cats.push(c);return c}
function sync(){for(let i=0;i<MAX;i++){const c=W.cats.find(c=>c.slot===i&&!c.leaving),w=S.on&&i<S.n;if(w&&!c)bring(i);if(!w&&c){c.task=null;if(c.st==='held'||c.st==='air'){kill(c)}else{c.leaving=true;c.leave=0;for(const o of W.objs){if(o.grab===c)o.grab=null;if(o.eater===c)o.eater=null}}}}save()}
function power(v){S.on=v??!S.on;if(!S.on)tool(null);if(S.on)wake();sync();push()}
function tool(t){W.tool=W.tool===t?null:t;document.body.classList.toggle('laser',W.tool==='laser');for(const c of W.cats)if(W.tool&&!/held|air/.test(c.st)){free(c)}if(W.tool){W.mouse.still=0;tip(W.tool==='laser'?'Di chuột: chấm đỏ là mồi. Chọn lại “Đèn laser” để cất.':'Di chuột để vẩy cần câu. Chọn lại “Cần câu lông vũ” để cất.')}push()}
function free(c){for(const o of W.objs){if(o.grab===c)o.grab=null;if(o.eater===c)o.eater=null}c.task=null;if(!/sit|move|held|air/.test(c.st))c.set('sit')}
function order(k,c){c=c||W.cats.find(c=>c.slot===S.sel&&!c.leaving)||W.cats[0];if(!S.on||!c){tip('Mèo đang tắt. Hãy bật mèo trước.');return}if(/held|air/.test(c.st))return;
 if(/^(friend|chase|wrestle|groomf|tail)$/.test(k)){if(W.cats.length<2){tip('Trò này cần ít nhất hai bé. Chọn số mèo ở thẻ Mèo.');return}const o=W.cats.find(q=>q!==c&&!q.leaving);if(o&&o.on!==c.on){o.task=null;o.on!=null&&o.down&&o.st==='sit'&&o.down(W,0)}if(o&&!/held|air/.test(o.st)){free(o);o.mode='free';o.v=0}}if(/^box/.test(k)&&!W.obj('box'))toy('box');if((k==='plant'||k==='mug')&&!W.obj(k))toy(k);if(k==='scratch'&&!W.edge(c)){tip('Kéo một cửa sổ xuống gần thanh dưới để mèo có chỗ cào.');return}
 if(/perch|peek/.test(k)&&!W.plats.length){tip('Hãy mở một cửa sổ trước.');return}if(k==='push'&&!W.objs.some(o=>o.fragile&&o.on!==undefined&&!o.fell)){['plant','mug'].forEach(q=>W.obj(q)&&W.drop(W.obj(q)));toy('plant')}if(W.opt.nap){W.opt.nap=false;push()}if(W.tool)tool(null);free(c);c.love=0;c.do(k)}
const spot=()=>{const l=W.plats.filter(q=>q.y>150*W.S&&q.w>200&&W.floor-q.y>80).sort((a,b)=>b.w-a.w);return l[0]};
function toy(k){if(k==='laser'||k==='wand'){tool(k);return}
 const o=W.obj(k);if(o&&k!=='fish'){W.drop(o);S.toys=S.toys.filter(t=>t!==k);push();return}if(k==='fish'){if(!o){const c=W.cats[0];W.spawn('fish',Math.max(50,Math.min(W.w-50,(c?c.x+c.dir*170:W.w/2))),Math.max(40,(c?c.y:W.floor)-240))}return}
 put(k);if(!S.toys.includes(k))S.toys.push(k);push()}
function put(k){const fr=k==='plant'||k==='mug',q=fr&&spot(),f=k==='plant'?.1:.88;let n;if(q){n=W.spawn(k,q.x+q.w*f,q.y);n.on=q.id;n.px=q.ox;n.home=[q.id,f]}else n=W.spawn(k,W.w*(k==='box'?.6:k==='plant'?.3:k==='mug'?.7:k==='bfly'?.4:.5),k==='bfly'?W.floor-190:W.floor-2);if(fr&&!n.home)n.home=['',f]}
/* toys on screen */
W.onspawn=o=>{const mk=(k,f)=>{const d=document.createElement('div');d.className='ob'+(f?' fr':'');d.innerHTML=svg(k);document.body.append(d);return d};o.el=mk(o.k);if(o.k==='box')o.fr=mk('boxf',1)};W.ondrop=o=>{o.el.remove();o.fr&&o.fr.remove()};
W.bang=o=>{for(const c of W.cats)if(Math.abs(c.x-o.x)<150*W.S&&Math.abs(c.y-o.y)<70*W.S&&Math.random()<.7)c.startle()};
function place(o){const[w,h]=SV[o.k],z=W.S*W.TS,e=o.el;if(o.z!==z){o.z=z;for(const q of[e,o.fr])if(q){q.firstChild.setAttribute('width',w*z);q.firstChild.setAttribute('height',h*z)}}
 const n=o.k==='yarn'||o.k==='bfly'?w/2:h/2;let t;if(o.k==='bfly'){t=`translate3d(${o.x-w*z/2}px,${o.y-h*z/2}px,0) rotate(${o.a}rad)`;e.querySelector('.wg').setAttribute('transform',`translate(17 0) scale(${.35+.65*Math.abs(Math.sin(o.T*11))} 1) translate(-17 0)`)}
 else{const q=Math.abs(Math.sin(o.a))*(w/2-h/2)*z*(o.k==='yarn'?0:1),s=o.bite?1-o.bite:1;t=`translate3d(${o.x-w*z/2}px,${o.y-h*z-q}px,0) rotate(${o.a+(o.wob||0)*Math.sin(o.T*15)*.1}rad)`+(s<1?` scale(${Math.max(.02,s)},1)`:'')}
 e.style.transform=t;if(o.fr)o.fr.style.transform=t;if(o.pop){o.pop=0;e.animate&&e.animate([{opacity:0},{opacity:1}],400)}}
function lines(){const y=W.obj('yarn');let d='';if(y&&y.trail.length>2){const L=y.trail;d='M'+L[0].x.toFixed(1)+' '+(L[0].y-2).toFixed(1);for(let i=1;i<L.length-1;i++){const a=L[i],b=L[i+1],w=Math.sin(i*.9)*1.6;d+=`Q${a.x.toFixed(1)} ${(a.y-2+w-1).toFixed(1)} ${((a.x+b.x)/2).toFixed(1)} ${((a.y+b.y)/2-2).toFixed(1)}`}d+=`L${y.x.toFixed(1)} ${(y.y-4).toFixed(1)}`}$('th').setAttribute('d',d);
 const m=W.mouse,n=W.wand,v=$('ov2');if(W.tool==='wand'){const k=W.S;v.innerHTML=`<path d="M${m.x+54} ${m.y+46}L${m.x} ${m.y}" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/><path d="M${m.x} ${m.y}Q${(m.x+n.x)/2+8} ${(m.y+n.y)/2+8} ${n.x} ${n.y-8}" stroke="#fff" stroke-width="1.6" fill="none"/><g transform="translate(${n.x} ${n.y-8}) rotate(${Math.max(-60,Math.min(60,-n.vx*.09))}) scale(${k})"><path d="M0 0Q12 12 2 34-12 16 0 0z" fill="#37a6c9"/><path d="M0 0Q-13 10-12 27 1 18 0 0z" fill="#ffb13d"/><path d="M0 2L1 30" stroke="#fff8" stroke-width="1.400"/><circle r="3.600" fill="#ffe08a"/></g>`}else if(v.firstChild)v.textContent='';
 if(W.tool==='laser')$('dot').style.transform=`translate(${m.x}px,${m.y}px)`}
/* menus */
function menu(x,y,c){const m=$('mn'),b=(a,n,k='',cl='')=>`<button role="menuitem" data-a="${a}" class="${cl}">${n}${k}</button>`;
 m.innerHTML=`<b>${esc(c.name||'Mèo')}</b>`+['yarn','belly','zoom','push','box','sleep'].map(k=>b('t:'+k,E.TRICKS.find(t=>t[0]===k)[1])).join('')+'<hr>'+b('tab:trick','Xem tất cả trò')+b('tab:cat','Đổi giống khác')+(S.n>1?b('hide','Cất bé này đi'):'')+b('off','Tắt mèo','','pw o')
 ;
 m.hidden=false;const r=m.getBoundingClientRect();m.style.left=Math.max(8,Math.min(x,W.w-r.width-8))+'px';m.style.top=Math.max(8,Math.min(y,innerHeight-r.height-8))+'px';m.cat=c}
$('mn').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const[a,v]=b.dataset.a.split(':'),c=$('mn').cat;$('mn').hidden=true;if(a==='t')order(v,c);if(a==='tab'){S.sel=c.slot;push();api.send('panel',v)}if(a==='off')power(false);if(a==='hide'){if(c.slot===0)S.sl.reverse(),W.cats.forEach(q=>q.slot=1-q.slot);S.n=1;S.sel=0;sync();push()}};
/* vet cao bam theo cua so */
const marks=[];W.mark=(e,y,z)=>{const q=W.plat(e.id);if(!q||!W.opt.mark||marks.length>30)return;const d=document.createElement('div');d.className='mk';d.innerHTML='<svg viewBox="0 0 20 26" width="20" height="26"><path d="M3 2l-1 20M8 0l-.5 25M13 1v23M18 4l.5 16" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M3 2l-1 20M8 0l-.5 25M13 1v23M18 4l.5 16" stroke="#8d6f62" stroke-width="1.1" stroke-linecap="round"/></svg>';
 document.body.append(d);marks.push({d,id:e.id,dx:e.x-q.ox+(e.side<0?1+Math.random()*5:-22-Math.random()*5),dy:y-q.y-10+Math.random()*18,t:7})};
/* chuot: toa do do tien trinh chinh gui sang, cua so chi nhan chuot khi dang o tren meo hoac do choi */
const at=(x,y)=>{for(let i=W.cats.length;i--;)if(!W.cats[i].leaving&&W.cats[i].hit(x,y,W.S))return W.cats[i]},ot=(x,y)=>W.objs.find(o=>{if(o.fly||o.eater&&o.bite)return;const[w,h]=SV[o.k],z=W.S*W.TS;return Math.abs(x-o.x)<w*z/2+5&&y>o.y-h*z-5&&y<o.y+5});
let held,down,ho,hot=false;
const overMenu=(x,y,m=0)=>{if($('mn').hidden)return false;const r=$('mn').getBoundingClientRect();return x>r.left-m&&x<r.right+m&&y>r.top-m&&y<r.bottom+m};
function aim(){const m=W.mouse,c=!W.tool&&at(m.x,m.y),o=!W.tool&&!c&&ot(m.x,m.y);if(!$('mn').hidden&&!overMenu(m.x,m.y,130))$('mn').hidden=true;const h=!!(held||down||ho||c||o||overMenu(m.x,m.y,4));if(h!==hot){hot=h;api.send('hit',h)}document.body.classList.toggle('pet',!!(c||o));return c}
api.on('cur',(x,y)=>{const m=W.mouse,dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);if(dx*(m.dx||0)<0&&Math.abs(dx)>3)m.shake+=.35;if(dx)m.dx=dx;m.x=x;m.y=y;if(d>1)m.still=0;
 if(down&&!held&&Math.hypot(x-down.x,y-down.y)>7){held=down.c;free(held);held.set('held');document.body.classList.add('hold')}
 const c=aim();if(c&&!held&&!ho&&c.st!=='air'&&c.st!=='move')c.love=Math.min(1.5,c.love+d*.0034)});
addEventListener('pointerdown',e=>{if(e.target.closest('#mn'))return;$('mn').hidden=true;const m=W.mouse;m.x=e.clientX;m.y=e.clientY;m.still=0;if(e.button)return;const c=!W.tool&&at(m.x,m.y);document.body.setPointerCapture&&document.body.setPointerCapture(e.pointerId);
 if(c){down={c,x:m.x,y:m.y};if(/sleep/.test(c.st)){c.task=null;c.set('stretch')}else c.love=Math.min(1.5,c.love+.25);return}const o=!W.tool&&ot(m.x,m.y);if(o){ho=o;o.held=true;o.grab=null;o.fell=null;document.body.classList.add('hold')}});
const up=()=>{if(held){held.vx=0;held.vy=0;held.want=0;held.on=null;held.set('air')}if(ho){ho.held=false;ho.on=undefined;ho.vx=Math.max(-1400,Math.min(1400,ho.vx));ho.vy=Math.max(-1200,Math.min(600,ho.vy))}held=down=ho=null;document.body.classList.remove('hold');aim()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('contextmenu',e=>{e.preventDefault();const c=at(e.clientX,e.clientY);if(c)menu(e.clientX,e.clientY-200,c)});
/* cua so that: vi tri moi den deu duoc lam muot */
let tgt=[];const cur=new Map;api.on('wins',l=>{tgt=l});
function plats(dt){const k=1-Math.exp(-dt*24),seen=new Set;W.plats=tgt.map(t=>{seen.add(t.id);let q=cur.get(t.id);if(!q){q={...t};cur.set(t.id,q)}else{for(const n of['x','y','w','h','ox'])q[n]=Math.abs(t[n]-q[n])<.4?t[n]:q[n]+(t[n]-q[n])*k;q.el=t.el;q.er=t.er}return q});for(const id of cur.keys())if(!seen.has(id))cur.delete(id)}
/* lenh tu bang Nha meo va khay he thong */
const CMD={power,toy,order:k=>order(k),opt(k,v){W.opt[k]=v??!W.opt[k];if(k==='nap'&&!W.opt.nap)W.cats.forEach(c=>c.st==='sleep'&&c.do('stretch'));push()},
 set(d){const n=S.n;if(d.sl)S.sl=d.sl;if(d.sel!=null)S.sel=d.sel;if(d.n)S.n=d.n;if(d.s&&d.s!==W.S){W.S=d.s;W.cats.forEach(size)}if(S.sel>=S.n)S.sel=0;if(n!==S.n&&!S.on)return power(true);sync();push()},
 choose(id,i){S.sel=i;const s=S.sl[i];s[0]=id;s[1]=id==='x'?Math.random()*1e9|0:7;const c=W.cats.find(c=>c.slot===i&&!c.leaving);if(c){const a=c.st==='held'||c.st==='air'?null:{x:c.x,y:c.y,on:c.on,px:c.px,dir:c.dir};kill(c);S.on&&bring(i,a)}if(!S.on)return power(true);push()}};
api.on('cmd',(n,...a)=>CMD[n]&&CMD[n](...a));
/* vong lap: dung han khi tat meo hoac khi an vi toan man hinh */
let dog=0,fr=0,born=0,run=false,last=0,av=1/60,hidden=false;
function wake(){if(run||hidden)return;run=true;last=performance.now();requestAnimationFrame(loop)}
function step(dt){plats(dt);const n=dt>1/55?2:1;for(let i=0;i<n;i++)try{W.step(dt/n)}catch(e){report(e);for(const c of W.cats)if(!isFinite(c.x+c.y)){c.x=W.w/2;c.y=W.floor;c.on=null;c.task=null;c.st='sit';c.v=c.vx=c.vy=0}}
 for(const c of[...W.cats]){if(c.gone){kill(c);continue}c.name=(S.sl[c.slot]||[])[2];try{c.render(c.cx,dt,W)}catch(e){report(e);c.task=null;c.st='sit';c.p={...E.POSE.sit};c.pv={};c.res={};c.add={}}const z=W.S*c.g.size;c.el.style.transform=`translate3d(${c.x-E.BOX.ox*z}px,${c.y-E.BOX.oy*z}px,0)`;c.el.style.opacity=c.alpha}
 for(const o of W.objs){if(o.fell>12&&o.home&&!W.plat(o.home[0])){const q=spot();if(q)o.home[0]=q.id}place(o)}lines();
 for(let i=marks.length;i--;){const k=marks[i],q=W.plat(k.id);k.t-=dt;if(k.t<0||!q){k.d.remove();marks.splice(i,1)}else k.d.style.transform=`translate(${q.ox+k.dx}px,${q.y+k.dy}px)`}aim();
 if(!S.on&&!W.cats.length)rest()}
function rest(){run=false;for(const o of[...W.objs])W.drop(o);for(const k of marks.splice(0))k.d.remove();$('mn').hidden=true;$('th').setAttribute('d','');hot=false;api.send('idle')}
function loop(n){if(!run||hidden){run=false;return}const r=Math.min(.05,(n-last)/1e3||.016);last=n;av+=(r-av)*.25;fr++;try{step(av)}catch(e){report(e)}if((dog+=av)>3){dog=0;if(S.on&&W.cats.filter(c=>!c.leaving).length<S.n)sync()}if(S.on&&!W.objs.length&&S.toys.length&&(born+=av)>.9){born=0;S.toys.forEach(put);push()}requestAnimationFrame(loop)}
api.on('hide',v=>{hidden=v;if(!v&&S.on)wake()});
api.on('geom',(w,h)=>{W.w=w;W.floor=h});
api.on('init',(d,w,h)=>{W.w=w;W.floor=h;W.mouse.x=w/2;W.mouse.y=h/2;if(d&&typeof d==='object'){S={...S,...d};if((d.v||1)<2){S.v=2;S.n=MAX;for(const k of['mug','box'])S.toys.includes(k)||S.toys.push(k)}while(S.sl.length<MAX)S.sl.push([...DEF[S.sl.length]])}clean();W.S=S.s;if(S.o&&typeof S.o==='object')Object.assign(W.opt,S.o);if(S.on)wake();sync();push()});
self.DEMO={W,S:()=>S,CMD,step,frames:()=>fr};api.send('ready');
