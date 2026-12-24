/* Dua va sen Oanh: ve net roi doi sang pixel. Nhan vat rieng cua Minh Anh. */
(function(root){
const PI=Math.PI,sin=Math.sin,cos=Math.cos,lerp=(a,b,k)=>a+(b-a)*k;
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function pixer(W,H,F,pal,ol){const hi=mk(W,H),lo=mk(W/F,H/F),g=hi.getContext('2d'),l=lo.getContext('2d',{willReadFrequently:true}),P=pal.map(hex),O=hex(ol);
 return draw=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);draw(g);l.clearRect(0,0,lo.width,lo.height);l.imageSmoothingEnabled=true;l.drawImage(hi,0,0,lo.width,lo.height);
  const d=l.getImageData(0,0,lo.width,lo.height),a=d.data,w=lo.width,h=lo.height,op=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){const k=i*4;if(a[k+3]<120){a[k+3]=0;continue}op[i]=1;let b=0,bd=1e9;for(let j=0;j<P.length;j++){const p=P[j],dd=(p[0]-a[k])**2+(p[1]-a[k+1])**2+(p[2]-a[k+2])**2;if(dd<bd){bd=dd;b=j}}a[k]=P[b][0];a[k+1]=P[b][1];a[k+2]=P[b][2];a[k+3]=255}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(op[i])continue;if((x>0&&op[i-1])||(x<w-1&&op[i+1])||(y>0&&op[i-w])||(y<h-1&&op[i+w])){const k=i*4;a[k]=O[0];a[k+1]=O[1];a[k+2]=O[2];a[k+3]=255}}
  l.putImageData(d,0,0);return lo}}
const E=(g,x,y,rx,ry,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,r,0,7);g.fill()};
const RR=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const L=(g,c,w,f)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();f();g.stroke()};

let C={G:'#b9bdc6',GL:'#d6d9df',GD:'#8a8f99',GDD:'#5f646e',W:'#f6f3ee',P:'#f0b0ae',N:'#d6928b',EY:'#c9c04b',PU:'#1d1a1a',R:'#d8343a',RL:'#ff8a7a',T:'#e36f86',M:'#7a2f35'};
const POT=['#2f6f6a','#3c8c85','#c9a46c','#24524e'];
function eyes(g,e){for(const s of[-1,1]){const x=s*25,y=-6;
 if(e==='closed'||e==='sleep'){L(g,C.GDD,4,()=>{g.moveTo(x-12,y-2);g.quadraticCurveTo(x,y+6,x+12,y-2)});continue}
 if(e==='happy'){L(g,C.GDD,4,()=>{g.moveTo(x-12,y+2);g.quadraticCurveTo(x,y-12,x+12,y+2)});continue}
 const big=e==='big';E(g,x,y,big?16:13,big?17:14,C.EY);if(big){E(g,x,y+1,9,10,C.PU);E(g,x+5,y-6,4.5,4.5,'#ffffff');E(g,x-4,y+5,2.2,2.2,'#ffffff')}else{E(g,x,y,3.2,10.5,C.PU);E(g,x+5,y-6,3,3,'#ffffff')}
 if(e==='squint'){g.fillStyle=C.G;g.beginPath();g.moveTo(x-17,y-22);g.lineTo(x+17,y-22);g.lineTo(x+17,y+(s<0?-3:1));g.lineTo(x-17,y+(s<0?1:-3));g.fill();L(g,C.GDD,3.5,()=>{g.moveTo(x-15,y+(s<0?1:-3));g.lineTo(x+15,y+(s<0?-3:1))})}}}
