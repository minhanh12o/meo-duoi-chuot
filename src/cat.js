/* Meo Duoi Chuot - cat engine: genome, drawing, behaviour. No DOM needed except a canvas per cat. */
(function(root){
'use strict';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min;
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>max(a,min(b,v));
function rng(s){s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
const mix=(a,b,k)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(lerp(v,b[i],k)).toString(16).padStart(2,'0')).join('')};
const NOISE=(()=>{const r=rng(77);return Array.from({length:512},r)})();

/* ---------- breeds ---------- */

const D={base:'#e8953a',mark:'#b9601c',light:'#fff3e0',pat:'tabby',white:1,eye:'#9db83a',nose:'#e58b86',fur:2,ear:'up',tail:1,fat:1,leg:1,size:1,head:1,lay:'calico',face:'split',hw:1,flat:0};
const V='#fffaf2',P_='patch',GROUPS=[
['ta','Mèo ta',[
 ['vang','Mướp vàng',{}],['xam','Mướp xám',{base:'#9a958c',mark:'#4e4a47',light:'#efe9df',eye:'#c9a23a',white:0}],
 ['nau','Mướp nâu',{base:'#a07a52',mark:'#54381f',light:'#ead6b8',eye:'#a9b04a',white:0}],['ho','Vằn hổ',{base:'#c98a45',mark:'#3d2516',light:'#f6e3c4',eye:'#c8b23a',white:0,fur:1.6}],
 ['kem','Mướp kem',{base:'#f0cd9c',mark:'#d69a5c',light:'#fffaf0',eye:'#c79a3c'}],['xamtat','Mướp xám đi tất',{base:'#8d8a86',mark:'#45423f',light:'#ffffff',eye:'#8fb04a'}],
 ['mun','Mèo mun',{base:'#34323d',mark:'#25232c',light:'#45424f',pat:'solid',white:0,eye:'#f0c63c',nose:'#4a4350'}],['tuyet','Mèo trắng',{base:'#fbf8f3',mark:'#e9e2d8',light:'#ffffff',pat:'solid',eye:'#8fb04a'}],
 ['khoi','Xám khói',{base:'#7e838c',mark:'#5f646e',light:'#9aa0a9',pat:'solid',white:0,eye:'#d8b23e',nose:'#5d626b'}],['coc','Mèo cộc đuôi',{base:'#a59a8c',mark:'#5a5148',light:'#ffffff',tail:.22,eye:'#93b355'}],
 ['matbiec','Trắng hai màu mắt',{base:'#fbf8f3',mark:'#e9e2d8',light:'#ffffff',pat:'solid',eye:'#5fb0dc',eye2:'#dcae3c'}],['hmong','Mèo cộc H’Mông',{base:'#6f6a66',mark:'#322e2d',light:'#a39c95',white:0,tail:.22,fat:1.1,fur:2.6,eye:'#9fb64a'}]]],
['tamthe','Tam thể',[
 ['tamthe','Tam thể',{base:V,mark:'#e58a35',mark2:'#3b3433',pat:P_,light:'#ffffff',eye:'#8fb04a'}],['tamnhat','Tam thể nhạt màu',{base:V,mark:'#f0c190',mark2:'#98a0ab',pat:P_,light:'#ffffff',eye:'#7fb39a'}],
 ['tamvan','Tam thể vằn',{base:V,mark:'#dc8a3c',mark2:'#8b7a69',pat:P_,light:'#ffffff',stripe:1,eye:'#a8b548'}],['tamtrang','Tam thể nhiều trắng',{base:'#ffffff',mark:'#e58a35',mark2:'#2f2a2c',pat:P_,light:'#ffffff',lay:'few',eye:'#d4ae3e'}],
 ['tamxu','Tam thể lông dài',{base:V,mark:'#dd7f2e',mark2:'#40363a',pat:P_,light:'#ffffff',fur:4,tail:1.6,eye:'#c9a53a'}],['doimoi','Đồi mồi',{base:'#3a3232',mark:'#cf7a32',mark2:'#e9b36a',light:'#5a4740',pat:'tortie',white:0,eye:'#d6b23c',nose:'#6b4a47'}],
 ['doitrang','Đồi mồi trắng',{base:'#3f3535',mark:'#cf7a32',mark2:'#e9b36a',light:'#ffffff',pat:'tortie',eye:'#b9b23c'}],['doinhat','Đồi mồi nhạt',{base:'#8f96a1',mark:'#e8c19b',mark2:'#f3dcc2',light:'#b5bac2',pat:'tortie',white:0,eye:'#dba63e'}]]],
['hoa','Mèo hoa',[
 ['bosua','Bò sữa',{base:'#ffffff',mark:'#2f2d35',mark2:'#2f2d35',pat:P_,lay:'cow',light:'#ffffff',eye:'#e0bd3d'}],['tux','Áo đuôi tôm',{base:'#33313a',mark:'#33313a',light:'#ffffff',pat:'tux',eye:'#e0bd3d',nose:'#d98a8f'}],
 ['khoangvang','Khoang vàng trắng',{base:V,mark:'#e8953a',mark2:'#e8953a',pat:P_,lay:'saddle',light:'#ffffff',stripe:1,eye:'#b7a53a'}],['khoangxam','Khoang xám trắng',{base:'#ffffff',mark:'#8a9099',mark2:'#8a9099',pat:P_,lay:'saddle',light:'#ffffff',eye:'#8fb04a'}],
 ['khoangnau','Khoang nâu trắng',{base:V,mark:'#8a5f3d',mark2:'#8a5f3d',pat:P_,lay:'cow',light:'#ffffff',stripe:1,eye:'#c3ac3c'}],['ria','Mèo ria mép',{base:'#ffffff',mark:'#2f2d35',mark2:'#2f2d35',pat:P_,lay:'saddle',face:'ria',light:'#ffffff',eye:'#cdb63e'}],
 ['matna','Mèo đeo mặt nạ',{base:'#ffffff',mark:'#3a3640',mark2:'#3a3640',pat:P_,lay:'few',face:'mask',light:'#ffffff',eye:'#9fc04a'}],['domdau','Đốm lưng',{base:V,mark:'#6d6a70',mark2:'#6d6a70',pat:P_,lay:'dots',light:'#ffffff',eye:'#7fb39a'}],
 ['tuxxam','Áo xám cổ trắng',{base:'#7d848f',mark:'#7d848f',light:'#ffffff',pat:'tux',eye:'#dca83e'}],['tuxvang','Áo vàng cổ trắng',{base:'#e59642',mark:'#e59642',light:'#ffffff',pat:'tux',eye:'#b8a83c'}]]],
['a','Châu Á',[
 ['xiem','Xiêm',{base:'#f1e2c9',mark:'#5a4034',light:'#faf2e2',pat:'point',white:0,eye:'#4d9fe0',nose:'#5b4039',fur:.8,fat:.84,leg:1.1,ear:'big',tail:.7,hw:.93}],['xiemxanh','Xiêm xanh',{base:'#eceae6',mark:'#7e8794',light:'#f8f7f4',pat:'point',white:0,eye:'#5aa5e6',nose:'#7b828d',fur:.8,fat:.84,leg:1.1,ear:'big',tail:.7,hw:.93}],
 ['bali','Bali lông dài',{base:'#f3e6d0',mark:'#6b4a3a',light:'#fbf4e6',pat:'point',white:0,eye:'#4d9fe0',nose:'#5b4039',fur:3,fat:.88,ear:'big',tail:1.6,hw:.95}],['orient','Đông phương lông ngắn',{base:'#8a5a3c',mark:'#6b4128',light:'#a0714f',pat:'solid',white:0,eye:'#8ac05a',nose:'#6b4436',fur:.7,fat:.8,leg:1.12,ear:'huge',tail:.6,hw:.88}],
 ['miendien','Miến Điện (Burmese)',{base:'#6a4534',mark:'#4b2f24',light:'#84593f',pat:'shade',white:0,eye:'#e3bb3c',nose:'#4b3129',fur:1,fat:1.04}],['birman','Birman tất trắng',{base:'#f2e5d2',mark:'#735647',light:'#ffffff',pat:'point',socks:1,eye:'#4b98e0',fur:3.4,tail:1.5}],
 ['tonkin','Tonkin',{base:'#d8bfa4',mark:'#7a5847',light:'#e7d5c0',pat:'point',white:0,eye:'#62bdb6',nose:'#73564a',fur:1,fat:.9}],['korat','Korat Thái',{base:'#808a99',mark:'#6a7483',light:'#98a2b0',pat:'solid',white:0,eye:'#8fc24e',nose:'#5f6876',fur:1,fat:.95}],
 ['khao','Khao Manee',{base:'#ffffff',mark:'#ece8e2',light:'#ffffff',pat:'solid',eye:'#58b4e6',eye2:'#e6b43a',fur:1,fat:.9}],['sing','Singapura',{base:'#d2b08a',mark:'#8f6a48',light:'#efe0ca',pat:'tick',white:0,eye:'#9cbc4c',fur:.9,size:.82,ear:'big'}],
 ['nhat','Nhật đuôi cộc',{base:'#ffffff',mark:'#e07b34',mark2:'#2f2a2c',pat:P_,lay:'few',light:'#ffffff',tail:.22,leg:1.08,eye:'#d8b23e'}],['lyhoa','Ly Hoa',{base:'#ab8d62',mark:'#4b3a28',light:'#d9c39c',white:0,eye:'#a5bc46',fur:1.2,fat:1.05}],
 ['hima','Himalaya',{base:'#f6ead8',mark:'#6d5344',light:'#fff8ec',pat:'point',white:0,eye:'#4d9fe0',nose:'#5b4039',fur:4.2,fat:1.16,leg:.82,tail:1.6,ear:'small',head:1.08,flat:1}],['bombay','Bombay',{base:'#232128',mark:'#17151b',light:'#322f39',pat:'solid',white:0,eye:'#e8932e',nose:'#2f2b35',fur:.7}]]],
['au','Châu Âu và Trung Đông',[
 ['anh','Anh lông ngắn xám xanh',{base:'#8792a0',mark:'#6d7887',light:'#a5afbb',pat:'solid',white:0,eye:'#e59a2e',nose:'#5f6876',fur:1.5,fat:1.2,head:1.1}],['anhgold','Anh lông ngắn golden',{base:'#e3bb7e',mark:'#9a6c39',light:'#fbeace',pat:'shade',white:0,eye:'#5fb08a',fur:1.6,fat:1.2,head:1.1}],
 ['anhsilver','Anh lông ngắn silver',{base:'#eceae7',mark:'#8f9299',light:'#ffffff',pat:'shade',white:0,eye:'#62b58f',fur:1.6,fat:1.2,head:1.1}],['anhbi','Anh lông ngắn bicolor',{base:'#8792a0',mark:'#8792a0',light:'#ffffff',pat:'tux',eye:'#e59a2e',fur:1.5,fat:1.2,head:1.1}],
 ['ald','Anh lông dài',{base:'#8d97a5',mark:'#717c8b',light:'#aab3bf',pat:'solid',white:0,eye:'#e59a2e',nose:'#5f6876',fur:4,tail:1.6,fat:1.18,head:1.1}],['taicup','Scotland tai cụp',{base:'#b9b3ad',mark:'#857d77',light:'#f7f3ee',ear:'fold',eye:'#d9a13a',fat:1.1,head:1.1}],
 ['taicupbe','Tai cụp lông dài',{base:'#f0d3ab',mark:'#d3a26b',light:'#fffaf0',ear:'fold',eye:'#d98532',fur:3.8,tail:1.5,fat:1.1,head:1.1}],['nga','Nga xanh',{base:'#8b98ab',mark:'#76849a',light:'#a3afc0',pat:'solid',white:0,eye:'#7cc46a',nose:'#66738a',fur:1.1,fat:.88,leg:1.08,ear:'big'}],
 ['nauy','Rừng Na Uy',{base:'#9b8a74',mark:'#4d4033',light:'#ffffff',eye:'#b6b84a',fur:4.2,tail:1.7,size:1.14,ear:'tuft'}],['siberi','Siberia',{base:'#a8a49d',mark:'#565049',light:'#f3eee6',white:0,eye:'#8fb55a',fur:4.4,tail:1.7,size:1.1,fat:1.1}],
 ['angora','Angora Thổ Nhĩ Kỳ',{base:'#ffffff',mark:'#eee9e2',light:'#ffffff',pat:'solid',eye:'#62b0e0',fur:3.4,tail:1.6,fat:.86,ear:'big'}],['vantho','Van Thổ Nhĩ Kỳ',{base:'#ffffff',mark:'#c9743a',mark2:'#c9743a',pat:P_,lay:'none',light:'#ffffff',eye:'#5fb0dc',eye2:'#dca83a',fur:3,tail:1.6}],
 ['chartreux','Chartreux',{base:'#768292',mark:'#5f6b7b',light:'#8f9aa8',pat:'solid',white:0,eye:'#e08a2a',nose:'#56606d',fur:2.2,fat:1.15}],['devon','Devon Rex',{base:'#c6a587',mark:'#9c7a5c',light:'#dcc3aa',pat:'solid',white:0,curl:1,eye:'#d3b63e',fur:.5,fat:.8,ear:'huge',tail:.5,hw:.95,size:.92}],
 ['cornish','Cornish Rex',{base:'#f1ece4',mark:'#cfc5b8',light:'#ffffff',pat:'solid',curl:1,eye:'#7db4dc',fur:.5,fat:.78,leg:1.14,ear:'huge',tail:.5,hw:.88}],['manx','Manx không đuôi',{base:'#c48d52',mark:'#7d4f25',light:'#f5e2c6',white:0,tail:.12,fat:1.14,eye:'#c2a43a'}],
 ['batu','Ba Tư kem',{base:'#f3d9b5',mark:'#dfb27d',light:'#fff6e8',pat:'solid',eye:'#d98532',fur:4.2,fat:1.18,leg:.82,tail:1.6,head:1.08,ear:'small',flat:1}],['batutrang','Ba Tư trắng',{base:'#ffffff',mark:'#ece6dd',light:'#ffffff',pat:'solid',eye:'#5aa5e6',fur:4.4,fat:1.18,leg:.82,tail:1.7,head:1.08,ear:'small',flat:1}],
 ['chin','Ba Tư chinchilla',{base:'#f2f1ef',mark:'#a9acb3',light:'#ffffff',pat:'shade',white:0,eye:'#58b98e',fur:4.2,fat:1.12,leg:.85,tail:1.6,ear:'small',flat:1}],['mau','Ai Cập Mau',{base:'#c9c4ba',mark:'#4b4642',light:'#efeae0',pat:'spot',white:0,eye:'#a6cc5c',fur:.8,fat:.86,leg:1.08}],
 ['aby','Abyssinian',{base:'#c67d42',mark:'#7d4520',light:'#eec290',pat:'tick',white:0,eye:'#9cbc4c',fur:.8,fat:.86,leg:1.1,ear:'big'}],['somali','Somali',{base:'#c57a3d',mark:'#76401d',light:'#f0c897',pat:'tick',white:0,eye:'#a9bc4c',fur:3.4,tail:1.8,ear:'tuft',fat:.9}]]],
['my','Châu Mỹ',[
 ['maine','Maine Coon',{base:'#8d6a4c',mark:'#4a3222',light:'#e9d8c1',white:0,eye:'#c2b23e',ear:'tuft',fur:4,tail:1.8,size:1.2,fat:1.05}],['mainexam','Maine Coon bạc',{base:'#b5b5b8',mark:'#4c4c53',light:'#f4f3f1',eye:'#b8bf4a',ear:'tuft',fur:4.2,tail:1.8,size:1.2,fat:1.05}],
 ['ragdoll','Ragdoll',{base:'#f4eadc',mark:'#8a7263',light:'#ffffff',pat:'point',eye:'#5aa5e6',fur:3.6,tail:1.5,size:1.08}],['ragxanh','Ragdoll xanh',{base:'#efefee',mark:'#828b99',light:'#ffffff',pat:'point',eye:'#4b98e0',fur:3.6,tail:1.5,size:1.08,face:'tux'}],
 ['bengal','Bengal',{base:'#dba55d',mark:'#5b3419',light:'#f8e6c5',pat:'spot',white:0,eye:'#7fb956',fur:.9,fat:.9,leg:1.06}],['bengaltuyet','Bengal tuyết',{base:'#efe6d8',mark:'#94816e',light:'#ffffff',pat:'spot',white:0,eye:'#5fb0dc',fur:.9,fat:.9,leg:1.06}],
 ['savan','Savannah',{base:'#d8ab68',mark:'#2f231b',light:'#f7e7cb',pat:'spot',white:0,eye:'#c3b04a',fur:.8,fat:.82,leg:1.2,ear:'huge',size:1.14,tail:.7,hw:.92}],['ocicat','Ocicat',{base:'#cdb08a',mark:'#6d4a2e',light:'#f0e1c8',pat:'spot',white:0,eye:'#b6b848',fur:.8}],
 ['toyger','Toyger',{base:'#e39a48',mark:'#2f1c12',light:'#fff0d8',white:0,eye:'#b9b23c',fur:1}],['my','Mỹ lông ngắn',{base:'#bdbab5',mark:'#4a4646',light:'#f0ede8',pat:'blotch',white:0,eye:'#8fbf5a',fur:1.3,fat:1.08}],
 ['exotic','Exotic mặt tịt',{base:'#e9a45c',mark:'#b86d29',light:'#fff0da',eye:'#d98532',fur:2.2,fat:1.2,leg:.8,head:1.1,ear:'small',flat:1}],['munchkin','Munchkin',{base:'#d8b48a',mark:'#96683e',leg:.5,eye:'#6fb39a',fat:1.02}],
 ['munchxam','Munchkin xám trắng',{base:'#8b929c',mark:'#8b929c',light:'#ffffff',pat:'tux',leg:.5,eye:'#dca83e',fur:2.6}],['nhanse','Sphynx',{base:'#e9b9a6',mark:'#cf9482',light:'#f5d3c4',pat:'bald',white:0,eye:'#69b5c4',nose:'#d07f7c',fur:0,ear:'huge',fat:.86,tail:.5}],
 ['curl','American Curl',{base:'#d9c2a5',mark:'#a07f5c',light:'#ffffff',ear:'curl',eye:'#6fb3c4',fur:3,tail:1.5}],['selkirk','Selkirk Rex xoăn',{base:'#efe3d2',mark:'#cbb699',light:'#ffffff',pat:'solid',curl:1,eye:'#d9a13a',fur:3.6,fat:1.16,head:1.08,tail:1.4}],
 ['laperm','LaPerm xoăn',{base:'#b77c50',mark:'#7b4a28',light:'#e6c6a2',pat:'solid',white:0,curl:1,eye:'#b6b848',fur:3,tail:1.5}],['snow','Snowshoe',{base:'#e9dccb',mark:'#5f4a3f',light:'#ffffff',pat:'point',socks:1,face:'tux',eye:'#4d9fe0',fur:1}],
 ['nebel','Nebelung',{base:'#7f8b9c',mark:'#6a7688',light:'#98a4b4',pat:'solid',white:0,eye:'#9cc45a',nose:'#5f6b7c',fur:3.6,tail:1.7,fat:.92}],['pixie','Pixie-bob',{base:'#a78662',mark:'#58412b',light:'#e2cfae',pat:'spot',white:0,eye:'#c9ab3c',fur:2.4,tail:.3,ear:'tuft',size:1.1}],
 ['lykoi','Lykoi (mèo sói)',{base:'#5d5a60',mark:'#34323a',light:'#8d8a8f',pat:'tick',white:0,eye:'#e6b93c',nose:'#4a4448',fur:1.8,fat:.82,ear:'big'}]]]];
const B=[];GROUPS.forEach(([gid,gn,l])=>l.forEach(([id,name,o])=>B.push({id,name,group:gid,g:{...D,...o}})));
const COATS=[['#e8953a','#b9601c'],['#9a958c','#4e4a47'],['#f3d9b5','#cf9a62'],['#8792a0','#59636f'],['#34323d','#25232c'],['#fbf8f3','#d9cfc2'],['#a8714a','#63391f'],['#c9b8a6','#7d6757'],['#f0b878','#c9762f'],['#b48a9a','#7a5566']];
const EYES=['#9db83a','#f0c63c','#5fb0dc','#e59a2e','#62b58f','#c98ad0','#4d9fe0'];
function genome(id,seed){
 const r=rng(seed),pick=a=>a[r()*a.length|0],b=B.find(x=>x.id===id);let g;
 if(b)g={...b.g};
 else{const[c,m]=pick(COATS),w=r()<.6?1:0;
  g={...D,base:c,mark:m,mark2:pick(['#3b3433','#e58a35','#8f8780']),light:w?'#ffffff':mix(c,'#ffffff',.45),white:w,pat:pick(['tabby','tabby','patch','tux','solid','point','spot','tortie','tick','shade','blotch']),eye:pick(EYES),fur:pick([.9,2,2,3,4]),
   ear:pick(['up','up','up','big','fold','tuft','small','curl']),tail:pick([.22,.7,1,1,1.3,1.7]),fat:.85+r()*.35,leg:pick([.55,.85,1,1,1.1]),size:.9+r()*.25,head:.97+r()*.14,lay:pick(['calico','cow','saddle','few','dots']),face:pick(['split','split','mask','ria']),flat:r()<.12?1:0,curl:r()<.12?1:0,stripe:r()<.4?1:0};
  if(r()<.15)g.eye2=pick(EYES);if(g.pat==='patch'){g.base='#fffaf2';g.light='#ffffff';g.white=1;g.mark=c==='#fbf8f3'?'#e58a35':c}if(g.pat==='point'){g.base=mix(c,'#fff6e6',.75);g.white=0}}
 g.seed=b?b.id.length*31+b.id.charCodeAt(0):seed;g.id=id;return g}
const LAY={calico:[[.16,-.5,.62,0],[.5,-.7,.5,1],[.86,-.35,.48,0],[.36,.35,.3,1]],saddle:[[.12,-.45,.75,0],[.4,-.75,.8,0],[.66,-.8,.55,0]],cow:[[.12,-.3,.52,0],[.42,-.75,.4,0],[.62,-.05,.27,0],[.84,-.6,.42,0]],few:[[.1,-.5,.5,0],[.62,-.75,.36,1]],dots:[[.14,-.5,.26,0],[.33,-.8,.24,0],[.52,-.55,.22,0],[.7,-.85,.24,0],[.3,-.05,.16,0]],none:[]};

/* ---------- poses: cat faces +x, feet at y=0, y grows downwards ---------- */
const P0={hx:-27,hy:-34,hr:16,mx:-3,my:-33,mr:15,cx:20,cy:-36,cr:15,kx:37,ky:-60,tilt:0,
 ax:21,ay:0,bx:26,by:0,fx:-29,fy:0,gx:-24,gy:0,ta:PI+.95,tc:.8,tl:1,eye:1,open:0,turn:.38,th:1,lap:0,wrap:0,puff:1,back:0};
const SIT={hx:-13,hy:-19,hr:19,mx:-5,my:-30,mr:16,cx:5,cy:-41,cr:14.5,kx:12,ky:-70,ax:10,bx:18,fx:-3,gx:7,ta:PI-.5,tc:1.15,turn:.22,lap:1},
 BACK={hx:-21,hy:-16,hr:17,mx:-3,my:-16,mr:17,cx:13,cy:-16,cr:15,kx:33,ky:-18,tilt:2.5,ax:8,ay:-42,bx:25,by:-41,fx:-31,fy:-40,gx:-15,gy:-43,ta:PI-.2,tc:.7,turn:.1,back:1};
const POSE={
 stand:{},gallop:{hx:-30,hy:-33,cx:24,cy:-35,kx:44,ky:-54,ta:PI+.25,tc:.3,eye:1.08},
 stalk:{hx:-28,hy:-25,hr:15.5,mx:-3,my:-22,mr:13.5,cx:20,cy:-20,cr:13.5,kx:40,ky:-31,ta:PI+.12,tc:.3,eye:1.1},
 sit:SIT,push:{...SIT,kx:15,ky:-68,ax:24,ay:-6},swipe:{...SIT,hx:-17,hy:-22,hr:17.5,cx:8,cy:-34,kx:20,ky:-56,ax:27,ay:-16,eye:1.12,lap:.8},
 groom:{...SIT,ax:21,ay:-58,tilt:.16,ky:-67,eye:0,turn:.3},wave:{...SIT,ax:27,ay:-66,tilt:-.08},yawn:{...SIT,eye:0,open:1.15,tilt:-.24,ky:-71,kx:10},meow:{...SIT,tilt:-.06},
 ear:{...SIT,lap:0,hx:-14,cx:2,kx:12,ky:-63,tilt:-.3,fx:20,fy:-54,eye:.25,ta:PI-.45},nuzzle:{...SIT,kx:20,ky:-64,tilt:.2,eye:0,cx:8},
 loaf:{hx:-21,hy:-17,hr:18,mx:-2,my:-17,mr:17,cx:14,cy:-18,cr:15.5,kx:30,ky:-35,ax:22,ay:-1,bx:30,by:0,fx:-18,gx:-9,ta:PI-.4,tc:.8,eye:.62,turn:.25,lap:1},
 knead:{hx:-21,hy:-19,hr:18,mx:-3,my:-22,mr:16,cx:13,cy:-28,cr:14.5,kx:25,ky:-49,ax:27,bx:21,fx:-18,gx:-9,ta:PI-.45,tc:1.1,eye:0,lap:1},
 sleep:{hx:-15,hy:-17,hr:19,mx:-1,my:-17,mr:18,cx:10,cy:-15,cr:15,kx:24,ky:-20,ax:14,bx:20,fx:-10,gx:-3,ta:PI-.5,tc:-2.5,eye:0,tilt:.22,turn:.2,th:0,lap:1,wrap:1},
 flop:{hx:-28,hy:-15,hr:16.5,mx:-3,my:-14,mr:15,cx:20,cy:-14,cr:14,kx:43,ky:-17,tilt:.42,ax:44,ay:-1,bx:36,by:-1,fx:-6,fy:-1,gx:-14,gy:-1,ta:PI-.25,tc:.35,eye:.5},
 belly:BACK,bsleep:{...BACK,eye:0,tilt:2.7,ay:-36,by:-34,fx:-36,fy:-30,gx:-8,gy:-34,open:.25},hug:{...BACK,ax:6,ay:-38,bx:26,by:-40,fx:-4,fy:-38,gx:4,gy:-36,tilt:2.1,cx:10,hx:-18,kx:30,ky:-22,eye:1.1},
 stretch:{hx:-29,hy:-38,hr:16,mx:-4,my:-25,mr:14,cx:20,cy:-15,cr:13.5,kx:33,ky:-27,ax:47,bx:54,fx:-32,gx:-25,ta:PI+1.25,tc:1.3,eye:0,open:1,tilt:-.14},
 scratch:{hx:-9,hy:-25,hr:17.5,mx:-4,my:-42,mr:15.5,cx:2,cy:-58,cr:14,kx:6,ky:-87,ax:27,ay:-76,bx:29,by:-64,fx:-12,gx:2,ta:PI-.45,tc:1.3,turn:.2},
 reach:{hx:-9,hy:-26,hr:17,mx:-5,my:-43,mr:15,cx:-1,cy:-60,cr:13.5,kx:3,ky:-88,ax:22,ay:-100,bx:14,by:-112,fx:-13,gx:2,ta:PI-.4,tc:1.2,turn:.25,tilt:-.28,eye:1.15},
 arch:{hx:-19,hy:-38,hr:15,mx:0,my:-52,mr:15,cx:18,cy:-40,cr:14,kx:35,ky:-50,ax:15,bx:21,fx:-20,gx:-13,ta:PI+1.35,tc:.25,eye:1.15,open:.85,puff:2.1,tl:1.1},
 peek:{hx:-29,hy:-28,hr:16,mx:-5,my:-21,mr:14,cx:17,cy:-15,cr:13.5,kx:41,ky:-6,tilt:.3,ax:23,bx:17,ta:PI+.5,tc:.8,eye:1.12},
 eat:{hx:-28,hy:-31,hr:16,my:-27,mr:14.5,cx:17,cy:-22,cr:14,kx:37,ky:-19,tilt:.2,ax:15,bx:21,eye:.35,ta:PI+.7,tc:1},
 eatb:{hx:-30,hy:-21,hr:16,my:-24,mr:14.5,cx:16,cy:-21,cr:14,kx:37,ky:-20,tilt:.34,ax:12,bx:19,eye:.3,ta:PI+.7,tc:1},
 crouch:{hx:-26,hy:-27,hr:16,mx:-4,my:-20,mr:14,cx:18,cy:-16,cr:13.5,kx:35,ky:-30,ax:22,bx:31,fx:-31,gx:-19,ta:PI+.15,tc:.35,eye:1.12},
 pin:{hx:-27,hy:-32,hr:16,mx:-4,my:-25,mr:14,cx:18,cy:-19,cr:13.5,kx:34,ky:-33,ax:36,bx:43,tilt:.16,ta:PI+.9,tc:.7,eye:1.12},
 jump:{hx:-27,hy:-30,hr:15,mx:-2,my:-36,mr:14,cx:22,cy:-44,cr:14,kx:40,ky:-63,ax:44,ay:-32,bx:50,by:-40,fx:-50,fy:-12,gx:-45,gy:-5,ta:PI+.3,tc:.4,eye:1.12},
 fall:{hx:-25,hy:-44,hr:15.5,mx:-2,my:-42,mr:14.5,cx:21,cy:-38,cr:14,kx:39,ky:-52,ax:31,ay:-6,bx:37,by:-9,fx:-30,fy:-14,gx:-24,gy:-11,ta:PI+1.1,tc:.3,eye:1.12},
 held:{hx:-2,hy:-40,hr:16,mx:0,my:-54,mr:14.5,cx:2,cy:-67,cr:13.5,kx:4,ky:-95,ax:13,ay:-44,bx:20,by:-49,fx:-9,fy:-12,gx:7,gy:-9,ta:PI-.9,tc:.35,eye:1.1,turn:.05}
};
for(const k in POSE)POSE[k]={...P0,...POSE[k]};

/* ---------- geometry ---------- */
function hull(cs){const p=[];for(const[x,y,r]of cs)for(let i=0;i<22;i++){const a=i/22*2*PI;p.push([x+cos(a)*r,y+sin(a)*r])}
 p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const X=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=q=>{const h=[];for(const c of q){while(h.length>1&&X(h[h.length-2],h[h.length-1],c)<=0)h.pop();h.push(c)}h.pop();return h};
 return half(p).concat(half(p.reverse()))}
function resample(p,n){const q=[],L=[0];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];L.push(L[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
 const T=L[p.length];let j=0;for(let i=0;i<n;i++){const d=T*i/n;while(L[j+1]<d)j++;const k=(d-L[j])/((L[j+1]-L[j])||1),a=p[j],b=p[(j+1)%p.length];q.push([lerp(a[0],b[0],k),lerp(a[1],b[1],k)])}return q}
/* furry closed outline, clockwise on screen */
function furPath(c,pts,n,f,sd){const q=resample(pts,n);c.beginPath();
 for(let i=0;i<n;i++){const p=q[i],a=q[(i+n-1)%n],b=q[(i+1)%n];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
  const z=NOISE[(i*7+sd)&511],o=i&1?f*(.45+.75*z):-f*.18,s=i&1?f*.5*(z-.2):0,x=p[0]+ty*o+tx*s,y=min(p[1]-tx*o+ty*s,1.5+p[1]*0+max(0,p[1]));
  i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}
function limb(x0,y0,x1,y1,bx,by,r0,r1){const L=[],R=[];for(let i=0;i<=9;i++){const t=i/9,u=1-t,x=u*u*x0+2*u*t*bx+t*t*x1,y=u*u*y0+2*u*t*by+t*t*y1;
  let dx=2*u*(bx-x0)+2*t*(x1-bx),dy=2*u*(by-y0)+2*t*(y1-by);const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const r=lerp(r0,r1,t);if(!i)for(const k of[-.8,-.4,0,.4,.8]){const a=Math.atan2(-dy,-dx)+k*1.6;L.push([x+cos(a)*r,y+sin(a)*r])}L.push([x+dy*r,y-dx*r]);R.push([x-dy*r,y+dx*r])}return L.concat(R.reverse())}
const w0=r=>r*.52;
const ell=(c,x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,max(.01,a),max(.01,b),r,0,2*PI)};

/* ---------- drawing ---------- */
function draw(c,g,P,t,o={}){
 const f=g.fur*P.puff,bald=g.pat==='bald',pt=g.pat==='point',edge=mix(g.base,'#1d1420',.42),far=mix(g.base,'#2a1a2c',.2),farM=mix(g.mark,'#2a1a2c',.2),
  sock=g.socks||g.white&&g.pat!=='solid'?g.light:pt?g.mark:g.pat==='solid'&&g.white?g.light:g.base,F=g.fat,L=g.leg;
 const drop=(1-L)*22*P.th,Y=y=>y+drop*clamp(-y/34,0,1);               /* short legs lower the body */
 const hx=P.hx,hy=min(Y(P.hy),o.air?99:-P.hr*F),mx=P.mx,my=min(Y(P.my),o.air?99:-P.mr*F),cx=P.cx,cy=Y(P.cy),hr=P.hr*F,mr=P.mr*F,cr=P.cr*(.5+F/2),kx=P.kx,ky=Y(P.ky);
 c.lineJoin='round';c.lineCap='round';
 const paint=(pts,n,fur,sd,col,inner,ln)=>{c.save();furPath(c,pts,n,fur,sd);c.fillStyle=col;c.fill();c.strokeStyle=ln||edge;c.globalAlpha=.38;c.lineWidth=.9;c.stroke();c.globalAlpha=1;c.clip();inner&&inner();c.restore()};
 /* tail */
 const tail=()=>{const n=15,Lt=(g.tail<.2?4:g.tail<.3?13:56)*P.tl,seg=Lt/n,w=(g.tail<.3?6:4.3+g.tail*2.4);let a=P.ta,x=hx-hr*(.72+.08*P.wrap),y=lerp(min(hy+hr*.1,-w),-w,clamp(P.wrap,0,1))
  const C=[[x,y]];for(let i=1;i<=n;i++){a=P.ta+P.tc*(i/n)+(o.swish||0)*sin((o.tph==null?t*2.2:o.tph)-i*.33)*(i/n);x+=cos(a)*seg;y=min(y+sin(a)*seg,o.air?99:-w*.8);C.push([x,y])}
  const l=[],r=[],W=i=>w*(g.tail>1.2?.72+.75*sin(min(1,i/n*1.05)*PI*.8):1-.22*i/n);for(let i=0;i<=n;i++){const p=C[max(0,i-1)],q=C[min(n,i+1)];let dx=q[0]-p[0],dy=q[1]-p[1];const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;const z=W(i);l.push([C[i][0]+dy*z,C[i][1]-dx*z]);r.push([C[i][0]-dy*z,C[i][1]+dx*z]);
   if(i===n)for(let k=1;k<6;k++){const b=Math.atan2(dy,dx)-PI/2+k*PI/6;l.push([C[i][0]+cos(b)*z,C[i][1]+sin(b)*z])}}
  paint(l.concat(r.reverse()),g.tail<.3?26:58,f*.95,31,pt?g.mark:/tortie|solid|tux|tick|shade/.test(g.pat)?g.base:g.pat==='patch'?g.mark:g.base,()=>{
   if(/tabby|spot|blotch/.test(g.pat)||g.stripe){c.strokeStyle=g.stripe?mix(g.mark,'#2a1408',.35):g.mark;c.lineWidth=seg*1.15;c.globalAlpha=.85;for(let i=3;i<=n;i+=3){const p=C[i-1],q=C[min(n,i+1)],d=Math.atan2(q[1]-p[1],q[0]-p[0])+PI/2;c.beginPath();c.moveTo(C[i][0]+cos(d)*20,C[i][1]+sin(d)*20);c.lineTo(C[i][0]-cos(d)*20,C[i][1]-sin(d)*20);c.stroke()}c.globalAlpha=1}
   if(/tick|shade/.test(g.pat)){c.fillStyle=g.mark;c.globalAlpha=.75;ell(c,C[n][0],C[n][1],w*1.7,w*1.7);c.fill();c.globalAlpha=1}
   if(g.pat==='tux'||(g.white&&g.pat==='solid')){c.fillStyle=g.light;ell(c,C[n][0],C[n][1],w*1.5,w*1.5);c.fill()}
   if(g.pat==='tortie'){c.fillStyle=g.mark;for(let i=2;i<n;i+=4){ell(c,C[i][0],C[i][1]-2,4,3);c.fill()}}
   c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=w*.5;c.beginPath();C.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]-w*.4));c.stroke()})};
 /* legs */
 const leg=(x0,y0,x1,y1,back,farSide,r0)=>{const dx=x1-x0,bx=(x0+x1)/2+(back?-5:3)*clamp((y1-y0)/30,0,1),by=(y0+y1)/2+(back?1:0),r1=(bald?3.6:4.8)*(.7+F*.3),yy=y1-r1*.8;
  const pg=pt?c.createLinearGradient(x0,y0,x1,y1):0,ln=c.createLinearGradient(x0,y0,x1,y1);ln.addColorStop(.1,edge+'00');ln.addColorStop(.55,edge);if(pt){pg.addColorStop(.1,farSide?far:g.base);pg.addColorStop(.85,farSide?farM:g.mark)}const col=pt?pg:farSide?far:g.base;
  paint(limb(x0,y0,x1,yy,bx,by,r0,r1),34,f*.5,back?90:140,col,()=>{
   if(/tabby|spot|blotch/.test(g.pat)){c.strokeStyle=farSide?farM:g.mark;c.globalAlpha=.75;c.lineWidth=2.2;for(const k of[.45,.63]){const lx=lerp(x0,x1,k),ly=lerp(y0,yy,k);c.beginPath();c.moveTo(lx-9,ly-1);c.quadraticCurveTo(lx,ly+3,lx+9,ly-1);c.stroke()}c.globalAlpha=1}
   if(sock!==g.base){c.fillStyle=farSide?mix(sock,'#2a1a2c',.16):sock;ell(c,x1,yy+1,r1*1.9,r1*1.75);c.fill()}},farSide?0:ln);
  const pc=farSide?mix(sock,'#2a1a2c',.16):sock,up=y1<-20;c.fillStyle=pc;ell(c,x1+(up?1:2),y1-r1*.72,r1*1.42,r1*.86,up?-.5:0);c.fill();c.strokeStyle=edge;c.globalAlpha=.4;c.lineWidth=.9;c.stroke();
  c.beginPath();for(const k of[.2,1]){c.moveTo(x1+2+k*r1*.6,y1-r1*.2);c.lineTo(x1+2+k*r1*.66,y1-r1*.75)}c.stroke();c.globalAlpha=1};
 const thigh=8.6*F,arm=7*(.5+F/2);
 const lap=clamp(P.lap,0,1);
 if(P.wrap<=.5)tail();
 leg(hx+5,hy+3,P.gx,P.gy,1,1,thigh*.85);leg(cx+5,cy+3,P.bx,P.by,0,1,arm*.9);
 /* body */
 const ang=Math.atan2(cy-hy,cx-hx),len=Math.hypot(cx-hx,cy-hy);
 paint(hull([[hx,hy,hr],[mx,my,mr],[cx,cy,cr]]),bald?60:92,f,5,g.base,()=>{
  c.save();c.translate(hx,hy);c.rotate(ang);if(P.back>.5)c.scale(1,-1);const R=hr,A=-hr*.9,Z=len+cr*.9,sp=Z-A;
  if(g.pat==='tabby'){c.fillStyle=g.mark;c.globalAlpha=.82;for(let i=0;i<7;i++){const x=A+sp*(.08+i*.135),d=R*(.35+.4*NOISE[i+(g.seed&63)]);c.beginPath();c.moveTo(x-3.6,-R*1.4);c.quadraticCurveTo(x-1,-R*.2,x-5,d);c.quadraticCurveTo(x+4,-R*.1,x+4,-R*1.4);c.fill()}c.globalAlpha=1}
  if(g.pat==='spot'){for(let i=0;i<26;i++){const x=A+sp*NOISE[i*3+9],y=-R+2*R*NOISE[i*3+10]*.85,s=2.2+1.8*NOISE[i+40];c.fillStyle=g.mark;ell(c,x,y,s*1.25,s);c.fill();c.fillStyle=mix(g.base,g.mark,.35);ell(c,x,y,s*.5,s*.4);c.fill()}}
  if(g.pat==='patch'){for(const[u,v,r,m]of LAY[g.lay]){const x=A+sp*u,y=R*v,q=m?g.mark2||g.mark:g.mark;c.fillStyle=q;ell(c,x,y,R*r*1.2,R*r*.92,u*2);c.fill();ell(c,x+R*r*.6,y+R*r*.35,R*r*.6,R*r*.5);c.fill();
   if(g.stripe){c.strokeStyle=mix(q,'#2a1408',.38);c.lineWidth=2.2;c.globalAlpha=.6;c.beginPath();for(const k of[-.5,0,.5]){c.moveTo(x+k*R*r-1,y-R*r*.8);c.quadraticCurveTo(x+k*R*r+3,y,x+k*R*r-1,y+R*r*.45)}c.stroke();c.globalAlpha=1}}}
  if(/tick|shade/.test(g.pat)){const q=c.createLinearGradient(0,-R*1.1,0,R*.5);q.addColorStop(0,g.mark+'c0');q.addColorStop(1,g.mark+'00');c.fillStyle=q;c.fillRect(A-9,-R*2,sp+20,R*4)}
  if(g.pat==='blotch'){c.strokeStyle=g.mark;c.lineWidth=4.2;c.globalAlpha=.82;c.beginPath();c.moveTo(A+sp*.05,-R*.85);c.lineTo(A+sp*.95,-R*.95);c.moveTo(A+sp*.5,-R*.1);c.arc(A+sp*.42,-R*.1,R*.16,0,PI*1.7);c.moveTo(A+sp*.42+R*.6,-R*.1);c.arc(A+sp*.42,-R*.1,R*.6,0,PI*1.8);c.moveTo(A+sp*.74,-R*.8);c.quadraticCurveTo(A+sp*.84,-R*.1,A+sp*.74,R*.5);c.moveTo(A+sp*.9,-R*.7);c.quadraticCurveTo(A+sp*.97,0,A+sp*.88,R*.4);c.stroke();c.globalAlpha=1}
  if(g.pat==='tortie'){for(let i=0;i<24;i++){c.fillStyle=i%4?g.mark:g.mark2;c.globalAlpha=.85;ell(c,A+sp*NOISE[i*5+3],-R+2*R*NOISE[i*5+4],3+5*NOISE[i+70],2+2.5*NOISE[i+90],NOISE[i]*3);c.fill()}c.globalAlpha=1}
  if(pt){const q=c.createLinearGradient(A,0,A+sp*.5,0);q.addColorStop(0,g.mark+'99');q.addColorStop(1,g.mark+'00');c.fillStyle=q;c.fillRect(A-9,-R*2,sp+20,R*4)}
  if(bald){c.strokeStyle=g.mark;c.globalAlpha=.55;c.lineWidth=1.1;for(let i=0;i<5;i++){const x=len*.55+i*6;c.beginPath();c.moveTo(x,-R*.8);c.quadraticCurveTo(x+5,-R*.2,x+1,R*.4);c.stroke()}c.globalAlpha=1}
  else{c.lineWidth=1.1;for(const[cl,al,k0]of[['#ffffff',.11,0],[edge,.2,150]]){c.strokeStyle=cl;c.globalAlpha=al;c.beginPath();for(let i=0;i<24;i++){const x=A+sp*NOISE[k0+i*3],y=-R+1.8*R*NOISE[k0+i*3+1],l=2.4+f*1.5;if(g.curl){c.moveTo(x+2.6,y);c.arc(x,y,2.6,0,PI*1.4)}else{c.moveTo(x,y);c.quadraticCurveTo(x-l*.5,y+l*.2,x-l,y+l*.75)}}c.stroke()}c.globalAlpha=1}
  c.restore();
  if(g.white||g.light!==g.base){c.fillStyle=g.light;c.globalAlpha=g.white?1:.55;if(P.back>.5){ell(c,(hx+cx)/2+4,my-mr*.62,len*.5+9,mr*.62,ang);c.fill()}else{ell(c,(hx+cx)/2+6,max(my+mr*1.05,cy+cr),len*.5+4,mr*.5,ang);c.fill();ell(c,cx+cr*.55,cy+cr*.15,cr*.72,cr*1.15,-.2);c.fill()};c.globalAlpha=1}
  const q=c.createLinearGradient(0,min(cy,hy)-cr,0,max(hy+hr,cy+cr));q.addColorStop(0,'rgba(255,255,255,.2)');q.addColorStop(.45,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(40,15,45,.24)');c.fillStyle=q;c.fillRect(-90,-140,200,160)});
 if(lap<.97&&(lap<.6||P.fy<-6))leg(hx,hy+3,P.fx,P.fy,1,0,thigh);
 if(lap>.04){ /* big folded thigh grows in smoothly */
  c.save();furPath(c,hull([[hx+6,min(hy+5,-10),hr*.62*lap],[hx+10,-8,8*lap]]),30,f*.6*lap,61);c.fillStyle=pt?mix(g.base,g.mark,.3):g.pat==='patch'?(LAY[g.lay].length?g.mark:g.base):g.base;c.fill();c.strokeStyle=edge;c.globalAlpha=.4*lap;c.lineWidth=1;c.stroke();c.globalAlpha=1;c.clip();if(/tabby|spot|blotch/.test(g.pat)||g.stripe&&LAY[g.lay].length){c.strokeStyle=g.stripe?mix(g.mark,'#2a1408',.35):g.mark;c.lineWidth=2.6;c.globalAlpha=.75*lap;for(let i=0;i<3;i++){c.beginPath();c.arc(hx+14,-2,10+i*6,PI*1.05,PI*1.55);c.stroke()}}c.restore();
  if(P.th>.5&&P.fy>-6){c.fillStyle=sock;ell(c,P.fx+7,-3.6,8.5*lap,3.9*lap);c.fill();c.strokeStyle=edge;c.globalAlpha=.4*lap;c.lineWidth=.9;c.stroke();c.globalAlpha=1}}
 const near=()=>{if(P.th>.5)leg(cx-1,cy+3,P.ax,P.ay,0,0,arm)};
 const pf=P.ay<-26;if(!pf)near();
 if(P.wrap>.5)tail();
 head(c,g,kx,ky,P,t,o,edge);
 if(pf)near();
}
function head(c,g,x,y,P,t,o,edge){
 const r=19.5*g.head,f=g.fur*P.puff,FL=o.fl==null?1:o.fl,SG=FL<0?-1:1,bald=g.pat==='bald',pt=g.pat==='point',T=(P.turn+(o.look||0)*.28)*clamp(FL*1.2,-1,1),fx=T*r*.5;c.save();c.translate(x,y);c.scale(1/(o.fb||1),1);c.rotate((P.tilt+(o.nod||0))*(abs(P.tilt)>1?SG:FL));
 /* ears */
 const H={up:[.96,.52],big:[1.28,.64],huge:[1.44,.62],small:[.68,.46],fold:[.5,.6],tuft:[1.14,.54],curl:[.92,.52]}[g.ear],ec=/tick|shade/.test(g.pat)?mix(g.base,g.mark,.55):g.base;
 for(const s of[-1,1]){const tw=s*(o.ear||0)*.22,ex=s*r*.66+fx*.25,col=pt?g.mark:g.pat==='patch'?(g.face==='ria'?(s<0?g.mark:g.base):s<0?g.mark:g.mark2||g.mark):g.pat==='tortie'&&s>0?g.mark:ec,cu=g.ear==='curl'?-s*w0(r)*.75:0;c.save();c.translate(ex,-r*.5);c.rotate(s*.2+tw);
  c.beginPath();if(g.ear==='fold'){c.moveTo(-r*.42,r*.12);c.quadraticCurveTo(-r*.2,-r*.55,r*.12*s,-r*.5);c.quadraticCurveTo(r*.5,-r*.35,r*.42,r*.12);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=edge;c.globalAlpha=.5;c.lineWidth=1;c.stroke();c.globalAlpha=1;c.beginPath();c.moveTo(-r*.3,-r*.3);c.quadraticCurveTo(s*r*.5,-r*.1,s*r*.28,r*.16);c.quadraticCurveTo(0,0,-r*.3,-r*.3);c.fillStyle=mix(g.base,'#2a1a2c',.16);c.fill()}
  else{const h=r*H[0],w=r*H[1];c.moveTo(-w,r*.22);c.quadraticCurveTo(-w*.75,-h*.6,s*w*.16+cu,-h);c.quadraticCurveTo(w*.75,-h*.6,w,r*.22);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=edge;c.globalAlpha=.4;c.lineWidth=1;c.stroke();c.globalAlpha=1;
   c.beginPath();c.moveTo(-w*.56,r*.1);c.quadraticCurveTo(-w*.42,-h*.45,s*w*.12+cu*.7,-h*.74);c.quadraticCurveTo(w*.42,-h*.45,w*.56,r*.1);c.fillStyle=mix(g.nose,col,bald?.2:.35);c.fill();
   if(!bald){c.strokeStyle=mix(g.light,col,.2);c.lineWidth=1.3;c.beginPath();for(let i=0;i<3;i++){c.moveTo(-s*w*.5+s*i*2,r*.1);c.lineTo(-s*w*.1+s*i*2.2,-h*.28-i)}c.stroke()}
   if(g.ear==='tuft'){c.strokeStyle=g.mark;c.lineWidth=1.4;c.beginPath();for(const k of[-2,0,2]){c.moveTo(s*w*.16,-h+2);c.lineTo(s*w*.16+k,-h-5)}c.stroke()}}
  c.restore()}
 /* skull + cheeks */
 const pts=[];for(let i=0;i<40;i++){const a=i/40*2*PI-PI/2,q=1+.1*Math.pow(max(0,sin(a+.25)*.5+abs(cos(a))*.62),3);pts.push([cos(a)*r*1.13*q*g.hw,sin(a)*r*.93+(sin(a)>0?.6:0)])}
 c.save();furPath(c,pts,bald?40:56,f*.95,211);c.fillStyle=g.base;c.fill();c.strokeStyle=edge;c.globalAlpha=.4;c.lineWidth=.9;c.stroke();c.globalAlpha=1;c.clip();
 if(g.pat==='patch'){c.fillStyle=g.mark;if(g.face==='ria'){ell(c,-r*.8,-r*.7,r*.55,r*.55);c.fill();ell(c,fx-r*.3,r*.52,r*.26,r*.13,-.2);c.fill();ell(c,fx+r*.3,r*.52,r*.26,r*.13,.2);c.fill()}else if(g.face==='mask'){c.fillRect(-r*2,-r*2,r*4,r*2.22)}else{ell(c,-r*.75,-r*.6,r*.75,r*.72);c.fill();c.fillStyle=g.mark2||g.mark;ell(c,r*.85,-r*.65,r*.62,r*.7);c.fill()}
  if(g.stripe){c.strokeStyle=mix(g.mark,'#2a1408',.38);c.lineWidth=2.2;c.globalAlpha=.6;c.beginPath();for(const k of[-.75,-.5,.5,.75]){c.moveTo(k*r,-r);c.lineTo(k*r*.85,-r*.55)}c.stroke();c.globalAlpha=1}}
 if(/tick|shade/.test(g.pat)){const q=c.createLinearGradient(0,-r,0,r*.1);q.addColorStop(0,g.mark+'b0');q.addColorStop(1,g.mark+'00');c.fillStyle=q;c.fillRect(-r*2,-r*2,r*4,r*3)}
 if(g.pat==='tortie'){c.fillStyle=g.mark;ell(c,r*.6,-r*.3,r*.7,r*.9,.4);c.fill();c.fillStyle=g.mark2;ell(c,-r*.7,r*.4,r*.35,r*.25);c.fill()}
 if(pt){const q=c.createRadialGradient(fx,r*.15,r*.1,fx,r*.15,r*.95);q.addColorStop(0,g.mark);q.addColorStop(.5,g.mark+'d0');q.addColorStop(1,g.mark+'00');c.fillStyle=q;c.fillRect(-r*2,-r*2,r*4,r*4)}
 if(/tabby|spot|blotch|tick/.test(g.pat)){c.strokeStyle=g.mark;c.lineWidth=2.7;c.globalAlpha=.85;c.beginPath();for(const k of[-1,0,1]){c.moveTo(fx*.6+k*r*.27,-r*1.05);c.quadraticCurveTo(fx*.8+k*r*.2,-r*.7,fx*.8+k*r*.17,-r*(k?.5:.42))}for(const s of[-1,1])for(const k of[0,1]){c.moveTo(s*r*1.35,r*(.05+k*.3));c.quadraticCurveTo(s*r*1.05,r*(.1+k*.28),s*r*.86+fx*.2,r*(.02+k*.26))}c.stroke();c.globalAlpha=1}
 if(g.face==='ria');else if((g.white||g.light!==g.base)&&(!pt||g.face==='tux')){c.fillStyle=g.light;c.globalAlpha=g.white?1:.75;ell(c,fx-r*.2,r*.5,r*.4,r*.34);c.fill();ell(c,fx+r*.2,r*.5,r*.4,r*.34);c.fill();ell(c,fx,r*.82,r*.42,r*.3);c.fill();
  if(g.white&&(/tux|patch/.test(g.pat)||g.face==='tux')&&g.face!=='mask'){c.beginPath();c.moveTo(fx-r*.3,r*.5);c.quadraticCurveTo(fx-r*.06,-r*.2,fx*.7,-r*.95);c.quadraticCurveTo(fx+r*.06,-r*.2,fx+r*.3,r*.5);c.fill()}c.globalAlpha=1}
 const sh=c.createLinearGradient(0,-r,0,r);sh.addColorStop(0,'rgba(255,255,255,.2)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(40,15,45,.15)');c.fillStyle=sh;c.fillRect(-r*2,-r*2,r*4,r*4);
 c.fillStyle='rgba(240,110,110,.22)';for(const s of[-1,1]){ell(c,fx*.9+s*r*.74,r*.36,r*.2,r*.12);c.fill()}
 c.restore();
 /* eyes */
 const dark=/^#[0-5]/.test(g.base)||pt,line=dark?'#120d16':'#3a2430',op=clamp((o.blink?0:1)*P.eye,0,1.15);
 const eyY=r*(g.flat?.1:.02),lid=mix(pt?g.mark:g.pat==='patch'&&g.face!=='ria'?g.mark:g.base,'#1d1420',.14);
 for(const s of[-1,1]){const ex=fx+s*r*.45*g.hw*(1-.12*T*s),ey=eyY,w=r*.275,h=w*1.08*max(1,op),q=clamp(op,0,1);
  if(q<.14){c.strokeStyle=dark?(pt?'#efe0cf':'#d9cfda'):line;c.lineWidth=1.8;c.beginPath();o.happy?c.arc(ex,ey+w*.5,w*.85,PI*1.12,PI*1.88):c.arc(ex,ey-w*.45,w*.85,PI*.14,PI*.86);c.stroke();continue}
  c.save();c.beginPath();c.rect(ex-w*2,ey-h*1.2+2.4*h*(1-q)*.82,w*4,h*3);c.clip();
  c.fillStyle=line;ell(c,ex,ey,w*1.16,h*1.14);c.fill();ell(c,ex,ey,w,h);c.fillStyle=s>0&&g.eye2?g.eye2:g.eye;c.fill();c.clip();c.fillStyle='rgba(255,255,255,.25)';ell(c,ex,ey+w*.6,w*.8,w*.5);c.fill();
  const px=ex+(o.gx||0)*w*.32,py=ey+(o.gy||0)*w*.3,pw=w*(.46+.3*(o.pupil||0));c.fillStyle='#17101a';ell(c,px,py,pw,w*.8);c.fill();c.fillStyle='#fff';ell(c,px+w*.28,py-w*.36,w*.25,w*.25);c.fill();ell(c,px-w*.26,py+w*.34,w*.12,w*.12);c.fill();c.restore();
  if(q<.96){const yy=ey-h*1.2+2.4*h*(1-q)*.82;c.strokeStyle=line;c.lineWidth=1.9;const dx=w*1.16*Math.sqrt(max(0,1-((yy-ey)/(h*1.14))**2));c.beginPath();c.moveTo(ex-dx,yy);c.lineTo(ex+dx,yy);c.stroke()}}
 /* nose, mouth, whiskers */
 const ny=r*(g.flat?.24:.36),ml=dark&&!(g.white)?'#0f0b12':'#5b3540';c.fillStyle=g.nose;c.beginPath();c.moveTo(fx-r*.11,ny-r*.04);c.quadraticCurveTo(fx,ny-r*.1,fx+r*.11,ny-r*.04);c.quadraticCurveTo(fx+r*.04,ny+r*.1,fx,ny+r*.1);c.quadraticCurveTo(fx-r*.04,ny+r*.1,fx-r*.11,ny-r*.04);c.fill();
 c.strokeStyle=ml;c.lineWidth=1.25;if(P.open>.15){c.fillStyle='#7c2f3d';ell(c,fx,ny+r*(.2+.12*P.open),r*.17,r*.2*P.open);c.fill();c.fillStyle='#f08a92';ell(c,fx,ny+r*(.24+.2*P.open),r*.11,r*.09*P.open);c.fill()}
 c.beginPath();c.moveTo(fx-r*.24,ny+r*.17);c.quadraticCurveTo(fx-r*.12,ny+r*.31,fx,ny+r*.15);c.quadraticCurveTo(fx+r*.12,ny+r*.31,fx+r*.24,ny+r*.17);c.stroke();
 if(!bald){c.strokeStyle=dark?'rgba(255,255,255,.65)':'rgba(255,255,255,.85)';c.lineWidth=.75;c.beginPath();for(const s of[-1,1])for(const k of[-1,0,1]){c.moveTo(fx+s*r*.5,ny+r*.12+k*2);c.quadraticCurveTo(fx+s*r*.95,ny+k*4-1,fx+s*r*1.45,ny+r*.1+k*6)}c.stroke()}
 c.restore()}

/* ---------- behaviour ---------- */
const NAMES=['Mướp','Bông','Kem','Miu','Đậu','Mochi','Sữa','Cam','Nấm','Bơ','Mận','Gừng','Tiêu','Su','Bánh Bao','Cà Phê','Xoài','Tofu','Nếp','Vừng'];
const BOX={w:270,h:235,ox:135,oy:200};
const TRICKS=[['yarn','Đuổi cuộn len'],['hug','Ôm len đạp chân'],['push','Gạt đồ cho rơi'],['plant','Gặm lá cây'],['mug','Nhúng chân vào cốc'],['box','Chui vào hộp'],['boxhide','Trốn trong hộp rồi vồ'],['boxtop','Nằm trên nóc hộp'],['boxpush','Đẩy hộp đi'],['bfly','Bắt bướm'],['eat','Ăn cá'],
 ['chase','Đuổi bắt bạn'],['wrestle','Vật nhau với bạn'],['groomf','Liếm lông cho bạn'],['tail','Lẽo đẽo theo bạn'],['friend','Cọ mũi bạn'],
 ['hunt','Rình rồi vồ'],['zoom','Chạy loạn khắp nhà'],['spin','Đuổi đuôi'],['hop','Nhảy cẫng'],['roll','Lăn qua lăn lại'],['trip','Vấp té giả vờ'],['sniff','Đánh hơi'],['scratch','Cào cửa sổ'],['perch','Nhảy lên cửa sổ nằm'],['peek','Ngó xuống mép'],['reach','Đứng hai chân với'],
 ['chatter','Kêu líu ríu'],['blink','Nháy mắt yêu'],['tilt','Nghiêng đầu'],['wave','Vẫy tay chào'],['meow','Kêu meo'],['arch','Giật mình xù lông'],['belly','Lăn ngửa bụng'],['knead','Nhào bột'],['ear','Gãi tai'],['groom','Liếm lông'],['stretch','Vươn vai'],['yawn','Ngáp'],['loaf','Nằm ổ bánh mì'],['flop','Nằm ườn'],['sleep','Cuộn tròn ngủ'],['bsleep','Ngủ phơi bụng']];
const DUR={belly:3.4,wave:1.8,meow:1.5,arch:1.5,knead:3.4,ear:2.2,groom:3,stretch:2,yawn:1.8,loaf:4.5,flop:4.5,sleep:9,bsleep:6,reach:2.2,peek:2.2,nuzzle:2.4,eat:2.6,pin:.8,spin:2.6,chatter:1.8,blink:2.6,tilt:2.3,nibble:2.8,sniffs:1.1,lickf:3,swipe:3.2,pet:3};
const O=q=>q.ox==null?q.x:q.ox;
const G=2300,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
class Cat{
 constructor(id,seed,name){this.id=id;this.seed=seed;this.g=genome(id,seed);this.name=name||NAMES[seed%NAMES.length];this.r=rng((seed+Math.random()*1e6)|0);
  Object.assign(this,{x:0,y:0,v:0,vx:0,vy:0,dir:1,fl:1,flv:0,st:'sit',t:0,ph:0,on:null,T:this.r()*9,fx:[],love:0,bl:2,look:0,lv:0,nod:0,sq:0,sqv:0,rot:0,rw:0,gw:0,tph:0,sw:.15,pupil:0,task:null,mode:'free',mt:2,hist:[],gone:false,leaving:false,alpha:1});
  this.p={...POSE.sit};this.K=.72;this.pv={};this.add={};this.res={}}
 z(W){return W.S*this.g.size}
 set(s){if(this.st===s)return;this.st=s;this.t=0;for(const n in this.add)this.res[n]=(this.res[n]||0)+this.add[n];this.add={}}
 hit(px,py,S){const z=S*this.g.size,lo=/loaf|sleep|flop|belly|hug/.test(this.st),hi=/held|scratch|reach/.test(this.st),dy=lo?20:hi?55:40,dx=(px-this.x)/z,ey=(py-this.y)/z+dy;return!this.gone&&dx*dx/2300+ey*ey/(dy+16)**2<1}
 busy(){return DUR[this.st]&&this.t<DUR[this.st]}
 do(k){this.task={k,ph:0,t:0,n:0}}
 /* ---- locomotion with real acceleration and braking ---- */
 drive(d,dt,z,fast,slow){if(this.W&&this.W.block&&this.W.block(this,d,dt,z))return;const a=abs(d),mx=(slow?42:fast?340:a>240*z?270:112)*z*(.8+this.g.leg*.2),ac=(fast||a>240*z?950:420)*z,want=Math.sign(d)*min(mx,Math.sqrt(2*ac*.55*a)+6);this.low=!!slow;
  this.v+=clamp(want-this.v,-ac*dt,ac*dt);if(abs(this.v)>4*z)this.dir=this.v<0?-1:1;this.set('move');this.x+=this.v*dt;this.ph+=abs(this.v)*dt/z/lerp(42,78,this.rw)}
 brake(dt,z){if(abs(this.v)>14*z){this.v-=Math.sign(this.v)*min(abs(this.v),1100*z*dt);this.x+=this.v*dt;this.ph+=abs(this.v)*dt/z/50;return false}this.v=0;return true}
 /* walk, climb or hop until standing at (tx, surface) */
 nav(W,dt,tx,sid,tol,fast,slow){const z=this.z(W),cur=this.on;if(sid!=null&&!W.plat(sid))return'no';if(cur!=null&&!W.plat(cur)){this.fall();return false}
  if(cur===sid){const q=sid!=null&&W.plat(sid);if(sid==null&&W.free)tx=W.free(tx,this.x);tx=q?clamp(tx,q.x+min(12*z,q.w/2),q.x+q.w-min(12*z,q.w/2)):clamp(tx,30*z,W.w-30*z);const d=tx-this.x;if(abs(d)<=tol)return this.brake(dt,z);this.drive(d,dt,z,fast,slow);return false}
  const nx=W.route(this,cur,sid);if(nx===undefined)return'no';const A=W.surf(cur),B=W.surf(nx),m=min(26*z,B.w/2),up=B.y<A.y-2;
  let lx=clamp(nx===sid?tx:this.x,B.x+m,B.x+B.w-m),edge=null;
  if(!up&&cur!=null&&lx>A.x-24*z&&lx<A.x+A.w+24*z){let s=lx<A.x+A.w/2?-1:1;for(let k=0;k<2;k++,s=-s){const e=s<0?A.x+8*z:A.x+A.w-8*z,l=clamp(e+s*46*z,B.x+m,B.x+B.w-m);if((l-e)*s>20*z){edge=e;lx=l;break}}if(edge==null)return'no'}
  let goal,reach;if(cur==null){const g=lx-Math.sign(lx-this.x||1)*150*z;goal=W.free?W.free(g,this.x):g;reach=abs(lx-this.x)<max(200*z,abs(lx-goal)+12*z)}
  else{goal=edge!=null?edge:clamp(lx,A.x+10*z,A.x+A.w-10*z);lx=clamp(clamp(lx,goal-220*z,goal+220*z),B.x+m,B.x+B.w-m);reach=abs(goal-this.x)<(edge!=null?14:16)*z&&abs(lx-this.x)<330*z}
  if(reach){if(this.brake(dt,z))this.spring(lx,B.y,up?0:1,nx);return false}
  this.drive(goal-this.x,dt,z,fast);return false}
 spring(x,y,low,only){if(this.W&&this.W.landX)x=this.W.landX(this,x,y,only);this.aim={x,y,low,only:only!==undefined?only:abs(y-this.y)<3?this.on:undefined};if(abs(x-this.x)>6)this.dir=x<this.x?-1:1;this.set('crouch')}
 down(W,s){const z=this.z(W),c=W.plat(this.on);this.aim={x:s?(s<0?c.x-38*z:c.x+c.w+38*z):this.x,y:W.floor,floor:1,low:1};if(s)this.dir=s;this.set('crouch')}
 leap(){const a=this.aim,h=a.h!=null?a.h:max(this.y-a.y,0)+(a.low?30:64);this.vy=-Math.sqrt(2*G*h);const T=-this.vy/G+Math.sqrt(2*max(0,a.y-(this.y-h))/G);this.vx=(a.x-this.x)/T;this.want=a.floor?{only:null}:a.only!==undefined?{only:a.only}:0;this.on=null;this.set('air')}
 hop(h){this.vy=-Math.sqrt(2*G*h);this.vx=0;this.want={only:this.on};this.on=null;this.set('air')}
 fall(){this.want=0;this.vy=0;this.vx=clamp(this.v||0,-300,300);this.on=null;this.set('air')}
 land(q,W){this.on=q?q.id:null;if(q)this.px=O(q);this.y=q?q.y:W.floor;this.sqv+=min(16,abs(this.vy)/90);this.v=this.vx=this.vy=0;this.want=0;this.set('crouch2')}
 startle(){if(/held|air|arch/.test(this.st)||this.gone)return;this.task=null;this.v=0;this.set('arch');this.emit('bang')}
 step(dt,W){
  this.W=W;this.K={1:1.5,2:1,3:.72}[W.opt.act]||.72;if(!this.leaving&&this.alpha<1)this.alpha=min(1,this.alpha+dt*2.2);this.fcd=(this.fcd||0)-dt;if(this.gone)return;if(this.leaving){this.leave+=dt;if(this.leave>2)this.alpha=max(0,1-(this.leave-2)/.5);if(this.alpha<=0){this.gone=true;return}}const z=this.z(W),m=W.mouse,r=this.r;this.T+=dt;this.t+=dt;W.needs&&W.needs(this,dt,z);this.love=max(0,this.love-dt*.4);
  if(this.st==='held'){this.x+=(m.x-this.x)*(1-Math.exp(-dt*22));this.y+=(m.y+88*z-this.y)*(1-Math.exp(-dt*26));this.on=null;return}
  if(this.on!=null&&this.st!=='air'){const q=W.plat(this.on);if(!q){this.fall();this.scared=1}else{const dx=O(q)-this.px;this.x+=dx;this.y=q.y;this.px=O(q);if(abs(dx)/dt>1500&&this.st!=='arch')this.startle();if(!this.leaving&&(this.x<q.x-14||this.x>q.x+q.w+14))this.fall()}}
  else if(this.st!=='air')this.y+=(W.floor-this.y)*min(1,dt*30);
  if(this.st==='air'){const y0=this.y;this.vy+=G*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;if(!this.leaving)this.x=clamp(this.x,30*z,W.w-30*z);
   if(this.vy>0){const wo=this.want?this.want.only:undefined;for(const q of W.plats)if((wo===undefined||wo===q.id)&&y0<=q.y+2&&this.y>=q.y&&this.x>q.x+3&&this.x<q.x+q.w-3)return this.land(q,W);if(this.y>=W.floor)this.land(null,W)}return}
  if(this.st==='crouch'){if(this.t>.34)this.leap();return}
  if(this.st==='crouch2'){if(this.t>.16){if(this.scared){this.scared=0;this.startle()}else this.set('sit')}return}
  if(this.leaving){if(this.leave<.8){this.brake(dt,z);this.set('wave');return}if(this.on!=null){this.nav(W,dt,this.x<W.w/2?-200:W.w+200,null,5,1)}else this.drive((this.x<W.w/2?-160*z:W.w+160*z)-this.x,dt,z,1);if(this.x<-120*z||this.x>W.w+120*z)this.gone=true;return}
  if(this.st!=='move')this.v=0;this.x=clamp(this.x,24*z,W.w-24*z);if(W.unstick&&W.unstick(this,z))return;
  if(this.love>.35&&this.st!=='move'&&!(this.task&&(this.task.long||/yarn|hug|eat|bfly|wheel/.test(this.task.k)))){if(this.st!=='pet'&&this.st!=='belly')this.set(this.love>1.05?'belly':'pet');if(this.love>1.05&&this.t>1.2&&this.st==='pet')this.set('belly');if(r()<dt*2.4)this.emit('heart');this.hold=1;return}
  if(this.hold){this.hold=0;this.task=null;this.set('sit');this.mt=1.2}
  if(W.opt.nap){this.task=null;if(this.brake(dt,z)){this.set('sleep');if(r()<dt*.7)this.emit('z')}return}
  if(this.st==='arch'){if(this.busy())return;this.set('sit')}
  if(/sleep/.test(this.st)&&r()<dt*.7)this.emit('z');
  if(this.task){this.task.t+=dt;if(this.task.t>(this.task.long?1e6:14)||this.run(this.task,dt,W,z)){const k=this.task&&this.task.k;this.task=null;if(!/sit|move/.test(this.st))this.set('sit');this.mode='free';this.mt=(.25+r()*.7)*this.K;this.hist.push(k);if(this.hist.length>8)this.hist.shift()}return}
  this.mt-=dt;
  const fish=W.obj('fish');if(fish&&!fish.held&&!fish.eater){fish.eater=this;return this.do('eat')}
  if(W.tool==='laser'||W.tool==='wand'){if(m.still<8)return this.do(W.tool==='laser'?'laser':'wand')}
  if(W.opt.follow&&m.still<.25&&this.mode==='free'&&this.fcd<=0&&this.pf()>0&&(r()<dt*.6*this.pf()||m.shake>1.6)&&!W.cats.some(c=>c!==this&&c.mode==='follow')){this.mode='follow';this.mt=3+r()*3}
  if(this.mode==='follow'){if(this.mt<0||m.still>3.5||!W.opt.follow){this.mode='free';this.mt=.3;this.fcd=(9+r()*10)/this.K/this.pf();return}return this.follow(dt,W,z)}
  if(!this.brake(dt,z))return;this.set('sit');
  this.acd=(this.acd||0)-dt;const o=this.acd<0&&W.cats.find(c=>c!==this&&!c.gone&&!c.leaving&&c.on===this.on&&c.st!=='air'&&abs(c.x-this.x)<44*z&&this.seed>=c.seed&&!/nuzzle|lickf|swipe|belly|pin|pet/.test(c.st));if(o){this.acd=3+r()*2;this.task={k:'aside',ph:0,t:0,x:this.x+(this.x<o.x?-1:1)*(this.x<100*z?-1:this.x>W.w-100*z?-1:1)*95*z};return}
  if(this.mt<0)this.choose(W)}
 follow(dt,W,z){const m=W.mouse,q=W.opt.jump?W.under(m,this):null,sid=q?q.id:(this.on!=null&&m.y<W.plat(this.on).y+70&&m.x>W.plat(this.on).x-20&&m.x<W.plat(this.on).x+W.plat(this.on).w+20?this.on:null);
  const ax=(m.x-this.x)/z,ay=(m.y-this.y)/z,s=ax<0?-1:1;
  if(this.st==='swipe'||this.st==='reach'){if(this.t<(this.st==='reach'?1.2:.9))return;this.set('sit')}
  const a=this.nav(W,dt,m.x-s*38*z,sid,this.st==='move'?12*z:46*z,0,0);
  if(a===true||a==='no'){this.brake(dt,z);this.set('sit');if(abs(ax)>8)this.dir=s;if(this.t>.45&&abs(ax)<80&&this.r()<dt*2){if(ay<-8&&ay>-78)this.set('swipe');else if(ay<-78&&ay>-165)this.set('reach')}}}
 choose(W){if(W.needPick&&W.needPick(this))return;const r=this.r,L=[],on=k=>!this.hist.includes(k),w=(k,n)=>(n=n*this.pw(k,W))>0&&on(k)&&L.push([k,n]),tk=k=>W.cats.some(c=>c!==this&&c.task&&c.task.k===k),ob=k=>{const o=W.obj(k);return o&&!o.held&&o.on!==undefined&&!o.eater};
  const box=!!W.boxFor(this,'box')&&!['box','boxhide','boxtop','boxpush'].some(tk),pal=W.pal(this),fr=W.objs.some(o=>o.fragile&&o.on!==undefined&&!o.held&&!o.fell);
  w('yarn',ob('yarn')&&!tk('yarn')&&!tk('hug')?3:0);w('hug',ob('yarn')&&!tk('yarn')&&!tk('hug')?.9:0);w('push',fr&&!tk('push')?3.2:0);w('plant',ob('plant')&&!W.obj('plant').fell&&!tk('plant')?2.2:0);w('mug',ob('mug')&&!W.obj('mug').fell&&!tk('mug')?2.2:0);
  for(const[k,n]of[['box',2.2],['boxhide',2],['boxtop',1.5],['boxpush',1.4]])w(k,box?n:0);w('bfly',W.obj('bfly')?3:0);w('scratch',W.edge(this)?1.5:0);w('perch',W.opt.jump&&W.plats.length?1.5:0);
  for(const[k,n]of[['chase',2.2],['wrestle',1.9],['groomf',1.5],['tail',1.1],['friend',1.4]])w(k,pal?n:0);
  const idle=W.mouse.still>40;for(const[k,n]of[['hunt',.8],['zoom',.9],['spin',1],['hop',1],['roll',1.1],['trip',.5],['sniff',1.1],['chatter',.8],['blink',.9],['tilt',.9],['reach',.5],['peek',.6],['belly',1],['groom',1.3],['ear',.8],['knead',.8],['stretch',.9],['yawn',.7],['meow',.7],['wave',.5],['loaf',.9],['flop',.8],['sleep',idle?2.6:.2],['bsleep',idle?1.2:.1],['stroll',1.2]])w(k,n);
  W.homeW&&W.homeW(this,w);let t=r()*L.reduce((a,b)=>a+b[1],0);for(const[k,n]of L)if((t-=n)<0)return this.do(k);this.do('stroll')}
 /* ---- multi-step tricks; return true when finished ---- */
 run(T,dt,W,z){const k=T.k,m=W.mouse,r=this.r;let o;
  switch(k){
  case'aside':case'stroll':{if(T.x==null){const q=this.on!=null&&W.plat(this.on);T.x=q?q.x+20+r()*(q.w-40):W.w*(.08+.84*r());T.s=this.on}return this.nav(W,dt,T.x,T.s===undefined?this.on:T.s,8*z)!==false}
  case'yarn':case'hug':case'ball':{o=T.o||(T.o=W.obj(k==='ball'?'ball':'yarn'))||W.spawn('yarn',clamp(this.x+this.dir*150*z,60,W.w-60),this.y-60);if(o.held||o.grab&&o.grab!==this)return T.t>5;if(!T.max)T.max=k==='hug'?0:3+(r()*3|0);
   if(this.st==='hug'){o.grab=this;o.carry=0;if(this.t<5.2)return false;o.grab=null;o.vx=-this.dir*(130+r()*120);o.vy=-260;o.on=undefined;this.emit('heart');return true}
   if(T.hx!=null){o.grab=this;o.carry=1;const a=this.nav(W,dt,T.hx,null,6*z);if(a===true||a==='no'||T.t>25){T.hx=null;this.set('hug')}return false}
   if(this.st==='swipe'){if(this.t>.2&&!T.hit){T.hit=1;o.vx=this.dir*(190+r()*260)*W.S;o.vy=-(70+r()*190);o.on=undefined;o.act=0}if(this.t>.55){T.n++;this.set('sit')}return false}
   if(o.on===undefined){if(this.st==='move')this.brake(dt,z);this.dir=o.x<this.x?-1:1;if(!this.st.match(/move|sit/))this.set('sit');return false}
   const d=o.x-this.x,s=d<0?-1:1;
   if(o.on===this.on&&abs(d)<52*z&&abs(d)>14*z){if(abs(o.vx)>150*W.S){this.drive(d,dt,z,1);return false}if(!this.brake(dt,z))return false;this.dir=s;if(T.n>=T.max){const hx=W.clearSpot?W.clearSpot(this.x,(this.dua?105:80)*z):this.x;if(abs(hx-this.x)>12*z){T.hx=hx;return false}this.set('hug');o.grab=this;return false}T.hit=0;this.set('swipe');return false}
   if(T.n&&!T.p&&o.on===this.on&&abs(d)<190*z&&abs(d)>100*z&&abs(o.vx)<60&&r()<dt*2){T.p=1;if(this.brake(dt,z))this.spring(o.x-s*34*z,this.y,1);return false}
   return this.nav(W,dt,o.x-s*36*z,o.on,5*z,1)==='no'}
  case'push':case'peek':{if(k==='peek'&&T.ph===0){if(this.on==null){o=W.plats.filter(q=>this.y-q.y<640&&q.y>100*z&&q.w>120)[0];if(!o)return this.act('peek',dt,z,T);if(this.nav(W,dt,this.x,o.id,20)==='no')return true;return false}const q=W.plat(this.on),s=this.x<q.x+q.w/2?-1:1;T.s=s;T.ph=3}
   if(T.ph===3){const q=this.on!=null&&W.plat(this.on);if(!q)return true;const e=T.s<0?q.x+22*z:q.x+q.w-22*z;if(this.st!=='peek'){if(abs(e-this.x)>5*z&&this.nav(W,dt,e,this.on,5*z)!==true)return false;this.dir=T.s;this.set('peek')}return this.t>DUR.peek}
   o=T.o||(T.o=W.objs.filter(q=>q.fragile&&q.on!==undefined&&!q.held&&!q.fell).sort((a,b)=>abs(a.x-this.x)-abs(b.x-this.x))[0]);if(!o)return true;
   if(T.ph===4)return this.t>1.6*this.K;if(o.held||o.on===undefined){if(T.ph===2&&this.on!=null){T.ph=3;this.emit('note');return false}return true}
   if(o.on===null){const s=T.s||(T.s=o.x>this.x?1:-1),sx=o.x-s*39*z;if(T.ph<2){const a=this.nav(W,dt,sx,null,4*z);if(a==='no')return true;if(a===true){this.dir=s;this.set('push');T.ph=2;T.c=0;T.n=0}return false}
    this.dir=s;this.set('push');const c=this.t%1.7;if(c<T.c)T.n++;T.c=c;if(c>.42&&c<.7)o.x=clamp(o.x+s*36*z*dt,24,W.w-24);this.x+=(o.x-s*39*z-this.x)*min(1,dt*5);
    if(T.n>=2&&c>.5){o.a=s*.95;o.fell=0;o.vx=s*50;T.ph=4;this.set('sit');this.emit('note');W.bang&&W.bang(o,this)}return false}
   const q=W.plat(o.on);if(!q)return true;const s=T.s||(T.s=o.x<q.x+q.w/2?-1:1),sx=o.x-s*(39*z);
   if(T.ph<2){const a=this.nav(W,dt,sx,o.on,4*z);if(a==='no')return true;if(a===true){this.dir=s;this.set('push');T.ph=2;T.c=0}return false}
   /* nudge, pause, stare at you, nudge again */
   this.dir=s;this.set('push');const c=this.t%1.7;if(c<T.c)T.n++;T.c=c;if(c>.42&&c<.7)o.x+=s*(T.n>2?100:44)*z*dt;this.x+=clamp(sx,q.x+8,q.x+q.w-8)*0+(clamp(sx,q.x+14,q.x+q.w-14)-this.x)*min(1,dt*5);
   if(s<0?o.x<q.x-2:o.x>q.x+q.w+2){o.on=undefined;o.vx=s*70;o.vy=-40;o.va=s*5;T.n=0}return false}
  case'laser':case'hunt':{if(k==='laser'&&(W.tool!=='laser'||m.still>9))return true;if(k==='hunt'&&!T.x){const q=this.on!=null&&W.plat(this.on);T.x=this.x+(this.x<W.w/2?1:-1)*210*z;if(q)T.x=clamp(T.x,q.x+30,q.x+q.w-30)}
   const x=k==='laser'?m.x:T.x,q=k==='laser'&&W.opt.jump?W.under(m,this):null,sid=k==='laser'?(q?q.id:null):this.on;
   if(this.st==='pin'){if(this.busy())return false;this.set('sit');if(k==='hunt')return true;T.n=0;return false}
   if(this.st==='wiggle'){if(this.t<.75)return false;this.spring(x,this.y,1);T.n=1;return false}
   if(T.n===1&&this.st!=='move'){T.n=2;this.set('pin');return false}
   const d=abs(x-this.x);if(sid===this.on&&d<130*z&&d>30*z){if(!this.brake(dt,z))return false;this.dir=x<this.x?-1:1;this.set('wiggle');return false}
   if(sid===this.on&&d<=30*z){this.brake(dt,z);T.n=2;this.set('pin');return false}
   this.nav(W,dt,x-Math.sign(x-this.x)*118*z,sid,6*z,d>330*z,d<250*z);return false}
  case'wand':case'bfly':{o=k==='wand'?W.wand:W.obj('bfly')||W.spawn('bfly',this.x+90,this.y-120);if(k==='wand'&&(W.tool!=='wand'||m.still>12))return true;if(k==='bfly'&&T.n>3)return true;
   if(this.st==='reach'){if(this.t<.95)return false;T.n++;this.set('sit')}if(T.n>0&&this.st==='crouch2')return false;
   const q=k==='wand'&&W.opt.jump?W.under({x:o.x,y:o.y+40},this):null,sid=k==='wand'?(q?q.id:null):this.on,s=o.x<this.x?-1:1,h=(this.y-o.y)/z;
   if(sid!==this.on||abs(o.x-this.x)>34*z){if(this.st==='sit'&&this.t<.25)return false;this.nav(W,dt,o.x-s*16*z,sid,8*z,abs(o.x-this.x)>190*z);return false}
   if(!this.brake(dt,z))return false;this.dir=s;this.set('sit');if(this.t<.3+r()*.4)return false;
   if(h<30)this.set('swipe2');else if(h<135)this.set('reach');else if(h<330){T.n++;this.paw=1;this.hop((h-95)*z)}return false}
  case'zoom':{if(T.l==null){T.l=0;T.s=this.x<W.w/2?1:-1}const q=this.on!=null&&W.plat(this.on);if(q&&q.w<420)return this.nav(W,dt,this.x,null,9)==='no';const a=q?q.x+30:W.w*.06,b=q?q.x+q.w-30:W.w*.94,x=T.s>0?b:a;if(abs(x-this.x)<70*z){T.s=-T.s;T.l++}if(T.l>3)return this.brake(dt,z);this.drive((T.s>0?b:a)-this.x+T.s*200,dt,z,1);return false}
  case'spin':if(this.st!=='spin'){if(!this.brake(dt,z))return false;this.set('spin');this.sp=this.dir}if(this.busy())return false;this.dir=this.fl<0?-1:1;this.emit('dizzy');return true;
  case'scratch':{const e=T.e||(T.e=W.edge(this));if(!e)return true;if(this.st==='scratch'){const q=W.plat(e.id);T.m=(T.m||0)+dt;if(T.m>.3){T.m=0;W.mark&&W.mark(e,this.y-(70+10*r())*z,z)}return this.t>3.6||!q||abs((e.side<0?q.x:q.x+q.w)-e.x)>4}const a=this.nav(W,dt,e.at,null,3*z);if(a==='no')return true;if(a===true){this.dir=-e.side;this.set('scratch')}return false}
  case'perch':{if(!T.id){const l=W.plats.filter(q=>q.id!==this.on&&!q.f&&W.route(this,this.on,q.id)!==undefined);if(!l.length)return true;const q=l[r()*l.length|0];T.id=q.id;T.f=.2+r()*.6}if(T.ph===0){const q=W.plat(T.id);if(!q)return true;const a=this.nav(W,dt,q.x+q.w*T.f,T.id,12*z);if(a==='no')return true;if(a===true)T.ph=1;return false}return this.act(T.a||(T.a=r()<.5?'flop':'loaf'),dt,z,T)}
  case'eat':{o=W.obj('fish')||W.spawn('fish',clamp(this.x+this.dir*140*z,50,W.w-50),this.y-90);o.eater=this;if(this.st==='eat'){o.bite=min(1,this.t/2.4);if(this.busy())return false;W.drop(o);this.emit('heart');this.emit('heart');return true}if(o.held){this.brake(dt,z);return T.t>8}if(o.on===undefined)return false;const s=o.x<this.x?-1:1,a=this.nav(W,dt,o.x-s*40*z,o.on,4*z,1);if(a==='no'){o.eater=null;return true}if(a===true){this.dir=s;this.set('eat')}return false}
  case'plant':case'mug':{o=T.o||(T.o=W.obj(k));if(!o||o.held||o.on===undefined||o.fell)return T.t>.4||!o;const s=o.x<this.x?-1:1;
   if(!T.go){const a=this.nav(W,dt,o.x-s*36*z,o.on,4*z);if(a==='no')return true;if(a===true){this.dir=s;T.go=1;this.set(k==='plant'?'nibble':'dip')}return false}
   if(k==='plant'){o.wob=1;return this.t>DUR.nibble*this.K}
   if(this.st==='dip'&&this.t>1.7){this.set('groom');T.l=1}if(T.l&&this.t>1.7*this.K){if(r()<.45){this.task={k:'push',ph:0,t:0,n:0,o};return false}return true}return false}
  case'box':case'boxhide':case'boxtop':case'boxpush':{o=T.o||(T.o=W.boxFor(this,k));if(!o||o.held||o.on===undefined||!W.objs.includes(o))return T.t>.4||!o;const s=o.x<this.x?-1:1,bz=W.S*W.TS,hw=o.fu.w/2*bz,top='f'+o.id+'_0';
   if(k==='boxtop'){if(T.ph===0){const a=this.nav(W,dt,o.x,top,10*z);if(a==='no')return true;if(a===true)T.ph=1;return false}if(this.on!==top)return true;return this.act(T.a||(T.a=r()<.6?'loaf':'flop'),dt,z,T)}
   if(k==='boxpush'){const sx=o.x-s*(hw+24*z);if(T.ph===0){const a=this.nav(W,dt,sx,o.on,5*z);if(a==='no')return true;if(a===true){this.dir=s;T.ph=1;T.s=s;this.set('push')}return false}
    this.dir=T.s;this.set('push');const c=this.t%1.7;if(c>.3&&c<.8){o.x=clamp(o.x+T.s*120*z*dt,hw,W.w-hw);const q=o.on!=null&&W.plat(o.on);if(q)o.x=clamp(o.x,q.x+hw*.5,q.x+q.w-hw*.5)}this.x+=(o.x-T.s*(hw+24*z)-this.x)*min(1,dt*6);return this.t>4.2*this.K}
   if(this.st==='box'||this.st==='boxhide'){this.x=o.x+(o.fu.cap>1?(W.inBox(o).indexOf(this)?30:-30)*bz:0);this.y=o.y;
    if(k==='box'){if(this.t>5*this.K){this.spring(o.x+this.dir*(hw+50*z),this.y,1);this.aim.only=o.on;return true}return false}
    const p=W.cats.find(c=>c!==this&&!c.gone&&c.st!=='air'&&c.on===o.on&&abs(c.x-o.x)<170*z&&abs(c.x-o.x)>hw);
    if(this.t>(T.w||(T.w=2.2+r()*2))||p&&this.t>1){const tx=p?p.x:clamp(o.x+(r()<.5?-1:1)*(hw+90*z),40,W.w-40);this.dir=tx<this.x?-1:1;this.spring(tx-this.dir*14*z,this.y,1);this.aim.only=o.on;T.ph=3;T.p=p;return false}return false}
   if(T.ph===3){if(this.st==='sit'&&!T.pin){T.pin=1;this.set('pin');this.emit('note');if(T.p&&abs(T.p.x-this.x)<70*z&&!T.p.busy())T.p.startle()}return T.pin&&!this.busy()}
   if(T.ph===1){if(this.st!=='move'&&this.st!=='crouch'){T.ph=2;this.x=o.x;this.set(k==='box'?'box':'boxhide')}return false}
   if(W.inBox(o).filter(c=>c!==this).length>=o.fu.cap)return true;const a=this.nav(W,dt,o.x-s*(hw+34*z),o.on,6*z);if(a==='no')return true;if(a===true){T.ph=1;this.spring(o.x,this.y,0,o.on);this.aim.h=o.fu.h*bz*.9+34*z}return false}
  case'chase':{o=T.o||(T.o=W.pal(this));if(!o||o.gone||o.leaving||/held|air/.test(o.st))return this.brake(dt,z);const d=o.x-this.x,s=d<0?-1:1;
   if(this.st==='pin')return!this.busy();if(T.ph===0){T.ph=1;o.task={k:'flee',ph:0,t:0,o:this};o.mode='free';o.love=0;this.emit('note')}
   if(o.on!==this.on||T.t>5)return this.brake(dt,z);if(abs(d)<44*z){this.v=0;this.dir=s;this.set('pin');o.task={k:'react',s:'belly',d:2.4,ph:0,t:0};o.v=0;return false}this.drive(d,dt,z,1);return false}
  case'flee':{const a=T.o;if(!a||!a.task||a.task.k!=='chase'||T.t>6)return this.brake(dt,z);const q=this.on!=null&&W.plat(this.on),lo=q?q.x+20:30*z,hi=q?q.x+q.w-20:W.w-30*z;if(T.s==null)T.s=this.x>a.x?1:-1;if(T.s>0&&this.x>hi-50*z||T.s<0&&this.x<lo+50*z)T.s=-T.s;this.drive(clamp(this.x+T.s*300*z,lo,hi)-this.x,dt,z,0);return false}
  case'wrestle':case'groomf':case'friend':case'tail':{o=T.o||(T.o=W.pal(this));if(!o||o.gone||o.leaving||/held|air/.test(o.st)||o.on!==this.on&&T.ph<2)return true;const s=o.x<this.x?-1:1;
   if(k==='tail'){if(T.ph===0){T.ph=1;o.task={k:'stroll',ph:0,t:0,x:clamp(o.x+(o.x<W.w/2?1:-1)*(240+r()*200)*z,40,W.w-40),s:o.on};o.mode='free'}const b=o.task&&o.task.k==='stroll';if(!b&&T.t>1||T.t>7)return this.brake(dt,z);const tx=o.x-(o.v>=0?1:-1)*80*z;if(abs(tx-this.x)>14*z)this.drive(tx-this.x,dt,z,0,abs(o.v)<60*z);else{this.brake(dt,z);this.set('sit');this.dir=s}return false}
   if(T.ph===0){const a=this.nav(W,dt,o.x-s*(k==='wrestle'?50:k==='groomf'?46:64)*z,o.on,5*z);if(a==='no')return true;if(a===true){this.dir=s;T.ph=2;this.set(k==='wrestle'?'swipe':k==='groomf'?'lickf':'nuzzle');o.task={k:'react',s:k==='wrestle'?'belly':k==='groomf'?'pet':'nuzzle',d:k==='wrestle'?3.4:3,ph:0,t:0};o.dir=-s;o.v=0;o.love=0}return false}
   if(r()<dt*(k==='wrestle'?1:1.6))this.emit('heart');return this.t>(DUR[this.st]||3)*this.K}
  case'react':return this.act(T.s,dt,z,T);
  case'roll':if(!T.go){if(!this.brake(dt,z))return false;T.go=1;this.set('belly');T.f=0}T.f+=dt;if(T.f>.85){T.f=0;this.dir=-this.dir}return this.t>3.2*this.K;
  case'hop':{if(this.st==='sit'||this.st==='crouch2'){if(T.n>=3)return this.st==='sit';if(this.st==='sit'&&(T.w=(T.w||0)+dt)>.12){T.w=0;T.n++;this.hop((30+r()*30)*z);this.vx=this.dir*(r()-.3)*90*z;if(T.n===1)this.emit('note')}}else if(this.st!=='air')this.brake(dt,z)&&this.set('sit');return false}
  case'sniff':case'trip':{if(T.x==null){const q=this.on!=null&&W.plat(this.on);T.x=clamp(this.x+(r()<.5?-1:1)*(110+r()*120)*z,q?q.x+20:40,q?q.x+q.w-20:W.w-40)}
   if(!T.go){if(abs(T.x-this.x)>8*z){if(k==='trip'&&abs(T.x-this.x)<40*z){T.go=1;this.v=0;this.set('flop');this.emit('dizzy');return false}this.drive(T.x-this.x,dt,z,0,k==='sniff');return false}if(!this.brake(dt,z))return false;T.go=1;this.set('sniffs');return false}
   if(this.st==='flop'&&this.t>1.1){this.set('groom');return false}return this.t>(this.st==='groom'?1.8:DUR.sniffs)*this.K}
  case'nuz':return this.act('nuzzle',dt,z,T);
  default:return this.act(k,dt,z,T)}}
 act(k,dt,z,T){if(!T.go){if(!this.brake(dt,z))return false;T.go=1;this.st==='sit'||this.set('sit');this.set(k);if(k==='meow')this.emit('meo');if(k==='chatter')this.emit('note')}return this.t>(T.d||DUR[k]||3)*this.K}
 emit(k){if(this.fx.length<9)this.fx.push({k,x:(this.r()-.5)*26,t:0,s:.85+this.r()*.4})}
 /* ---- render ---- */
 render(c,dt,W){if(this.gone){c.clearRect(0,0,BOX.w,BOX.h);return}
  const t=this.T,s=this.st,A={},z=this.z(W),o={},u=this.t;let w=11,tgt,swA=.15,swS=2.1,pup=.15,foc=null,stare=0;
  const add=(n,v)=>A[n]=(A[n]||0)+v;
  const sp=abs(this.v)/z;this.rw+=(ss(130,220,sp)-this.rw)*(1-Math.exp(-dt*9));this.gw+=((s==='move'||s==='wheelrun'?clamp(sp/46,0,1):0)-this.gw)*(1-Math.exp(-dt*14));
  if(s==='move'||s==='wheelrun'){tgt={};const a=this.low?POSE.stalk:POSE.stand,b=POSE.gallop;for(const n in a)tgt[n]=lerp(a[n],b[n],this.rw);swA=lerp(.2,.12,this.rw);swS=3}
  else if(s==='air'){tgt={};const k=ss(-250,350,this.vy);for(const n in POSE.jump)tgt[n]=lerp(POSE.jump[n],POSE.fall[n],k);if(this.paw)Object.assign(tgt,{ax:24,ay:-92,bx:15,by:-100,ky:-76,kx:24,cy:-54,cx:12,hx:-16,hy:-34,fx:-26,gx:-16});w=15;pup=.9;o.air=1}
  else tgt={...(POSE[{sad:'loaf',hsleep:'sleep',wheelrun:'stand',tunnel:'stalk',pet:'sit',crouch2:'crouch',wiggle:'crouch',swipe2:'swipe',box:'sit',boxhide:'sit',spin:'stand',nibble:'sit',dip:'sit',chatter:'sit',blink:'sit',tilt:'sit',sniffs:'eat',lickf:'nuzzle'}[s]||s]||POSE.sit)};
  if(s!=='air')this.paw=0;
  /* planted-foot gait */
  if(this.gw>.01){const rw=this.rw,st=lerp(this.low?17:24,50,rw),du=lerp(.64,.42,rw),li=lerp(this.low?4:7,15,rw),ph=this.ph,ft=(n,m,o1,o2)=>{const q=((ph+lerp(o1,o2,rw))%1+1)%1;let x,y=0;if(q<du)x=.5-q/du;else{const k=(q-du)/(1-du),e=k*k*(3-2*k);x=-.5+e;y=-sin(k*PI)*li}add(n,x*st*this.gw);add(m,y*this.gw)};
   ft('fx','fy',0,0);ft('ax','ay',.25,.5);ft('gx','gy',.5,.1);ft('bx','by',.75,.6);const b=ph*2*PI;
   add('hy',this.gw*(sin(b*2)*1.1*(1-rw)+sin(b)*4.5*rw));add('cy',this.gw*(sin(b*2+1.6)*1*(1-rw)-sin(b+.5)*4.5*rw));add('my',this.gw*sin(b+1)*2*rw);add('ky',this.gw*(sin(b*2+2)*1.1*(1-rw)-sin(b)*3.4*rw));add('kx',this.gw*sin(b+.8)*3*rw);add('tilt',this.gw*sin(b+.4)*.05*rw);add('ta',this.gw*sin(b)*.16*rw)}
  const on=ss(0,.3,u),q=(f,p=0)=>sin(u*f+p)*on;
  switch(s){
  case'push':{const k=u%1.7,e=ss(.15,.45,k)-ss(.72,1,k);add('ax',e*9);add('ay',-e*8);add('cx',e*2);add('kx',e*2);stare=ss(.85,1,k)-ss(1.5,1.7,k);tgt.eye=lerp(1,.5,stare);swA=.3;swS=2.6;break}
  case'swipe':case'swipe2':{const k=u%.6,e=ss(.04,.2,k)-ss(.3,.55,k);add('ax',e*17);add('ay',-sin(min(1,k/.3)*PI)*20);add('kx',e*3);swA=.45;swS=7;pup=.9;break}
  case'groom':{const e=q(6.5);add('ax',e*2.4);add('ay',-e*7);add('tilt',e*.06);add('ky',e*1.6);o.happy=1;break}
  case'wave':add('ax',q(9)*6);add('ay',-abs(q(4.5))*3);o.happy=1;break;
  case'meow':tgt.open=ss(.1,.3,u)-ss(.75,1,u);add('ky',-tgt.open*2);break;
  case'yawn':tgt.open=1.15*(ss(.1,.6,u)-ss(1.2,1.6,u));tgt.eye=u>1.5?1:0;break;
  case'ear':add('fx',q(27)*3);add('fy',q(27,1)*6);add('tilt',q(27)*.03);o.happy=1;break;
  case'knead':add('ay',-max(0,q(5))*8);add('by',-max(0,-q(5))*8);add('cy',q(10)*.8);add('ky',q(5)*1);o.happy=1;break;
  case'belly':add('ax',q(4.2)*4);add('ay',q(5.1)*5);add('bx',q(4.6,1)*4);add('by',q(4.9,2)*5);add('fx',q(3.9,1)*5);add('gy',q(4.4)*4);add('tilt',q(2.1)*.22);add('hx',q(2.1,1)*2.5);tgt.eye=sin(u*1.4)>.1?0:1;o.happy=1;swA=.4;swS=4;break;
  case'bsleep':add('my',sin(t*1.6)*.8);add('ax',sin(t*.8)*1.2);break;
  case'hug':{const kk=(1-abs(sin(this.t*4.4)))**4,k=q(13);add('fy',-kk*16+k*3);add('gy',-kk*16-k*3);add('fx',k*4);add('gx',-k*4);add('tilt',q(3)*.12);add('kx',q(8.5)*1);swA=.5;swS=8;pup=.9;break}
  case'scratch':add('ay',q(12)*10);add('by',-q(12)*10);add('ky',q(12)*1.2);add('my',q(12)*.8);tgt.eye=sin(u*1.7)>.2?0:1;o.happy=1;break;
  case'reach':add('ay',q(13)*11);add('by',-q(13)*11);add('ax',-q(13,1)*5);add('kx',q(3)*1.5);pup=.9;swA=.35;swS=6;break;
  case'arch':add('ky',sin(u*50)*.7*(1-ss(.8,1.4,u)));add('hx',sin(u*47)*.6);tgt.open=.9*(1-ss(.9,1.2,u));tgt.puff=lerp(2.2,1,ss(1,1.6,u));w=22;swA=.06;pup=1;break;
  case'peek':add('ky',q(2.2)*2.5);add('tilt',q(1.6)*.08);swA=.4;swS=3.4;pup=.7;break;
  case'eat':case'eatb':add('ky',q(11)*2.2);if(s==='eatb')add('hy',q(9)*2);add('tilt',q(11,1)*.05);o.happy=1;swA=.3;break;
  case'crouch':pup=.9;w=16;break;
  case'crouch2':w=20;break;
  case'wiggle':add('hx',q(19)*2.8);add('hy',-1.5);add('ta',q(8)*.15);pup=1;swA=.5;swS=8;break;
  case'pin':add('kx',q(4)*2);pup=.7;swA=.3;break;
  case'nuzzle':add('kx',q(4.5)*4);add('tilt',q(4.5)*.1);add('ky',q(9)*.8);o.happy=1;break;
  case'box':{const k=.5+.5*sin(u*1.15-1);for(const n of['hy','my','cy','ky'])add(n,k*15);tgt.eye=1.1;tgt.tl=.12;pup=.6;break}
  case'sad':tgt.eye=.38;add('ky',5);add('kx',-3);tgt.tilt=.12;swA=.03;swS=.8;pup=0;break;
  case'tunnel':add('ky',10);add('hy',4);add('cy',4);break;
  case'boxhide':{for(const n of['hy','my','cy','ky'])add(n,34*on);tgt.eye=1.12;tgt.tl=.12;pup=1;swA=0;add('kx',q(3)*1.5);break}
  case'nibble':add('kx',5);add('ky',5+q(9)*1.6);tgt.open=.15+.3*max(0,sin(u*9));tgt.tilt=.16;tgt.eye=.45;swA=.25;break;
  case'dip':{const k=u%1;add('ax',11);add('ay',-sin(k*PI)*18);add('kx',3);tgt.tilt=.2;pup=.9;swA=.35;swS=4;break}
  case'chatter':tgt.tilt=-.26;add('ky',-3);tgt.open=.3+.3*sin(u*36);pup=1;swA=.55;swS=10;break;
  case'blink':tgt.eye=.55+.45*cos(u*2.4);o.happy=tgt.eye<.3?1:0;swA=.2;break;
  case'tilt':tgt.tilt=sin(u*2.6)>0?.3:-.3;pup=.85;break;
  case'sniffs':add('ky',3+q(22)*.8);add('kx',q(22)*.6);break;
  case'lickf':{const e=q(6.5);add('kx',4+e*2);add('ky',e*2);add('tilt',e*.05);o.happy=1;break}
  case'spin':{add('ky',12*on);add('kx',-8*on);swA=.6;swS=9;const b=u*7;add('fx',sin(b*2)*5);add('gx',-sin(b*2)*5);add('ax',-sin(b*2)*5);add('bx',sin(b*2)*5);add('ay',-max(0,cos(b*2))*5);add('fy',-max(0,-cos(b*2))*5);o.happy=0;pup=.8;break}
  case'held':{const g=clamp((W.mouse.x-this.x)*.5,-18,18)*this.dir;add('fx',sin(t*4)*2.5-g);add('gx',-sin(t*4)*2.5-g);add('ta',sin(t*2.6)*.28);tgt.hx-=g*.7;tgt.mx-=g*.3;o.air=1;swA=.4;pup=.7;break}
  case'pet':tgt.eye=0;o.happy=1;add('tilt',q(2.6)*.13);add('kx',q(2.6)*2);add('ky',sin(t*44)*.3);add('hr',sin(t*44)*.25);swA=.28;break;
  case'sleep':add('mr',sin(t*1.7)*.9);add('hr',sin(t*1.7)*.7);add('ky',sin(t*1.7)*.6);swA=0;w=6;break;
  case'loaf':w=7;tgt.eye=sin(t*.5)>.3?.3:.75;break;case'flop':w=7;tgt.eye=sin(t*.4)>0?.4:0;swA=.35;swS=1.7;break}
  add('cr',sin(t*2.4)*.35);
  /* critically damped spring toward the pose, then oscillation layers on top: no pops */
  const d={};for(const n in tgt){const x=this.p[n]-tgt[n],v=this.pv[n]||0,e=Math.exp(-w*dt),b=(v+w*x)*dt;this.p[n]=tgt[n]+(x+b)*e;this.pv[n]=(v-w*b)*e;d[n]=this.p[n]+(A[n]||0)+(this.res[n]||0)}
  const de=Math.exp(-dt*11);for(const n in this.res){this.res[n]*=de;if(abs(this.res[n])<.01)delete this.res[n]}this.add=A;
  /* body turn: spring, eased, head stays full size */
  const ft=s==='spin'?cos(u*7)*this.sp:this.dir;this.flv+=((ft-this.fl)*300-this.flv*30)*dt;this.fl=clamp(this.fl+this.flv*dt,-1.06,1.06);let fl=this.fl;const fb=abs(fl)<.34?.34*(fl<0?-1:1):fl;
  this.sqv+=(-this.sq*420-this.sqv*24)*dt;this.sq+=this.sqv*dt;const Q=clamp(this.sq,-.5,.6)*16;d.hy+=Q*.7;d.cy+=Q;d.my+=Q*.9;d.ky+=Q*1.3;
  this.sw+=(swA-this.sw)*(1-Math.exp(-dt*5));this.sws=lerp(this.sws||2,swS,1-Math.exp(-dt*4));this.tph+=dt*this.sws;o.swish=this.sw;o.tph=this.tph;this.pupil+=(pup-this.pupil)*(1-Math.exp(-dt*9));o.pupil=this.pupil;
  this.bl-=dt;if(this.bl<-.14)this.bl=1.8+this.r()*4;const bk=this.bl<0?abs(this.bl+.07)/.07:1;d.eye*=/sleep/.test(s)?1:lerp(0,1,bk);o.ear=max(0,sin(t*.9+this.seed))**24*sin(t*24);
  /* what the cat is looking at */
  const T=this.task;foc=T&&(T.o||/yarn|hug/.test(T.k)&&W.obj('yarn')||T.k==='bfly'&&W.obj('bfly')||T.k==='wand'&&W.wand||T.k==='eat'&&W.obj('fish'))||(W.mouse.still<10?W.mouse:null);
  let lx=0,ly=0;if(foc&&!/sleep|pet|groom/.test(s)){const dx=(foc.x-this.x)/z-d.kx*fl,dy=(foc.y-(foc===W.mouse?0:12)-this.y)/z-d.ky,l=Math.hypot(dx,dy)||1;lx=clamp(dx/90,-1,1)*(fl<0?-1:1);ly=clamp(dy/l,-1,1)}lx*=1-stare;ly*=1-stare;
  const kL=1-Math.exp(-dt*8);this.look+=(lx-this.look)*kL;this.nod+=(ly-this.nod)*kL;o.look=/move|sit|loaf|swipe|push|reach|wiggle|pin|box|flop|crouch|eat/.test(s)?max(-1.3,this.look):this.look*.3;o.gx=clamp(this.look*1.3,-1,1)*(fl<0?-1:1);o.gy=this.nod;o.nod=/sit|loaf|box/.test(s)?this.nod*.14:0;if(abs(d.tilt)>1){o.gx*=-1;o.gy*=-1}
  const rt=s==='air'?clamp(Math.atan2(this.vy,abs(this.vx)+420)*.42,-.5,.45):0;this.rot+=(rt-this.rot)*(1-Math.exp(-dt*9));
  c.clearRect(0,0,BOX.w,BOX.h);c.save();c.globalAlpha=1;c.translate(BOX.ox,BOX.oy);
  if(s!=='air'&&s!=='held'&&s!=='box'){c.fillStyle='rgba(10,5,20,.2)';ell(c,0,1.5,44,4);c.fill()}
  c.save();c.scale(fb,1);if(abs(this.rot)>.004){c.translate(0,-34);c.rotate(this.rot);c.translate(0,34)}o.fl=fl;if(abs(fl)<.34)o.fl=fl||.01;o.fb=fb;draw(c,this.g,d,t,o);c.restore();
  const X=d.kx*fl,Y=d.ky;this.fx=this.fx.filter(q=>(q.t+=dt)<1.9);for(const q of this.fx){const u=q.t/1.9,k=q.s*ss(0,.14,u);c.save();c.globalAlpha=1-u**3;c.translate(X+q.x+sin(q.t*4)*4+(q.k==='z'?u*14:0),Y-26-u*40);c.scale(k,k);
   if(q.k==='heart'){c.fillStyle='#ff5d73';c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-12,-3,-6,-11,0,-4);c.bezierCurveTo(6,-11,12,-3,0,6);c.fill()}
   else if(q.k==='z'){c.strokeStyle='#fff';c.lineWidth=2.4;c.lineJoin='round';c.beginPath();c.moveTo(-4,-5);c.lineTo(4,-5);c.lineTo(-4,5);c.lineTo(4,5);c.stroke()}
   else if(q.k==='dizzy'||q.k==='note'){c.fillStyle='#ffd24d';c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,e=i&1?3:7;c.lineTo(cos(a)*e,sin(a)*e)}c.fill()}
   else if(q.k==='food'){c.fillStyle='#fff';c.beginPath();c.roundRect(-16,-14,32,22,10);c.fill();c.beginPath();c.moveTo(-4,7);c.lineTo(0,14);c.lineTo(5,7);c.fill();c.fillStyle='#4d86a8';c.beginPath();c.ellipse(1,-3,8,4.5,0,0,7);c.fill();c.beginPath();c.moveTo(-6,-3);c.lineTo(-12,-8);c.lineTo(-12,2);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(5,-4,1.3,0,7);c.fill()}
   else if(q.k==='bang'){c.fillStyle='#ff5d4a';c.fillRect(-2,-10,4,11);ell(c,0,5,2.4,2.4);c.fill()}
   else{c.fillStyle='#fff';c.beginPath();c.roundRect(-21,-13,42,21,9);c.fill();c.beginPath();c.moveTo(-5,6);c.lineTo(0,14);c.lineTo(6,6);c.fill();c.fillStyle='#2b2036';c.font='700 12px "Baloo 2",sans-serif';c.textAlign='center';c.fillText('Meo!',0,2)}c.restore()}
  c.restore()}
}
/* ---------- world: windows, toys, physics ---------- */
const OB={ball:{r:10,roll:1},mouse:{r:12},yarn:{r:14,roll:1},plant:{r:15,fragile:1},mug:{r:13,fragile:1},fish:{r:14},box:{r:46},bfly:{r:8,fly:1}};
class World{
 constructor(){Object.assign(this,{TS:1.3,w:800,floor:600,S:1,mouse:{x:0,y:0,still:99,shake:0},plats:[],cats:[],objs:[],opt:{follow:true,jump:true,nap:false,act:3},tool:null,wand:{x:0,y:0,vx:0,vy:0}})}
 plat(id){return this.plats.find(p=>p.id===id)}
 pal(c){const z=this.S*c.g.size;let b=null;for(const o of this.cats)if(o!==c&&!o.gone&&!o.leaving&&o.on===c.on&&o.mode!=='follow'&&!/held|air|box|crouch/.test(o.st)&&(!o.task||/^(stroll|aside|groom|ear|knead|stretch|yawn|meow|wave|loaf|flop|tilt|blink|chatter|sniff|roll|belly|spin|hop|sleep|bsleep)$/.test(o.task.k))&&abs(o.x-c.x)<700*z&&(!b||abs(o.x-c.x)<abs(b.x-c.x)))b=o;return b}obj(k){return this.objs.find(o=>o.k===k)}
 spawn(k,x,y){const o={k,...OB[k],x,y,vx:0,vy:0,a:0,va:0,on:undefined,act:0,trail:[],T:Math.random()*9};this.objs.push(o);this.onspawn&&this.onspawn(o);return o}
 drop(o){const i=this.objs.indexOf(o);if(i>=0)this.objs.splice(i,1);this.ondrop&&this.ondrop(o);for(const c of this.cats)if(c.task&&c.task.o===o)c.task=null}
 under(m,c){let b=null;for(const q of this.plats)if(q.y>110*this.S&&m.x>q.x-10&&m.x<q.x+q.w+10&&m.y<q.y+46&&m.y>q.y-160&&c.y-q.y<660&&(!b||abs(m.y-q.y)<abs(m.y-b.y)))b=q;return b}
 edge(c){const z=this.S*c.g.size;let b=null;for(const q of this.plats)for(const s of[-1,1]){if((s<0?q.el:q.er)===false)continue;const e=s<0?q.x:q.x+q.w,at=e+s*29*z;if(q.y<this.floor-108*z&&q.y+q.h>this.floor-62*z&&at>30*z&&at<this.w-30*z&&(!b||abs(at-c.x)<abs(b.at-c.x)))b={id:q.id,side:s,x:e,at}}return b}
 step(dt){const m=this.mouse;m.still+=dt;m.shake*=Math.exp(-dt*2.2);
  this.plats=this.plats.filter(p=>!p.f);this.fplats&&this.fplats();
  const n=this.wand;n.vx+=((m.x-n.x)*90-n.vx*7)*dt;n.vy+=((m.y+74*this.S-n.y)*130-n.vy*8)*dt;n.x+=n.vx*dt;n.y+=n.vy*dt;
  for(const o of[...this.objs])this.phys(o,dt);for(const c of this.cats)c.step(dt,this)}
 phys(o,dt){if(o.fu)return this.fphys(o,dt);o.T+=dt;o.act+=dt;o.wob=(o.wob||0)*Math.exp(-dt*1.5);const S=this.S,r=o.r*S*this.TS;
  if(o.held){o.vx=lerp(o.vx,(this.mouse.x-o.x)/max(dt,.008),.25);o.vy=lerp(o.vy,(this.mouse.y+r-o.y)/max(dt,.008),.25);o.x=this.mouse.x;o.y=this.mouse.y+r;o.on=undefined;o.a*=.85;o.trail.length=0;return}
  if(o.fly){const c=this.cats[0];o.hx=o.hx??o.x;if(o.T>(o.nx||0)){o.nx=o.T+2.5+Math.random()*2.5;o.hx=clamp(o.x+(Math.random()-.5)*480,70,this.w-70);o.hy=this.floor-(60+Math.random()*190)*S;if(c&&Math.random()<.6)o.hx=clamp(c.x+(Math.random()-.5)*220,60,this.w-60)}for(const c of this.cats)if(/reach|air|swipe/.test(c.st)&&abs(c.x-o.x)<60*S&&c.y-o.y<150*S&&c.y-o.y>0){o.hy=o.y-120*S;o.hx=o.x+(o.x<c.x?-90:90)*S}
   const X=o.hx+sin(o.T*1.9)*36,Y=max(40,(o.hy||o.y)+sin(o.T*3.3)*20);o.vx+=((X-o.x)*5-o.vx*2.6)*dt;o.vy+=((Y-o.y)*6-o.vy*2.8)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.a=clamp(o.vx/260,-.5,.5);return}
  if(o.grab){const c=o.grab,z=c.z(this);if(o.carry){const k=1-Math.exp(-dt*20);o.x+=(c.x+c.fl*36*z-o.x)*k;o.y+=(c.y-34*z-o.y)*k;o.a=c.fl<0?.4:-.4;o.vx=o.vy=0;o.on=undefined;if(c.gone||c.st==='held'){o.grab=null;o.carry=0}return}if(c.st!=='hug'&&c.st!=='swipe'){o.grab=null;return}if(c.st==='hug'){const b=abs(sin(c.t*4.4)),sg=c.fl<0?-1:1,tx=c.x+sg*(c.dua?27:6)*z,ty=c.y-((c.dua?52:50)+b*78)*z,k=c.t<.4?1-Math.exp(-dt*12):1;o.x+=(tx-o.x)*k;o.y+=(ty-o.y)*k;o.a+=dt*(4+b*6)*sg;o.vx=o.vy=0;o.on=undefined}return}
  if(o.on===undefined){const y0=o.y;o.vy+=G*.8*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.a+=(o.roll?o.vx/r:o.va)*dt;
   let hit=null,yy;if(o.vy>0){for(const q of this.plats)if(y0<=q.y+3&&o.y>=q.y&&o.x>q.x&&o.x<q.x+q.w){hit=q.id;yy=q.y;break}if(hit==null&&o.y>=this.floor){hit='floor';yy=this.floor}}
   if(hit!=null){o.y=yy;if(o.vy>190&&(o.roll||o.fragile)){o.vy*=o.roll?-.46:-.24;o.vx*=.8;if(o.fragile&&o.vy<-60){this.bang&&this.bang(o)}}else{o.vy=0;o.on=hit==='floor'?null:hit;o.px=hit==='floor'?0:O(this.plat(hit));o.va=0;if(o.fragile&&hit==='floor')o.fell=0}}}
  else{if(o.on!=null){const q=this.plat(o.on);if(!q){o.on=undefined;o.va=2;return}o.x+=O(q)-o.px;o.px=O(q);o.y=q.y;if(o.x<q.x-3||o.x>q.x+q.w+3){o.on=undefined;o.vy=0;o.va=(o.x<q.x?-1:1)*5;return}}else o.y=this.floor;
   o.x+=o.vx*dt;o.vx*=Math.exp(-dt*(o.roll?.85:7));if(abs(o.vx)<5)o.vx=0;if(o.roll)o.a+=o.vx*dt/r;else{const t=Math.round(o.a/(PI/2))*(PI/2),u=abs(t%PI)>.1?t:Math.round(o.a/(2*PI))*2*PI;o.a+=((o.fragile&&o.fell!=null?t:u)-o.a)*min(1,dt*9)}
   if(o.fell!=null){o.fell+=dt;if(o.fell>9&&o.home){const q=this.plat(o.home[0]);if(q){o.x=q.x+q.w*o.home[1];o.y=q.y;o.on=q.id;o.px=O(q);o.a=0;o.fell=null;o.pop=1}else{o.a=0;o.fell=null;o.pop=1}}}}
  this.collide&&this.collide(o,r);if(o.x<r){o.x=r;o.vx=abs(o.vx)*.6}if(o.x>this.w-r){o.x=this.w-r;o.vx=-abs(o.vx)*.6}
  if(o.roll){const L=o.trail,q=L[L.length-1];if(!q||Math.hypot(q.x-o.x,q.y-o.y)>9){L.push({x:o.x,y:o.y});if(L.length>80)L.shift()}
   for(const p of L){let g=this.floor;for(const q of this.plats)if(p.x>q.x&&p.x<q.x+q.w&&q.y>=p.y-3&&q.y<g)g=q.y;if(p.y<g-1)p.y=min(g,p.y+(p.v=(p.v||0)+900*dt)*dt);else p.v=0}}}
 }
function portrait(c,g,pose='sit',o={}){draw(c,g,POSE[pose],1,{swish:0,...o})}
root.MeoEngine={DUR,OB,G,O,Cat,World,BREEDS:B,GROUPS,TRICKS,genome,portrait,BOX,POSE,NAMES};
})(typeof self!=='undefined'?self:globalThis);
