/* Dua: nhan vat rieng, dung dau Nha meo. Doi la goi sen Oanh; chi Dua moi co Oanh mang com. Chay sau cat.js, home.js, duaart.js */
(function(root){
const E=root.MeoEngine,A=root.DuaArt;if(!E||!A)return;
const{Cat,World}=E,abs=Math.abs,min=Math.min,max=Math.max,sin=Math.sin,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
E.PERS.khoo={n:'Khó ở, tham ăn, mê ngủ',d:'Hay nheo mắt khó ở, đói là réo sen Oanh, mê nằm ngửa phơi bụng.',g:{food:2,rest:1.6,play:.95,high:1},food:1.3,tired:.45,hungry:.5,follow:.6,only:'dua'};
E.OB.dish={r:13};
const CALL=['Oanh đâu? Đồ ăn đâu?','Oanh đâuuu… Đồ ăn đâuuu…','Oanh đâu! Đồ ăn đâu!'];
const L={come:'Tao đi sang Úc rồi mày cũng gọi tao về à?',give:'Cho mày ăn à? Đồ con Dưa béo ị!',yum:'Ngon quá! Yêu sen nhất!',bye:'Boss ăn ngoan nhé!',pet:'Gì? Vuốt ve không no được. Đồ ăn đâu?',pot:'Hoa đẹp ghê… ăn được không?'};
E.DUA={CALL,L};
const say=(o,txt,who,snd)=>{o.say={txt,t:Math.max(2.4,txt.length*.075),who,snd,n:(o.say&&o.say.n||0)+1}};

/* ---- ve Dua bang pixel trong khung cua meo ---- */
const K=1.55;
const R0=Cat.prototype.render;
Cat.prototype.render=function(c,dt,W){if(!this.dua)return R0.call(this,c,dt,W);
 const B=E.BOX,s=this.st,z=this.z(W),sp=abs(this.v)/z,T=this.T;c.clearRect(0,0,B.w,B.h);if(this.gone)return;
 this.fl=(this.fl==null?1:this.fl)+((this.dir||1)-(this.fl==null?1:this.fl))*min(1,dt*10);
 this.bl=(this.bl==null?3:this.bl)-dt;if(this.bl<-.14)this.bl=2+Math.random()*4;this.sq=(this.sq||0)-dt;if(this.sq<-6&&Math.random()<dt*.15)this.sq=1.6+Math.random()*1.5;
 if(this.say)this.say.t-=dt;
 const st={t:T,eye:'open',mouth:0,paw:0,tilt:0,ph:this.ph||0};
 if(s==='move'||s==='wheelrun'){st.side=1;st.pose=this.low?'crouch':'walk';st.run=clamp((sp-130)/90,0,1)}
 else if(s==='scratch'){st.side=1;st.pose='stand';st.eye='happy'}
 else if(s==='hug'){st.pose='belly';st.kick=(this.t||0)*4.4;st.eye='happy'}
 else if(s==='air'||s==='swipe'){st.side=1;st.pose='jump';st.eye='big'}
 else if(s==='tunnel'||this.low&&this.inside&&this.inside.k==='tunnel'){st.side=1;st.pose='crawl';st.ph=this.ph||0}
 else if(/crouch|wiggle|stalk|pounce|tunnel/.test(s)){st.side=1;st.pose='crouch';st.eye='big'}
 else if(/loaf|sad|knead/.test(s)){st.side=1;st.pose='loaf';st.eye=s==='sad'?'squint':'happy'}
 else if(/sleep/.test(s)){st.pose='sleep';st.eye='closed'}
 else if(/flop|belly|roll/.test(s)){st.pose='belly';st.eye='closed'}
 else if(/eat|nibble|dip/.test(s)){st.pose='eat';st.eye='happy'}
 else if(/groom|lickf|nuzzle/.test(s)){st.pose='sit';st.paw=1;st.lick=true;st.tongue=sin(T*16)>0;st.eye='closed'}
 else{st.pose='sit';if(s==='tilt'||s==='chatter')st.tilt=.2;if(s==='held'||s==='pet')st.eye=s==='pet'?'squint':'big';if(this.pot)st.pot=1,st.tilt=-.2}
 if(this.callT>0){this.callT-=dt;st.pose='sit';st.side=0;st.eye='big';st.mouth=(this.callT*3%1)<.5?1:0;st.paw=this.callP?min(1,this.callT*2,(2.4-this.callT)*3):0}
 if(st.eye==='open'&&(this.bl<0||this.sq>0))st.eye=this.sq>0?'squint':'closed';
 /* vuot ve: cau cu nhau va tieng gu gu */
 if(s==='pet'){if(!this.petSaid){this.petSaid=1;say(this,L.pet,'cat','purr');W.duaLove=min(1,(W.duaLove||0)+.04)}this.petT=8}else if((this.petT=(this.petT||0)-dt)<0)this.petSaid=0;
 const sp2=A.sprite(st);
 c.save();c.translate(B.ox,B.oy);if(s!=='air'&&s!=='held'){c.fillStyle='rgba(10,5,20,.2)';c.beginPath();c.ellipse(0,2,54,5,0,0,7);c.fill()}
 c.imageSmoothingEnabled=false;c.save();if(this.fl<0)c.scale(-1,1);c.drawImage(sp2,-45*K,-73*K,90*K,75*K);c.restore();
 this.fx=(this.fx||[]).filter(q=>(q.t+=dt)<1.9);
 for(const q of this.fx){const u=q.t/1.9;c.save();c.globalAlpha=1-u**3;c.translate((q.x||0)+sin(q.t*4)*4+(q.k==='z'?u*14:0),-120-u*40);const k=(q.s||1)*Math.min(1,u*7);c.scale(k,k);
  if(q.k==='heart'){c.fillStyle='#ff5d73';c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-12,-3,-6,-11,0,-4);c.bezierCurveTo(6,-11,12,-3,0,6);c.fill()}
  else if(q.k==='z'){c.strokeStyle='#fff';c.lineWidth=2.4;c.beginPath();c.moveTo(-4,-5);c.lineTo(4,-5);c.lineTo(-4,5);c.lineTo(4,5);c.stroke()}
  else{c.fillStyle='#ffd24d';c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,e=i&1?3:7;c.lineTo(Math.cos(a)*e,sin(a)*e)}c.fill()}c.restore()}
 c.restore()};