function head(g,s){g.save();g.rotate(s.tilt||0);
 for(const k of[-1,1]){g.fillStyle=C.G;g.beginPath();g.moveTo(k*60,-20);g.lineTo(k*50,-72);g.lineTo(k*16,-48);g.closePath();g.fill();g.fillStyle=C.P;g.beginPath();g.moveTo(k*52,-30);g.lineTo(k*47,-60);g.lineTo(k*27,-46);g.closePath();g.fill()}
 E(g,0,2,72,56,C.G);E(g,-56,18,26,23,C.G);E(g,56,18,26,23,C.G);E(g,0,8,40,34,C.GL);
 L(g,C.GD,6,()=>{g.moveTo(-15,-48);g.lineTo(-10,-24);g.moveTo(0,-53);g.lineTo(0,-26);g.moveTo(15,-48);g.lineTo(10,-24);g.moveTo(-68,2);g.lineTo(-48,6);g.moveTo(-66,16);g.lineTo(-48,16);g.moveTo(68,2);g.lineTo(48,6);g.moveTo(66,16);g.lineTo(48,16)});
 E(g,-13,23,16,13,C.W);E(g,13,23,16,13,C.W);E(g,0,36,13,9,C.W);
 eyes(g,s.eye||'open');E(g,-44,20,10,6,C.P);E(g,44,20,10,6,C.P);
 g.fillStyle=C.N;g.beginPath();g.moveTo(-8,12);g.lineTo(8,12);g.lineTo(0,21);g.closePath();g.fill();
 if(s.mouth>0){E(g,0,34,10*s.mouth+3,9*s.mouth+2,C.M);E(g,0,38,7*s.mouth+1,4*s.mouth+1,C.T)}
 else if(s.tongue){E(g,0,31,5,4,C.M);E(g,0,36,6,7,C.T)}
 else L(g,C.GDD,3,()=>{g.moveTo(0,21);g.lineTo(0,25);g.quadraticCurveTo(-6,31,-12,26);g.moveTo(0,25);g.quadraticCurveTo(6,31,12,26)});
 if(s.eye==='sleep')for(let i=0;i<0;i++);
 g.restore()}
