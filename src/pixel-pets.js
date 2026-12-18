/* Built-in companions. Rendered in local coordinates, facing right, feet at (0,0). */
(function(root){
'use strict';
const pets=[
 ['bud','Mầm Bông','#81ce90','#39866f','leaf'],
 ['puff','Bông Mây','#9fc8fa','#536ea7','wing'],
 ['berry','Mứt Dâu','#f7909e','#bc4765','leaf'],
 ['dusk','Đốm Đêm','#bfadf8','#7156ad','wing'],
 ['honey','Mật Ong','#ffcc63','#c97830','wing']
];
const group=['pixel','Thú pixel',pets.map(([key,name,body,shade,kind])=>
 ['pixel-'+key,name,{pixel:{body,shade,kind}}])];
function draw(c,p,pose,t,o){
 const ink='#242039', cream='#fff3da', wave=Math.sin(t*3);
 const step=Math.sin(o.phase||0)*(o.walk||0);
 const rest=Math.max(0,Math.min(1,((pose.ky??-60)+38)/22));
 const lift=Math.abs(step)*1.6 + (p.kind==='wing' ? (wave+1)*.65 : 0);
 c.save();c.scale(4,4);
 function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function tile(x,y,w,h,color){
  r(x+1,y,w-2,h,ink);r(x,y+1,w,h-2,ink);
  r(x+1,y+1,w-2,h-2,color);
 }
 for(const side of [-1,1]){
  const stride=side*step;
  tile(side*4-2+stride*2,-4-Math.max(0,stride)*2-(o.air?2:0),6,4,p.shade);
 }
 c.translate(0,-lift+rest*2);
 if(p.kind==='wing'){
  for(const side of [-1,1]){
   const y=-12+side*Math.sin(t*9)*1.4;
   tile(side*9-3,y,7,5,cream);
   r(side*10-1,y+2,3,1,'#d9e1ff');
  }
 }
 tile(-8,-13,16,11,p.shade);tile(-6,-11,12,8,cream);
 const reach=Math.max(0,Math.min(1,((pose.ax||0)-15)/12));
 tile(5+reach*2,-9-reach*2,5,5,p.body);
 tile(-8,-9-step,4,5,p.body);
 c.translate((o.look||0)*.8+reach,rest*3+wave*.35);
 if(p.kind==='leaf'){
  r(-1,-23,2,5,ink);tile(-6,-25+wave*.45,6,4,'#75b751');
  tile(0,-26-wave*.45,7,5,'#a2df69');
 }else tile(-2,-23+wave*.5,5,5,p.shade);
 tile(-8,-20,17,13,p.body);r(-5,-19,7,1,cream);
 for(const x of [-3,4]){
  if(pose.eye<.36)r(x,-13,3,1,ink);
  else{r(x,-16,2,4,ink);r(x,-16,1,1,'white')}
  r(x-1,-12,3,1,'#f58285');
 }
 r(0,-12,3,pose.open>.35?2:1,ink);
 c.restore();
}
root.PixelPets={group,draw};
})(typeof self==='undefined'?globalThis:self);