/* ---- Dua khong an bat chung: doi la goi Oanh ---- */
const B0=World.prototype.bowl;World.prototype.bowl=function(c){const b=B0.call(this,c);return c&&c.dua&&b&&b.food<.4?null:b};
/* cho an: meo thuong dung canh bat, dau chui vao bat; Dua quay mat ra, ngoi ngay sau bat */
World.prototype.eatX=function(c,o,s,z){if(c.dua)shoo(this,c,o,z);return c.dua?o.x:o.x+s*(23*this.S*this.TS+4*z)};
/* boss Dua toi bat thi meo khac phai tranh ra */
function shoo(W,c,o,z){for(const q of W.cats)if(q!==c&&q.task&&q.task.k==='eatbowl'&&q.task.o===o){const s=q.x<o.x?-1:1;q.task={k:'stroll',ph:0,t:0,x:clamp(o.x+s*210*z,40*z,W.w-40*z),s:null};q.mode='free';q.emit('dizzy')}}
const N0=World.prototype.needPick;World.prototype.needPick=function(c){if(c.dua&&c.need){const n=c.need;if(n.food<.5){if(this.bowl(c)){c.do('eatbowl');return true}if(!(this.oanh&&this.oanh.cat!==c)){c.do('duacall');return true}}}return N0.call(this,c)};
const H0=World.prototype.homeW;World.prototype.homeW=function(c,w){H0.call(this,c,w);if(c.dua&&c.on==null)w('potsit',1.2)};
World.prototype.callOanh=function(c){if(!c||!c.dua||c.leaving)return;if(c.task&&c.task.k==='duacall')return;c.task=null;c.inside=null;c.mode='free';c.do('duacall')};

/* ---- tro rieng cua Dua ---- */
const T3={
 duacall(T,dt,W,z){T.long=1;const n=this.need||{food:1};
  if(T.ph===0){if(this.on!=null){const a=this.nav(W,dt,this.x,null,30*z);if(a==='no')return true;return false}if(!this.brake(dt,z))return false;T.ph=1}
  if(T.ph===1){this.set('sit');T.ph=2;T.w=0;this.calls=(this.calls||0)+1;this.callP=this.calls%3===1;this.callT=2.4;say(this,CALL[(this.calls-1)%3],'cat','meow');W.oanhCome(this);return false}
  const o=W.oanh;if(!o||o.cat!==this)return true;
  if(T.ph===2){this.dir=o.x<this.x?-1:1;if(o.st==='run'&&(T.w+=dt)>5.5){T.w=0;this.calls++;this.callT=2.4;this.callP=this.calls%3===1;say(this,CALL[(this.calls-1)%3],'cat','meow')}
   if(o.st==='serve'){T.ph=3;T.s=null}return T.t>60}
  if(T.ph===3){const d=o.bowl;if(!d||!W.objs.includes(d)){o.st='bye';o.t=0;return true}if(!T.at){if(T.s==null){T.s=this.x<d.x?-1:1}const a=this.nav(W,dt,d.x,null,6*z);if(a==='no'){o.st='bye';o.t=0;return true}if(a!==true)return false;T.at=1;this.dir=-T.s;shoo(W,this,d,z)}
   this.x+=(d.x-this.x)*min(1,dt*8);this.v=0;if(this.st!=='eatb')this.set('eatb');const e=min(dt*.12*clamp((W.tspeed||1)/30,1,8),max(0,1-n.food));n.food=min(1,n.food+e);d.food=max(0,d.food-e);
   if(n.food>.97){this.set('sit');say(this,L.yum,'cat','meow');for(let i=0;i<3;i++)this.emit('heart');W.duaLove=min(1,(W.duaLove||0)+.15);o.st='bye';o.t=0;T.ph=4;this.t=0}return false}
  return this.t>2.5},
 potsit(T,dt,W,z){if(this.on!=null)return true;if(!T.go){if(!this.brake(dt,z))return false;T.go=1;this.set('sit');this.pot=1;if(Math.random()<.6)say(this,L.pot,'cat')}if(this.t>(T.d||(T.d=5+Math.random()*4))){this.pot=0;return true}return false}};