function leg(g,x,y,len,ang){g.save();g.translate(x,y);g.rotate(ang);RR(g,-11,-4,22,len,11,C.G);L(g,C.GD,3.5,()=>{g.moveTo(-9,len*.45);g.lineTo(9,len*.45);g.moveTo(-9,len*.65);g.lineTo(9,len*.65)});E(g,0,len-4,13,8,C.W);L(g,'#c9c4bc',2,()=>{g.moveTo(-4,len-8);g.lineTo(-4,len-1);g.moveTo(4,len-8);g.lineTo(4,len-1)});g.restore()}
function dua(g,s){g.translate(180,292);const t=s.t||0;
 if(s.pose==='belly'||s.pose==='sleep'){const w=s.kick!=null?(1-Math.abs(sin(s.kick)))**3*.7-.2:s.pose==='belly'?sin(t*9)*.35:sin(t*.8)*.05,br=1+sin(t*1.6)*.02;
  L(g,C.G,24,()=>{g.moveTo(80,-26);g.quadraticCurveTo(130,-20,140,-46+sin(t*1.5)*6)});L(g,C.GDD,24,()=>{g.moveTo(132,-36);g.lineTo(140,-46+sin(t*1.5)*6)});
  leg(g,62,-48,48,-2.4+w);leg(g,40,-52,48,-2.9-w);
  g.save();g.scale(1,br);E(g,0,-38,100,40,C.G);E(g,10,-52,72,26,C.W);L(g,C.GD,6,()=>{g.moveTo(-60,-16);g.quadraticCurveTo(-40,-8,-30,-14);g.moveTo(40,-12);g.quadraticCurveTo(60,-6,72,-16)});g.restore();
  leg(g,-50,-64,44,-2.6-w*1.3);leg(g,-28,-66,40,-3.4+w*1.3);
  g.save();g.translate(-98,-56);g.rotate(-.5);g.scale(.86,.86);head(g,{...s,tilt:0});g.restore();return}
 if(s.pot)g.translate(0,-40);if(s.sc)g.scale(s.sc,s.sc);
 const br=1+sin(t*2.2)*.012,tw=sin(t*1.6)*10*(s.tail??1);
 L(g,C.G,26,()=>{g.moveTo(70,-20);g.quadraticCurveTo(118,-16,112+tw*.4,-62-tw*.2)});L(g,C.GDD,26,()=>{g.moveTo(113+tw*.4,-52-tw*.2);g.lineTo(112+tw*.4,-62-tw*.2)});
 L(g,C.GD,5,()=>{g.moveTo(100,-22);g.lineTo(96,-8);g.moveTo(116,-40);g.lineTo(104,-34)});
 g.save();g.scale(1,br);
 E(g,-56,-34,44,36,C.G);E(g,56,-34,44,36,C.G);E(g,0,-70,80,70,C.G);
 L(g,C.GD,7,()=>{for(const k of[-1,1]){g.moveTo(k*74,-100);g.quadraticCurveTo(k*58,-92,k*62,-80);g.moveTo(k*80,-70);g.quadraticCurveTo(k*64,-62,k*68,-50);g.moveTo(k*84,-36);g.quadraticCurveTo(k*68,-30,k*70,-20)}});
 E(g,0,-78,44,54,C.W);g.restore();
 const pw=s.paw||0;if(pw<=0)leg(g,-18,-82,82,0);leg(g,18,-82,82,0);
 if(s.pot){g.save();g.translate(0,40);g.fillStyle='#2f6f6a';g.beginPath();g.moveTo(-96,-78);g.lineTo(96,-78);g.lineTo(82,0);g.lineTo(-82,0);g.closePath();g.fill();RR(g,-100,-86,200,16,6,'#3c8c85');g.fillStyle='#c9a46c';g.beginPath();g.moveTo(-90,-44);g.lineTo(90,-44);g.lineTo(87,-28);g.lineTo(-87,-28);g.closePath();g.fill();L(g,'#24524e',4,()=>{g.moveTo(-40,-36);g.lineTo(40,-36)});g.restore()}
 const hy=s.pose==='eat'?-104+sin(t*7)*3:-152;
 RR(g,-46,hy+40,92,10,5,C.GDD);E(g,0,hy+56,8,8,C.R);E(g,-2,hy+53,3,3,C.RL);
 g.save();g.translate(0,hy);head(g,s);g.restore();
 if(pw>0){const a=s.lick?-2.75+sin(t*10)*.12:-2.25-sin(t*9)*.35*pw;leg(g,-22,-96,lerp(80,54,pw),lerp(0,a,pw))}}

const O={SK:'#ffe0cf',SKD:'#f2bfa8',H:'#4a2820',HL:'#80452f',HM:'#a8613f',TOP:'#2b2631',TOPL:'#45404d',JE:'#40608f',JL:'#5c7fb0',SH:'#f2eee8',EY:'#3a2420',BL:'#ffb2a6',LI:'#e0604f',BW:'#9cc4a2',BWD:'#5f8f6c',BAG:'#d9b27a',BAGD:'#a8803f',KB:'#8a5226'};
function arm(g,x,y,ang,hold,tilt){g.save();g.translate(x,y);g.rotate(ang);RR(g,-8,-4,16,58,8,O.TOP);E(g,0,58,9,9,O.SK);
 if(hold==='bowl'){g.save();g.translate(0,66);g.rotate(-ang);RR(g,-20,-6,40,14,4,O.BW);RR(g,-20,-6,40,5,3,'#c4e0c8');E(g,0,-7,14,4,O.KB);g.restore()}
 if(hold==='bag'){g.save();g.translate(0,62);g.rotate(-ang+(tilt||0));RR(g,-14,-34,28,40,4,O.BAG);RR(g,-14,-34,28,7,3,O.BAGD);E(g,0,-12,6,5,'#ffffff');E(g,-4,-19,2,2,'#ffffff');E(g,4,-19,2,2,'#ffffff');g.restore()}
 g.restore()}
