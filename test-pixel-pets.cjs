const assert=require('node:assert/strict');
require('./src/pixel-pets.js');
require('./src/cat.js');
const E=globalThis.MeoEngine,W=new E.World();
W.w=1000;W.floor=700;
let frames=0,depth=0;
const c=new Proxy({save(){depth++},restore(){depth--},fillRect(...v){assert(v.every(Number.isFinite));frames++}},{get:(o,k)=>o[k]||(()=>{})});
const pets=E.BREEDS.filter(b=>b.g.pixel);
assert.equal(pets.length,5);
for(const b of pets){
 const a=new E.Cat(b.id,7,b.name);
 E.portrait(c,b.g,'sit');
 a.x=250;a.y=700;
 for(const st of ['sit','move','air','sleep','held','swipe']){
  a.set(st);
  for(let i=0;i<60;i++){
   a.T+=1/60;a.t+=1/60;a.ph=i/30;a.v=st==='move'?120:0;
   a.render(c,1/60,W);assert.equal(depth,0);
  }
 }
}
assert(frames>50000);
console.log('OK',frames);