const RN=Cat.prototype.run;Cat.prototype.run=function(T,dt,W,z){const f=T3[T.k];if(!f&&this.pot)this.pot=0;return f?f.call(this,T,dt,W,z):RN.call(this,T,dt,W,z)};

/* ---- sen Oanh: chay ra, quy xuong, dat bat, do hat, roi di ---- */
World.prototype.oanhCome=function(c){if(this.oanh)return;const S=this.S;let b=this.objs.find(o=>o.k==='bowl'&&!o.held&&o.on===null);if(!b){const bx=clamp(c.x+(c.x<this.w/2?1:-1)*90*S,80*S,this.w-80*S);b=this.needBowl?this.needBowl(bx):this.furn('bowl',bx,this.floor);b.on=null;b.y=this.floor;b.born=this.T}
 let side=b.x<this.w/2?-1:1;if(b.x+side*78*S<40*S||b.x+side*78*S>this.w-40*S)side=-side;const tx=clamp(b.x+side*78*S,40*S,this.w-40*S);
 this.oanh={cat:c,bowl:b,side,x:side<0?-90*S:this.w+90*S,tx,st:'run',t:0,ph:0,talk:0,eye:'open',arms:null,tilt:0,kib:[]};say(this.oanh,L.come,'girl')};
const ST=World.prototype.step;World.prototype.step=function(dt){ST.call(this,dt);this.oanhStep&&this.oanhStep(dt)};
World.prototype.oanhStep=function(dt){const o=this.oanh;if(!o)return;const S=this.S,c=o.cat;o.t+=dt;if(o.say)o.say.t-=dt;
 if(!this.cats.includes(c)||c.leaving)if(o.st!=='leave'){o.st='leave';o.t=0}
 const hold=()=>({l:[.35,'bag'],r:[-.35,'bowl']});
 if(o.st==='run'){const d=o.tx-o.x,v=260*S*dt;o.ph+=dt*14;o.x+=Math.sign(d)*min(abs(d),v);o.talk=o.t<1.2?((o.t*6)%1<.5?1:0):0;o.arms={l:[sin(o.ph)*.5+.2,'bag'],r:[-sin(o.ph)*.5-.2,'bowl']};if(abs(d)<2){o.st='stand';o.t=0;o.arms=hold()}}
 else if(o.st==='stand'){o.arms=hold();if(o.t>.5){o.st='kneel';o.t=0;say(o,L.give,'girl')}}
 else if(o.st==='kneel'){const t=o.t;o.talk=t<1.6?((t*6)%1<.5?1:0):0;
  if(t<.9)o.arms={l:[.35,'bag'],r:[lerp(-.35,1.25,t/.9),'bowl']};
  else{const b=o.bowl&&this.objs.includes(o.bowl)?o.bowl:null;if(o.f0==null)o.f0=b?b.food||0:0
   if(t<1.4)o.arms={l:[lerp(.35,1.05,(t-.9)/.5),'bag'],r:[lerp(1.1,-.2,(t-.9)/.5),null]},o.tilt=lerp(0,-1.6,(t-.9)/.5);
   else if(t<2.8){o.arms={l:[1.05,'bag'],r:[-.2,null]};o.tilt=-1.6;if(b)b.food=min(5,o.f0+(5-o.f0)*(t-1.4)/1.4);if(Math.random()<.6)o.kib.push({x:-166+Math.random()*4,y:-210,vx:-8+Math.random()*16,vy:-10})}
   else{o.tilt=0;o.arms={l:[.3,'bag'],r:[-.2,null]};o.st='serve';o.t=0}}}
 else if(o.st==='serve'){o.arms={l:[.3,'bag'],r:[-.2,null]};if(o.t>40){o.st='bye';o.t=0}}
 else if(o.st==='bye'){o.eye='smile';if(o.t>1.2&&!o.byeSaid){o.byeSaid=1;say(o,L.bye,'girl')}o.talk=o.t>1.2&&o.t<1.8?((o.t*6)%1<.5?1:0):0;if(o.t>2.4){o.st='leave';o.t=0;o.eye='open'}}
 else if(o.st==='leave'){o.ph+=dt*14;o.x+=o.side*260*S*dt;o.arms={l:[sin(o.ph)*.5+.2,'bag'],r:[-sin(o.ph)*.5,null]};if(o.x<-120*S||o.x>this.w+120*S){this.oanh=null}}
 for(const k of o.kib){k.vy+=500*dt;k.x+=k.vx*dt;k.y+=k.vy*dt}o.kib=o.kib.filter(k=>k.y<-4);
 for(const d of this.objs)if(d.k==='dish'&&d.left&&(d.left+=dt)>25)this.drop(d)};
E.DUA.K=K;
})(typeof window!=='undefined'?window:globalThis);