function oanh(g,s){g.translate(180,392);const t=s.t||0,run=s.pose==='run',kn=s.pose==='kneel',bob=run?Math.abs(sin(s.ph))*-8:sin(t*2)*1.5,dy=(kn?58:0)+bob;
 g.translate(0,dy);
 g.fillStyle=O.H;g.beginPath();g.moveTo(-64,-246);g.quadraticCurveTo(-84,-160,-62,-120+(run?sin(s.ph)*4:0));g.lineTo(62,-120-(run?sin(s.ph)*4:0));g.quadraticCurveTo(84,-160,64,-246);g.closePath();g.fill();
 L(g,O.HL,4,()=>{g.moveTo(-58,-200);g.quadraticCurveTo(-66,-160,-56,-130);g.moveTo(58,-200);g.quadraticCurveTo(66,-160,56,-130)});
 const sw=run?sin(s.ph)*.7:0;
 if(kn){for(const k of[-1,1]){E(g,k*30,-60,16,7,O.SH);L(g,O.JE,24,()=>{g.moveTo(k*12,-96);g.lineTo(k*42,-80);g.lineTo(k*32,-62)});E(g,k*42,-81,10,8,O.JL)}}
 else for(const[k,a]of[[-1,sw],[1,-sw]]){g.save();g.translate(k*13,-98);g.rotate(a);RR(g,-12,0,24,92,10,O.JE);RR(g,-12,0,24,30,10,O.JL);E(g,k*3,94,15,8,O.SH);g.restore()}
 RR(g,-34,-176,68,86,20,O.TOP);RR(g,-34,-176,68,20,12,O.TOPL);E(g,0,-176,14,8,O.SK);
 const ar=s.arms||{l:[run?-sw*.9:.25,null],r:[run?sw*.9:-.25,null]};
 arm(g,-36,-166,ar.l[0],ar.l[1],s.tilt);arm(g,36,-166,ar.r[0],ar.r[1],s.tilt);
 g.save();g.translate(0,-232);g.rotate(s.tiltH||0);
 E(g,-58,6,8,11,O.SK);E(g,58,6,8,11,O.SK);E(g,0,0,60,58,O.SK);
 for(const k of[-1,1]){const x=k*22;if(s.eye==='smile')L(g,O.EY,4.5,()=>{g.moveTo(x-9,6);g.quadraticCurveTo(x,-4,x+9,6)});else{E(g,x,4,7.5,10,O.EY);E(g,x+2.5,0,3,3,'#ffffff');L(g,O.EY,3,()=>{g.moveTo(x-9,-6);g.lineTo(x+9,-8)})}}
 E(g,-34,22,10,6,O.BL);E(g,34,22,10,6,O.BL);E(g,0,16,2.5,2,O.SKD);
 if(s.talk>0)E(g,0,36,8,4+5*s.talk,O.LI);else L(g,O.LI,4,()=>{g.moveTo(-9,33);g.quadraticCurveTo(0,40,9,33)});
 g.fillStyle=O.H;g.beginPath();g.moveTo(-64,8);g.quadraticCurveTo(-68,-70,0,-68);g.quadraticCurveTo(68,-70,64,8);g.lineTo(56,-12);g.lineTo(46,-6);g.lineTo(36,-18);g.lineTo(22,-10);g.lineTo(10,-20);g.lineTo(-4,-12);g.lineTo(-16,-22);g.lineTo(-28,-12);g.lineTo(-40,-20);g.lineTo(-50,-8);g.lineTo(-58,-16);g.closePath();g.fill();
 L(g,O.HM,5,()=>{g.moveTo(-36,-52);g.quadraticCurveTo(0,-64,36,-52)});
 g.fillStyle=O.H;for(const k of[-1,1]){g.beginPath();g.moveTo(k*62,-6);g.quadraticCurveTo(k*72,50,k*58,92);g.lineTo(k*48,70);g.quadraticCurveTo(k*54,30,k*50,-4);g.closePath();g.fill()}
 g.restore()}
