/* Nha meo: an, ngu, tinh cach va noi that (do dac). Chay sau cat.js, dung chung cho app va ban demo. */
(function(root){
const E=root.MeoEngine,{Cat,World,DUR,OB,G}=E,abs=Math.abs,min=Math.min,max=Math.max,clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* noi that: kich thuoc theo don vi do choi, moc o giua mep duoi. plats: [trai, phai, do cao mat tren] */
const FU={
 box:{w:116,h:62,solid:1,cap:1,sw:52,plats:[[-50,50,-44]],n:'Thùng giấy nhỏ'},
 bigbox:{w:150,h:80,solid:1,cap:2,sw:70,plats:[[-66,66,-58]],n:'Thùng giấy to'},
 shelf:{w:110,h:22,wall:1,many:6,plats:[[-52,52,-17]],n:'Kệ treo tường'},
 tree:{w:120,h:210,plats:[[-58,-8,-80],[8,58,-132],[-46,46,-202]],n:'Cây cào leo'},
 bed:{w:100,h:30,bed:1,cap:1,plats:[[-40,40,-15]],n:'Ổ đệm'},
 house:{w:110,h:112,solid:1,den:1,cap:1,sw:50,plats:[[-52,52,-106]],n:'Nhà gỗ'},
 tent:{w:110,h:92,solid:1,den:1,cap:1,sw:46,plats:[],n:'Lều vải'},
 wheel:{w:130,h:142,solid:1,cap:1,sw:58,plats:[],n:'Bánh xe chạy bộ'},
 post:{w:50,h:130,solid:1,sw:13,plats:[[-22,22,-128]],n:'Trụ cào móng'},
 tunnel:{w:160,h:44,plats:[[-62,62,-40]],n:'Ống chui'},
 bowl:{w:46,h:20,n:'Bát ăn'}};
OB.ball={r:10,roll:1};OB.mouse={r:12};

/* tinh cach: nhan he so cho tung nhom tro */
const PERS={
 nghich:{n:'Nghịch ngợm',d:'Mê chạy nhảy, chơi nhiều nên cũng mau mệt.',g:{play:1.9,rest:.55},energy:1.3,food:1.1,follow:1.2},
 luoi:{n:'Lười biếng',d:'Mê nằm ổ, buồn ngủ sớm và ngủ lâu.',g:{play:.45,rest:2.6,high:.7},energy:.95,tired:.55,follow:.5},
 tham:{n:'Tham ăn',d:'Mau đói, hay đòi ăn, mê nghịch cốc và chậu cây.',g:{food:2.4,play:.9},food:1.4,hungry:.8,follow:1.1},
 nhat:{n:'Nhút nhát',d:'Hay trốn vào hộp, lều, ống chui; ít đùa với bạn.',g:{hide:2.6,social:.4,play:.85},follow:.5},
 bam:{n:'Bám người',d:'Hay chạy theo con trỏ và thích được vuốt ve.',g:{social:1.3,love:2},follow:2.3},
 thulinh:{n:'Thủ lĩnh',d:'Thích ngồi chỗ cao nhất, hay rượt đuổi các bạn.',g:{high:2.5,chase:1.6},follow:.9}};
const GR={play:'yarn hug ball mousey push laser hunt wand bfly zoom spin hop trip roll wheel tunnel tail chase wrestle post',
 rest:'sleep bsleep loaf flop belly cozy groom knead yawn stretch blink',high:'perch climb shelfhop boxtop peek perchf',
 social:'chase wrestle groomf friend tail nuz',food:'eat mug plant nibble',hide:'box boxhide tunnel',love:'nuz friend',chase:'chase wrestle'};
for(const k in GR)GR[k]=new Set(GR[k].split(' '));
const pers=c=>PERS[c.pers]||PERS.nghich;

/* do moi: choi 2-3 lan roi chan, lat sau quay lai */
const NOVK={climb:'tree',shelfhop:'shelf',wheel:'wheel',post:'post',tunnel:'tunnel',cozy:'bed',box:'box',boxhide:'box',boxtop:'box',boxpush:'box',tent:'tent',housepeek:'house',roof:'house',ball:'ball',mousey:'mouse',yarn:'yarn',hug:'yarn',plant:'plant',mug:'mug'};
const used=(c,kind,now)=>{const f=(c.fun||{})[kind];return f?max(0,f.n-(now-f.t)/150):0};
World.prototype.nov=function(c,k){const kind=NOVK[k];if(!kind)return 1;const now=this.T||0,n=used(c,kind,now);if(n>=3)return .12;if(n>=2)return .6;const o=this.objs.find(o=>o.k===kind&&o.born!=null);return o&&now-o.born<600?3.2:1};
const D0=Cat.prototype.do;Cat.prototype.do=function(k){D0.call(this,k);const kind=NOVK[k],W=this.W;if(kind&&W){const now=W.T||0,m=this.fun||(this.fun={});m[kind]={n:used(this,kind,now)+1,t:now}}};
const WS0=World.prototype.step;World.prototype.step=function(dt){this.T=(this.T||0)+dt;return WS0.call(this,dt)};
Cat.prototype.pw=function(k,W){const P=pers(this),n=this.need;let m=(W||this.W)&&(W||this.W).nov?(W||this.W).nov(this,k):1;for(const g in P.g)if(GR[g].has(k))m*=P.g[g];
 if(n){if(n.food<.3&&GR.play.has(k))m*=.5;if(n.energy<.3){if(GR.play.has(k))m*=.35;if(GR.rest.has(k))m*=1.6}}return m};
Cat.prototype.pf=function(){const n=this.need;if(n&&n.food<.05)return 0;return(pers(this).follow||1)*(n&&n.energy<.2?.3:1)};

/* ---- the gioi: be mat, duong nhay, vat can ---- */
let fid=0;
const W=World.prototype;
W.surf=function(id){return id==null?{id:null,x:0,y:this.floor,w:this.w}:this.plat(id)};
W.furn=function(k,x,y){const f=FU[k];if(!f)return null;const o=this.spawn(k,x,y);o.fu=f;o.id=++fid;o.on=f.wall?'wall':undefined;o.vy=0;if(k==='bowl')o.food=0;return o};
W.fplats=function(){const bz=this.S*this.TS;for(const o of this.objs){const f=o.fu;if(!f||!f.plats||o.held||o.on===undefined)continue;
 f.plats.forEach((p,i)=>{const x=o.x+p[0]*bz;this.plats.push({id:'f'+o.id+'_'+i,x,y:o.y+p[2]*bz,w:(p[1]-p[0])*bz,h:f.wall?10*bz:-p[2]*bz,ox:x,el:false,er:false,f:1,o})})}};
W.fphys=function(o,dt){o.T+=dt;const f=o.fu,bz=this.S*this.TS,hw=f.w/2*bz;
 if(o.held){o.x=this.mouse.x;o.y=this.mouse.y+f.h*bz/2;o.vx=o.vy=0;o.on=undefined;return}
 o.x=clamp(o.x,hw,max(hw,this.w-hw));
 if(f.wall){o.on='wall';o.y=clamp(o.y,f.h*bz+8,this.floor-40*bz);return}
 if(o.on===undefined){o.vy=(o.vy||0)+G*dt;o.y+=o.vy*dt;if(o.y>=this.floor){o.y=this.floor;o.vy=0;o.on=null;this.thud&&this.thud(o)}}else o.y=this.floor;
 if(f.solid&&o.on===null)for(const q of this.objs){if(q===o||!q.fu||!q.fu.solid||q.held||q.on!==null)continue;const d=(f.sw+q.fu.sw)*bz-abs(o.x-q.x);if(d>0){const s=o.x<q.x?-1:o.x>q.x?1:(o.id<q.id?-1:1);o.x=clamp(o.x+s*min(d,600*dt+.5),hw,max(hw,this.w-hw))}}
 if(o.k==='wheel'){o.spin=(o.spin||0)+(o.sv||0)*dt;o.sv=(o.sv||0)*Math.exp(-dt*(o.drive?0:1.1));o.drive=0}};
const solids=W=>W.objs.filter(o=>o.fu&&o.fu.solid&&!o.held&&o.on===null);
const span=(W,o)=>{const hw=o.fu.sw*W.S*W.TS;return[o.x-hw,o.x+hw]};
/* duong nhay tu be mat nay sang be mat kia (null = san). Tra ve be mat ke tiep, undefined neu khong toi duoc */
W.route=function(c,from,to){if(from===to)return to;const z=c.z(this),R=470*z,GAP=250*z,top=96*this.S;
 const N=[null,...this.plats.filter(q=>q.w>22*z&&(q.f||q.y>top)).map(q=>q.id)];if(to!=null&&!N.includes(to))return undefined;
 const prev=new Map([[from,from]]),Q=[from];
 while(Q.length){const a=Q.shift(),A=this.surf(a);if(!A)continue;
  for(const b of N){if(prev.has(b))continue;let ok;if(b===null)ok=true;else{const B=this.surf(b);ok=B&&max(B.x-(A.x+A.w),A.x-(B.x+B.w),0)<=GAP&&A.y-B.y<=R}
   if(!ok)continue;prev.set(b,a);if(b===to){let s=b;while(prev.get(s)!==from)s=prev.get(s);return s}Q.push(b)}}};
/* diem dung tren san khong nam trong vat dac */
W.free=function(tx,cx){const p=12*this.S;for(const o of solids(this)){const[a,b]=span(this,o);if(tx>a-p&&tx<b+p){const s=cx<o.x?-1:1;return this.clearX(tx,s,p)??this.clearX(tx,-s,p)??tx}}return tx};
/* tim cho dung tren san khong trung vat dac nao, di tiep theo huong s */
W.clearX=function(x,s,p){p=p||20*this.S;for(let n=0;n<6;n++){let hit=0;for(const o of solids(this)){const[a,b]=span(this,o);if(x>a-p&&x<b+p){x=s<0?a-p:b+p;hit=1}}if(!hit)break}
 if(x<30*this.S||x>this.w-30*this.S)return null;return x};
/* nhay xuong san: khong dap xuong giua mot vat dac (tru khi dang chui vao chinh no) */
W.landX=function(c,x,y,only){if(!(only===null||only===undefined&&y>=this.floor-2))return x;const o=c.inside||c.task&&c.task.o,bz=this.S*this.TS;if(o&&o.fu&&o.fu.solid&&abs(x-o.x)<o.fu.sw*bz)return x;
 const s=Math.sign(x-c.x)||1,p=18*c.z(this);return this.clearX(x,s,p)??this.clearX(x,-s,p)??x};
const inside=c=>c.inside||c.task&&/^(box|boxhide)$/.test(c.task.k)&&c.task.ph>=1;
/* meo dang di tren san gap vat dac: nhay qua, khong di xuyen */
W.block=function(c,d,dt,z){if(c.on!=null||inside(c)||abs(d)<2)return false;const s=d>0?1:-1,bz=this.S*this.TS;
 for(const o of solids(this)){const[a,b]=span(this,o),e=s>0?a:b,dist=(e-c.x)*s;if(c.x>a-1&&c.x<b+1)continue;if(dist<-2||dist>(18+abs(c.v)/z*.14)*z)continue;
  const far=s>0?b:a,tx=c.x+d;
  if((tx-far)*s>8*z){const land=this.clearX(far+s*32*z,s,18*z);if(land==null){c.brake(dt,z);return true}c.v=0;c.spring(land,this.floor,0,null);c.aim.h=o.fu.h*bz+28*z;return true}
  if((tx-e)*s<-2*z)continue;c.brake(dt,z);if(abs(c.v)<8*z){c.v=0;c.dir=s;c.set('sit')}return true}
 return false};
/* meo lot vao trong vat dac (vd vua dat thung len meo): nhay ra ngoai */
W.unstick=function(c,z){if(c.inside&&!(c.task&&c.task.o===c.inside))c.inside=null;if(c.on!=null||inside(c)||/air|crouch|held/.test(c.st))return false;const bz=this.S*this.TS;
 for(const o of solids(this)){const[a,b]=span(this,o);if(c.x>a+3*z&&c.x<b-3*z){const s=c.x<o.x?-1:1,L=this.clearX(c.x,-1,24*z),R=this.clearX(c.x,1,24*z),x=L==null?R:R==null?L:abs(L-c.x)<abs(R-c.x)?L:R;if(x==null)return false;c.v=0;c.spring(x,this.floor,1,null);c.aim.h=o.fu.h*bz*.8+24*z;return true}}return false};
/* do choi lan vao vat dac thi bat ra */
W.collide=function(o,r){if(o.fu)return;const bz=this.S*this.TS;for(const f of solids(this)){const[a,b]=span(this,f),top=f.y-f.fu.h*bz*.9;
 if(o.y>top+4&&o.x>a-r&&o.x<b+r){const s=o.x<f.x?-1:1;o.x=s<0?a-r:b+r;if(o.vx*s<0)o.vx=-o.vx*.5}}};
W.inBox=function(o){return this.cats.filter(c=>c.task&&c.task.o===o&&/^(box|boxhide)$/.test(c.task.k)&&c.task.ph>=1)};
W.boxFor=function(c,k){let b=null;for(const o of this.objs){if(!o.fu||!/^(box|bigbox)$/.test(o.k)||o.held||o.on!==null)continue;if(k==='boxpush'&&o.k!=='box')continue;
 if((k==='box'||k==='boxhide')&&this.inBox(o).length>=o.fu.cap)continue;if(!b||abs(o.x-c.x)<abs(b.x-c.x))b=o}return b};
const users=(W,o,k)=>W.cats.filter(c=>c.task&&c.task.o===o&&(!k||c.task.k===k));
W.clearSpot=function(x,half){const fl=this.objs.filter(o=>o.fu&&!o.fu.wall&&!o.held&&o.on==null),z=this.S*this.TS,cl=p=>p<half*.6||p>this.w-half*.6?-1e9:Math.min(1e4,...fl.map(o=>Math.abs(o.x-p)-o.fu.w/2*z));let bp=x,bc=cl(x);if(bc>=half)return x;for(let d=6;d<this.w;d+=6)for(const p of[x-d,x+d]){const c=cl(p);if(c>=half)return p;if(c>bc){bc=c;bp=p}}return bp};
const duaAt=(W,o)=>W.cats.some(q=>q.dua&&q.task&&(q.task.k==='eatbowl'||q.task.k==='duacall'&&q.task.ph===3)&&(q.task.o===o||W.oanh&&W.oanh.bowl===o));
W.bowl=function(c){let b=null;for(const o of this.objs)if(o.k==='bowl'&&!o.held&&o.on===null&&o.food>.02&&(c&&c.dua||!duaAt(this,o))&&users(this,o,'eatbowl').filter(q=>q!==c).length<2&&(!b||abs(o.x-c.x)<abs(b.x-c.x)))b=o;return b};
W.bedFor=function(c){let b=null;for(const o of this.objs)if(o.fu&&(o.fu.den||o.fu.bed)&&!o.held&&o.on===null&&users(this,o).filter(q=>q!==c&&/gosleep|cozy/.test(q.task.k)).length<o.fu.cap&&
 (o.fu.bed?this.route(c,c.on,'f'+o.id+'_0')!==undefined:true)&&(!b||abs(o.x-c.x)-(o.fu.den?60:0)<abs(b.x-c.x)-(b.fu.den?60:0)))b=o;return b};
W.feed=function(x){let o=this.objs.find(o=>o.k==='bowl');if(!o)o=this.furn('bowl',x!=null?x:this.w*.45,this.floor-30);o.food=5;
 for(const c of this.cats)if(c.need&&c.need.food<.9&&!c.leaving&&!/held|air/.test(c.st)&&!(c.task&&c.task.k==='eatbowl')){if(/sleep/.test(c.st)&&c.need.energy<.4)continue;c.task=null;c.inside=null;c.mode='free';c.mt=.2+Math.random()*1.2}return o};

/* nhu cau: chi tinh khi nguoi dung dang lam viec tren may (W.live) */
W.needs=function(c,dt,z){const n=c.need||(c.need={food:.85,energy:.85});if(this.live===false)return;const P=pers(c),k=dt*(this.tspeed||1);
 n.food=max(0,n.food-k/10800*(P.food||1));
 if(/sleep/.test(c.st))n.energy=min(1,n.energy+k/(c.task&&c.task.bed?3600:7200));
 else n.energy=max(0,n.energy-k/16200*(P.energy||1)*(c.st==='move'&&abs(c.v)>200*z?1.5:1))};
W.needPick=function(c){const n=c.need;if(!n)return false;const P=pers(c),r=c.r,bowl=this.bowl(c);
 if(n.energy<.06){c.do('gosleep');return true}
 if(bowl&&n.food<(P.hungry||.55)){c.do('eatbowl');return true}
 if(n.energy<.12||n.energy<(P.tired||.3)&&r()<.45){c.do('gosleep');return true}
 if(n.food<.05){c.do(r()<.55?'sad':'beg');return true}
 if(n.food<.3&&r()<.3){c.do('beg');return true}
 return false};
W.homeW=function(c,w){const z=c.z(this),has=k=>this.objs.some(o=>o.k===k&&!o.held&&o.on!==undefined),free=k=>this.objs.some(o=>o.k===k&&!o.held&&o.on===null&&!users(this,o).some(q=>q!==c));
 const tree=this.objs.find(o=>o.k==='tree'&&!o.held&&o.on===null);w('climb',tree&&this.route(c,c.on,'f'+tree.id+'_2')!==undefined?2:0);
 w('shelfhop',this.plats.some(q=>q.f&&q.o.k==='shelf'&&this.route(c,c.on,q.id)!==undefined)?2.4:0);
 w('wheel',free('wheel')?1.8:0);w('tent',free('tent')?1.7:0);w('housepeek',free('house')?1.3:0);w('roof',this.objs.some(o=>o.k==='house'&&!o.held&&o.on===null&&this.route(c,c.on,'f'+o.id+'_0')!==undefined)?1:0);w('post',free('post')?1.5:0);w('tunnel',free('tunnel')?1.5:0);w('cozy',this.objs.some(o=>o.fu&&o.fu.bed&&!o.held&&o.on===null&&!users(this,o).some(q=>q!==c))?1.1:0);
 w('ball',has('ball')?2.2:0);w('mousey',has('mouse')?2:0)};

/* ---- tro moi ---- */
const lerp=(a,b,t)=>a+(b-a)*t;
const T2={
 eatbowl(T,dt,W,z){const o=T.o||(T.o=W.bowl(this));if(!o||!W.objs.includes(o)||o.held||o.on!==null)return true;
  if(T.ph===0){if(T.s==null){T.s=this.x<o.x?-1:1;if(users(W,o,'eatbowl').some(q=>q!==this&&q.task.s===T.s))T.s=-T.s}const ex=W.eatX?W.eatX(this,o,T.s,z):o.x+T.s*30*z,a=this.nav(W,dt,ex,null,6*z);if(a==='no')return true;if(a===true){T.ph=1;T.ex=ex;this.dir=-T.s;this.set('eatb')}return false}
  this.x+=(T.ex-this.x)*min(1,dt*8);this.v=0;this.dir=-T.s;if(this.st!=='eatb')this.set('eatb');const n=this.need,e=min(dt*.1*clamp((W.tspeed||1)/30,1,8),o.food,max(0,1-n.food));n.food+=e;o.food-=e;
  if(n.food>.97||o.food<=0){this.emit('heart');this.set('lickf');T.ph=2}return T.ph===2},
 beg(T,dt,W,z){const m=W.mouse;if(T.ph===0){const a=this.nav(W,dt,clamp(m.x,40*z,W.w-40*z),this.on,70*z);if(a===true||a==='no'||T.t>5){T.ph=1;this.emit('food')}return false}
  if(this.act('meow',dt,z,T)){if(this.r()<.5&&!T.again){T.again=1;T.go=0;this.emit('food');return false}return true}return false},
 sad(T,dt,W,z){if(!T.go){if(!this.brake(dt,z))return false;T.go=1;this.set('sad');this.emit('food')}if(this.r()<dt*.12)this.emit('food');return W.bowl(this)||this.t>(T.d||(T.d=7+this.r()*6))},
 gosleep(T,dt,W,z){T.long=1;const n=this.need||{energy:1},bz=W.S*W.TS,awake=()=>T.t>(T.min||0)&&(n.energy>=.98||n.food<.04&&W.bowl(this)&&n.energy>.35);
  if(T.ph===0){T.o=W.bedFor(this);T.ph=T.o?1:5;T.min=n.energy>.85?25:0;return false}
  if(T.ph===5){if(!T.go){if(!this.brake(dt,z))return false;T.go=1;this.set(this.r()<.6?'sleep':'loaf');T.lf=this.st==='loaf'}if(T.lf&&this.t>3)this.set('sleep'),T.lf=0;if(awake()){this.set('stretch');return true}return false}
  const o=T.o;if(!W.objs.includes(o)||o.held||o.on!==null)return true;
  if(o.fu.bed){const id='f'+o.id+'_0';if(T.ph===1){const a=this.nav(W,dt,o.x,id,10*z);if(a==='no')return true;if(a===true){T.ph=2;T.bed=1;this.set('knead');this.t=0}return false}
   if(this.on!==id)return true;if(this.st==='knead'&&this.t>2.2)this.set('sleep');if(awake()){this.set('stretch');return true}return false}
  const hw=o.fu.sw*bz;if(T.side==null)T.side=this.x<o.x?-1:1;
  if(T.ph===1){const a=this.nav(W,dt,o.x+T.side*(hw+18*z),null,7*z);if(a==='no')return true;if(a===true){T.ph=2;this.inside=o}return false}
  if(T.ph===2){this.dir=-T.side;this.set('move');this.v=-T.side*80*z;this.x+=this.v*dt;this.ph+=abs(this.v)*dt/z/55;if((this.x-o.x)*T.side<=2){this.x=o.x;this.v=0;this.set('sleep');T.bed=1;T.ph=3}return false}
  if(T.ph===3){this.x=o.x;if(this.st!=='sleep')this.set('sleep');if(awake()){T.ph=4;this.set('stretch')}return false}
  if(this.st==='stretch'&&this.busy())return false;this.dir=T.side;this.set('move');this.v=T.side*90*z;this.x+=this.v*dt;this.ph+=abs(this.v)*dt/z/55;if((this.x-o.x)*T.side>hw+14*z){this.inside=null;this.v=0;return true}return false},
 tent(T,dt,W,z){return den.call(this,'tent',T,dt,W,z)},
 housepeek(T,dt,W,z){return den.call(this,'house',T,dt,W,z)},
 roof(T,dt,W,z){const o=W.objs.find(o=>o.k==='house'&&!o.held&&o.on===null);if(!o)return true;this.task={k:'perchf',ph:0,t:0,n:0,sid:'f'+o.id+'_0',d:5+this.r()*6};return false},
 cozy(T,dt,W,z){const o=T.o||(T.o=W.objs.find(o=>o.fu&&o.fu.bed&&!o.held&&o.on===null));if(!o||!W.objs.includes(o))return true;const id='f'+o.id+'_0';
  if(T.ph===0){const a=this.nav(W,dt,o.x,id,10*z);if(a==='no')return true;if(a===true){T.ph=1;T.a=['knead','loaf','groom','flop'][this.r()*4|0];T.d=5+this.r()*5}return false}
  if(this.on!==id)return true;return this.act(T.a,dt,z,T)},
 perchf(T,dt,W,z){const q=W.plat(T.sid);if(!q)return true;
  if(T.ph===0){if(T.fx==null)T.fx=.25+this.r()*.5;const a=this.nav(W,dt,q.x+q.w*T.fx,T.sid,8*z);if(a==='no')return true;if(a===true){T.ph=1;T.a=T.a||['loaf','flop','sit','groom','tilt','blink'][this.r()*6|0];T.d=T.d||4+this.r()*5;if(this.r()<.5)this.dir=-this.dir}return false}
  if(this.on!==T.sid)return true;return this.act(T.a,dt,z,T)},
 climb(T,dt,W,z){const o=W.objs.find(o=>o.k==='tree'&&!o.held&&o.on===null);if(!o)return true;this.task={k:'perchf',ph:0,t:0,n:0,sid:'f'+o.id+'_'+(this.r()<.7?2:this.r()<.5?1:0),d:5+this.r()*6};return false},
 shelfhop(T,dt,W,z){const l=W.plats.filter(q=>q.f&&q.o.k==='shelf'&&q.id!==this.on&&W.route(this,this.on,q.id)!==undefined);if(!l.length)return true;const q=l[this.r()*l.length|0];
  this.task={k:'perchf',ph:0,t:0,n:0,sid:q.id,d:5+this.r()*7};return false},
 wheel(T,dt,W,z){const o=T.o||(T.o=W.objs.find(o=>o.k==='wheel'&&!o.held&&o.on===null));if(!o||!W.objs.includes(o)||o.held){this.inside=null;return true}const bz=W.S*W.TS,hw=o.fu.sw*bz;
  if(T.ph===0){if(W.cats.some(c=>c!==this&&c.inside===o))return true;if(T.side==null)T.side=this.x<o.x?-1:1;const a=this.nav(W,dt,o.x+T.side*(hw+16*z),null,8*z);if(a==='no')return true;
   if(a===true){T.ph=1;this.inside=o;this.spring(o.x,W.floor,0,null);this.aim.h=46*z}return false}
  if(T.ph===1){if(/crouch|air/.test(this.st))return false;T.ph=2;this.t=0;T.d=(6+this.r()*7)*(this.pw('wheel')>1?1.4:1);this.dir=-T.side}
  if(T.ph===2){this.x=o.x;this.y=W.floor-17*bz;this.set('move');const v=this.dir*min(250,40+this.t*160)*(this.t>T.d-1.2?max(0,T.d-this.t)/1.2:1)*z;this.v=v;this.ph+=abs(v)*dt/z/62;o.sv=-v/(56*bz);o.drive=1;
   if(this.t>T.d){T.ph=3;this.v=0;this.set('sit')}return false}
  if(!T.out){T.out=1;this.spring(o.x+T.side*(hw+34*z),W.floor,0,null);this.aim.h=52*z;return false}if(/crouch|air/.test(this.st))return false;this.inside=null;return true},
 post(T,dt,W,z){const o=T.o||(T.o=W.objs.find(o=>o.k==='post'&&!o.held&&o.on===null));if(!o||!W.objs.includes(o))return true;const hw=o.fu.sw*W.S*W.TS;if(T.side==null)T.side=this.x<o.x?-1:1;
  if(T.ph===0){const a=this.nav(W,dt,o.x+T.side*(hw+15*z),null,6*z);if(a==='no')return true;if(a===true){T.ph=1;this.dir=-T.side;this.set('scratch');o.wob=1;T.px=o.x+T.side*(7*W.S*W.TS+(this.dua?29:24)*z)}return false}
  this.x+=(T.px-this.x)*min(1,dt*10);this.v=0;this.dir=-T.side;if(this.st!=='scratch')this.set('scratch');o.wob=Math.max(o.wob||0,.35);if(W.fluff&&this.r()<dt*7)W.fluff(o.x+T.side*7*W.S*W.TS,this.y-(this.dua?52:66)*z+this.r()*14*z,z);if(this.t>3.6*this.K){if(this.r()<.45){this.task={k:'perchf',ph:0,t:0,n:0,sid:'f'+o.id+'_0',a:'loaf',d:4+this.r()*4};return false}return true}return false},
 tunnel(T,dt,W,z){const o=T.o||(T.o=W.objs.find(o=>o.k==='tunnel'&&!o.held&&o.on===null));if(!o||!W.objs.includes(o))return true;const hw=o.fu.w/2*W.S*W.TS;if(T.side==null)T.side=this.x<o.x?-1:1;
  if(T.ph===0){const a=this.nav(W,dt,o.x+T.side*(hw+12*z),null,8*z);if(a==='no')return true;if(a===true){T.ph=1;this.inside=o}return false}
  if(T.pk==null)T.pk=this.r()<.55;
  if(T.ph===2){this.brake(dt,z);this.v=0;const want=T.pk?(this.dua?'loaf':'tunnel'):'tunnel';if(this.st!==want){this.set(want);if(T.pk)this.dir=-T.side}if(this.t>(T.w||(T.w=T.pk?2.5+this.r()*3:1+this.r()*2.4))){T.ph=3}return false}
  const tx=T.ph===1?(T.pk?o.x-T.side*(69*W.S*W.TS-(this.dua?18:14)*z):o.x+T.side*4*z):o.x-T.side*(hw+40*z);const inT=abs(this.x-o.x)<hw+60*z;this.drive(tx-this.x,dt,z,0,inT);
  if(abs(tx-this.x)<6*z){if(T.ph===1){T.ph=2;this.t=0}else{this.inside=null;return true}}return false},
 mousey(T,dt,W,z){const o=W.obj('mouse');if(!o||o.held)return true;
  if(T.ph===0){if(o.on===undefined&&!o.grab)return T.t>4;if(o.grab&&o.grab!==this)return true;const a=this.nav(W,dt,o.x,o.on==='wall'?null:o.on,10*z);if(a==='no')return true;
   if(a===true){o.grab=this;o.carry=1;T.ph=1;T.tx=clamp(this.x+(this.r()<.5?-1:1)*(160+this.r()*260)*z,60*z,W.w-60*z);this.emit('note')}return false}
  if(T.ph===1){if(o.grab!==this)return true;const a=this.nav(W,dt,T.tx,this.on,12*z,1);if(a!==false||T.t>7){o.grab=null;o.carry=0;o.on=undefined;o.vy=-160;o.vx=this.dir*140;T.ph=2;this.set('wiggle');this.t=0}return false}
  if(T.ph===2){if(this.t<.7)return false;T.ph=3;this.dir=o.x<this.x?-1:1;this.spring(o.x,this.y,1);return false}
  return!/crouch|air/.test(this.st)}};
function den(kind,T,dt,W,z){const o=T.o||(T.o=W.objs.find(o=>o.k===kind&&!o.held&&o.on===null));if(!o||!W.objs.includes(o)||o.held||o.on!==null){this.inside=null;return true}
 const hw=o.fu.sw*W.S*W.TS;if(T.side==null)T.side=this.x<o.x?-1:1;const out=o.x+T.side*(hw+16*z),seat=o.x+T.side*30*z;
 if(T.ph===0){if(W.cats.some(c=>c!==this&&c.inside===o))return true;const a=this.nav(W,dt,out,null,7*z);if(a==='no')return true;if(a===true){T.ph=1;this.inside=o}return false}
 if(T.ph===1){this.dir=-T.side;this.set('move');this.v=-T.side*80*z;this.x+=this.v*dt;this.ph+=abs(this.v)*dt/z/55;if((this.x-seat)*T.side<=0){this.x=seat;this.v=0;T.ph=2;this.t=0;T.a=['loaf','sit','loaf','blink'][this.r()*4|0];T.d=7+this.r()*8;if(this.need&&this.need.energy<.5)T.a='sleep'}return false}
 if(T.ph===2){this.x=seat;this.dir=-T.side;if(this.st!==T.a)this.set(T.a);if(T.a==='sleep'&&this.r()<dt*.6)this.emit('z');if(this.t>T.d){T.ph=3;this.set('stretch')}return false}
 if(this.st==='stretch'&&this.busy())return false;this.dir=T.side;this.set('move');this.v=T.side*90*z;this.x+=this.v*dt;this.ph+=abs(this.v)*dt/z/55;if((this.x-o.x)*T.side>hw+14*z){this.inside=null;this.v=0;return true}return false}
const R0=Cat.prototype.run;Cat.prototype.run=function(T,dt,W,z){const f=T2[T.k];return f?f.call(this,T,dt,W,z):R0.call(this,T,dt,W,z)};
DUR.sad=6;

/* tro moi co the bam tu bang */
const NEW=[['tent','Chui lều, thò đầu ra'],['housepeek','Vào nhà gỗ ngó ra'],['roof','Lên mái nhà gỗ'],['climb','Leo cây cào'],['shelfhop','Nhảy lên kệ'],['wheel','Chạy bánh xe'],['post','Cào trụ móng'],['tunnel','Chui ống'],['cozy','Nằm ổ đệm'],['gosleep','Đi ngủ'],['eatbowl','Ra bát ăn'],['ball','Đá bóng chuông'],['mousey','Tha chuột bông'],['beg','Đòi ăn']];
for(const t of NEW)if(!E.TRICKS.some(q=>q[0]===t[0]))E.TRICKS.push(t);
Object.assign(E,{FU,PERS});
})(typeof window!=='undefined'?window:globalThis);