/* ---- Dua nhin nghieng: di, chay, nhay, rinh, nam ---- */
function standUp(g,s){const t=s.t||0,k1=sin(t*15),k2=sin(t*15+PI);
 const lg=(x,y,a,len,col)=>{g.save();g.translate(x,y);g.rotate(a);RR(g,-12,-6,24,len,12,col);E(g,0,len-4,13,8,C.W);g.restore()};
 lg(-44,-58,.05,58,C.GD);lg(-14,-56,-.05,56,C.G);
 g.save();g.translate(-30,-62);g.rotate(-1.15);g.translate(60,70);
 L(g,C.G,22,()=>{g.moveTo(-90,-92);g.quadraticCurveTo(-150,-70,-150+sin(t*2.2)*8,-20)});
 lg(-50,-60,0,40,C.GD);
 E(g,0,-84,98,48,C.G);E(g,14,-56,72,20,C.W);
 L(g,C.GD,7,()=>{for(const x of[-52,-22,8,36]){g.moveTo(x,-130);g.quadraticCurveTo(x+8,-112,x+2,-98)}});
 lg(58,-62,-.25+k1*.35,62,C.GD);lg(44,-60,-.15+k2*.35,62,C.G);
 g.restore();
 RR(g,-52,-196,40,9,4,C.GDD);E(g,-34,-184,7,7,C.R);
 g.save();g.translate(-12,-232);g.scale(.78,.78);head(g,s);g.restore()}
function side(g,s){const t=s.t||0,P=s.pose,run=s.run||0;let by=P==='crouch'?18:P==='loaf'?36:P==='crawl'?40:0;
 g.translate(180,292);if(P==='jump'){g.translate(0,-30);g.rotate(-.16)}if(P==='stand'){standUp(g,s);return}
 const A=P==='walk'||P==='crawl'?.42+run*.38:0,ph=s.ph||0,tw=sin(t*2.2)*8;
 L(g,C.G,22,()=>{g.moveTo(-90,-92+by);g.quadraticCurveTo(-142,-104+by,-134+tw,-158+by)});L(g,C.GDD,22,()=>{g.moveTo(-135+tw,-148+by);g.lineTo(-134+tw,-158+by)});
 const lg=(x,a,len,col)=>{g.save();g.translate(x,-60+by);g.rotate(a);RR(g,-12,-6,24,len,12,col);E(g,0,len-4,13,8,C.W);g.restore()};
 const ll=P==='crouch'?42:P==='crawl'?24:P==='jump'?56:60,ja=P==='jump';
 if(P!=='loaf'){lg(-50,ja?.9:sin(ph)*A,ll,C.GD);lg(58,ja?-.9:sin(ph+PI)*A,ll,C.GD)}
 E(g,0,-84+by,98,48,C.G);E(g,14,-56+by,72,20,C.W);
 L(g,C.GD,7,()=>{for(const x of[-52,-22,8,36]){g.moveTo(x,-130+by);g.quadraticCurveTo(x+8,-112+by,x+2,-98+by)}});
 if(P!=='loaf'){lg(-64,ja?1.1:sin(ph+PI)*A,ll,C.G);lg(44,ja?-1.1:sin(ph)*A,ll,C.G)}else{E(g,70,-44,24,12,C.W);E(g,-70,-44,22,12,C.G)}
 RR(g,52,-104+by,40,9,4,C.GDD);E(g,72,-92+by,7,7,C.R);
 g.save();g.translate(96,-128+by+(P==='walk'?Math.abs(sin(ph))*-3:0));g.scale(.8,.8);head(g,s);g.restore()}
const duaPix=pixer(360,300,4,Object.values(C).concat(['#ffffff','#3b3f47'],POT),'#2f2f38');
const ganPix=pixer(360,400,4,Object.values(O).concat(['#ffffff']),'#2a1f24');
function sprite(s){return duaPix(g=>s.side?side(g,s):dua(g,s))}
function girl(s){return ganPix(g=>oanh(g,s))}
root.DuaArt={sprite,girl,C,O,pixer};
})(typeof window!=='undefined'?window:globalThis);
