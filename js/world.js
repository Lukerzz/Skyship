'use strict';
/* ---------- flags: everything that has ever happened, as names. Two players' worlds merge by simply joining both lists ---------- */
const FLAGS=[],FIX={},REW={};
function reg(f,give){if(f&&!(f in FIX)){FIX[f]=FLAGS.length;FLAGS.push(f)}if(give)REW[f]=(REW[f]||[]).concat(give);return f}
/* ---------- objects ---------- */
const OK={C:'chest',H:'hchest',t:'torch',u:'utorch',c:'conduit',f:'mill',B:'block',L:'lever',h:'pot',l:'lamp',b:'bramble',i:'ice',O:'boulder',G:'gate',v:'tgate',D:'lock',X:'xlock',p:'plate',A:'altar',Z:'bell',w:'way',V:'orb',s:'blade',S:'blade',g:'fire','1':'rib','2':'rib','3':'rib',x:'grave',F:'rod',y:'mend',r:'rbridge',N:'npc',Y:'story',Q:'trial'};
const SOLID={chest:1,torch:1,utorch:1,conduit:1,mill:1,block:1,lever:1,pot:1,lamp:1,bramble:1,ice:1,boulder:1,gate:1,tgate:1,lock:1,xlock:1,altar:1,bell:1,way:1,orb:1,rib:1,grave:1,rod:1,mend:1,npc:1,tree:1,rock:1,bush:1,trial:1,story:0,dun:1};
const KEEP={chest:1,hchest:1,bramble:1,ice:1,boulder:1,orb:1,altar:1,rbridge:1,bell:1};
class Area{constructor(id,w,h){this.id=id;this.w=w;this.h=h;this.t=new Uint8Array(w*h);this.blk=new Uint8Array(w*h);this.at=new Map();this.zones={};this.tmp=new Map();this.ch=new Map();this.sky=id==='sky'}
  T(x,y){return x<0||y<0||x>=this.w||y>=this.h?(this.sky?SKY:WALL):this.t[y*this.w+x]}
  free(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h&&WALK[this.t[y*this.w+x]]&&!this.blk[y*this.w+x]}
  put(o){const i=o.ty*this.w+o.tx;if(o.sol){this.blk[i]=1;this.at.set(i,o)}}
  lift(o){const i=o.ty*this.w+o.tx;if(this.at.get(i)===o){this.at.delete(i);this.blk[i]=0}}
  obj(x,y){return this.at.get(y*this.w+x)}}
const AREAS={};let nOre=0,nOrb=0;
function mkObj(ar,z,k,tx,ty,c,x={}){const o={k,c,tx,ty,x:tx*TS+8,y:ty*TS+8,ox:tx,oy:ty,s:0,z,sol:!!SOLID[k],i:z.objs.length,...x};z.objs.push(o);
  if(KEEP[k]&&!o.f){z.cnt[c]=(z.cnt[c]||0)+1;o.f=reg('o.'+z.id+'.'+c+z.cnt[c])}
  if(o.sol)ar.put(o);return o}
const content=c=>{if(c==='ore'){c='ore.'+(++nOre)}if(/^(ore\.|i\.|rel\.)/.test(c))reg(c);return c};
/* turn one drawn map into tiles and objects */
function place(ar,z,rows,x0,y0,d,o2){const n={},nx=(k,l)=>{n[k]=(n[k]||0)+1;return l&&l[n[k]-1]};
  rows.forEach((r,j)=>[...r].forEach((c,i)=>{const tx=x0+i,ty=y0+j,ix=ty*ar.w+tx,O=(k,x)=>mkObj(ar,z,k,tx,ty,c,x);if(c===' ')return;
    let t=o2.floor;if(c==='#')t=WALL;else if(c==='~')t=WATER;else if(c==='^')t=LAVA;else if(c==='_'||c==='r')t=o2.pit;else if(c===',')t=PATH;else if(c==='=')t=WOOD;ar.t[ix]=t;
    if('.#~^_,='.includes(c))return;
    if(c==='%')return void z.deco.push([tx*TS+8,ty*TS+14,1]);
    if(c==='W')return void O('house',{v:d.hs??((tx*7+ty)%4),sol:false,...(()=>{for(let a=-1;a<2;a++)for(let b=-1;b<1;b++)ar.blk[(ty+b)*ar.w+tx+a]=1;if(d.hs===8)for(const a of[-1,1])ar.blk[(ty-1)*ar.w+tx+a]=1;return{}})()});
    if(c==='<')return void O('exit');
    if('eEM*'.includes(c)){const k=c==='*'?o2.boss:nx('en',d.en)||(c==='e'?o2.e:c==='E'?o2.E:o2.M||'golem');z.sp.push({i:z.sp.length,k,x:tx*TS+8,y:ty*TS+8,camp:d.camp,boss:c==='*'});return}
    if(c==='Z'&&d.Z)return void(()=>{const o=O('dun',{to:d.Z});for(const a of[-2,-1,1,2])ar.blk[ty*ar.w+tx+a]=1;for(const a of[-2,-1,0,1,2])ar.blk[(ty-1)*ar.w+tx+a]=1})();
    if(c==='C'){const o=O('chest');let h=nx('C',d.C)||'c10';if(h==='k')h=reg('k.'+z.dun+'.'+z.r);else if(h==='bk')h=reg('bk.'+z.dun);REW[o.f]=[content(h)];return}
    if(c==='H'){const o=O('hchest',{sol:false,camp:d.camp});let h=d.H||'c30';if(h==='k'){h=reg('k.'+z.dun+'.'+z.r)}else if(h==='bk')h=reg('bk.'+z.dun);REW[o.f]=[content(h)];return}
    if(c==='A')return void O('altar',{pow:d.A});
    if(c==='V'){const o=O('orb');REW[o.f]=[reg('orb.'+(++nOrb))];return}
    if(c==='Z')return void O('bell',{n:DUN[z.dun].bell});
    if(c==='D')return void O('lock',{f:reg('lk.'+z.dun+'.'+z.r)});
    if(c==='N')return void O('npc',{id:nx('N',d.N)});
    if(c==='Q')return void O('trial',{to:d.Q});
    if(c==='w')return void O('way');
    if(c==='y'){const f=reg(nx('y',d.y));return void O('mend',{f,m:f==='mend.tree'?'tree0':'lens'})}
    if(c==='s'||c==='S')return void O('blade',{sol:false,v:c==='S'?1:0,d:(tx+ty)%2?1:-1,sp:c==='S'?118:128});
    if(c==='G'&&d.gate)return void O('gate',{need:d.gate});
    if(c==='c'&&d.Q)return void O('conduit',{f:reg('o.'+z.id+'.cg')});
    if('123'.includes(c))return void O('rib',{n:+c});
    O(OK[c],d.sf?{sf:d.sf,grp:d.sol}:{})}))}
/* ---------- islands ---------- */
function genIsland(ar,s,seed){const R=RNG(seed*7919+13),z=ar.zones[s.id]={id:s.id,isl:s,objs:[],sp:[],cnt:{},deco:[],x0:s.x-s.r-4,y0:s.y-s.r-4,w:s.r*2+9,h:s.r*2+9,ar,dead:new Set()};
  const W=z.w,H=z.h,ed=[],ph=R()*9;for(let i=0;i<32;i++)ed.push(R.r(.8,1.02));const rsv=new Uint8Array(W*H),L=(x,y)=>(y-z.y0)*W+x-z.x0,A=(x,y)=>y*ar.w+x;const off=R.i(0,250);
  const inB=(x,y)=>x>=z.x0&&y>=z.y0&&x<z.x0+W&&y<z.y0+H&&x>1&&y>1&&x<ar.w-2&&y<ar.h-2;
  const wet=s.lava?LAVA:WATER;
  for(let y=z.y0;y<z.y0+H;y++)for(let x=z.x0;x<z.x0+W;x++){if(!inB(x,y))continue;const dx=x-s.x,dy=(y-s.y)*1.08,a=(Math.atan2(dy,dx)/TAU+1)%1*32,i=a|0,e=lerp(ed[i],ed[(i+1)%32],a-i),d=hyp(dx,dy)/s.r+(noise(x*7+off,y*7)-.5)*.16;
    if(d<e){let t=s.g;if(!s.crumb){const n=noise(x*4+off,y*4+off);if(s.lake?d<.5:(d<.72&&n>1-(s.ponds||0)))t=wet;else if(s.g===GRASS&&d>e-.12)t=noise(x*9,y*9+off)>.5?SAND:GRASS;else if(s.g===ASH&&n<.3)t=SAND;else if(s.g===PATH)t=n>.52?GRASS:PATH}ar.t[A(x,y)]=t}}
  const tg=[];
  for(const[dx,dy,rows,d={}]of s.st){const w=Math.max(...rows.map(r=>r.length)),x0=s.x+dx-(w>>1),y0=s.y+dy-(rows.length>>1);
    for(let j=-2;j<=rows.length;j++)for(let i=-1;i<=w;i++){const x=x0+i,y=y0+j;if(!inB(x,y))continue;if(ar.t[A(x,y)]===SKY||ar.t[A(x,y)]===wet)ar.t[A(x,y)]=s.g===PATH?GRASS:s.g;rsv[L(x,y)]=Math.max(rsv[L(x,y)],1);if(j>=0&&j<rows.length&&i>=0&&i<w&&(rows[j][i]||' ')!==' ')rsv[L(x,y)]=2}
    place(ar,z,rows,x0,y0,d,{floor:s.g===PATH?STONE:s.g,pit:PIT,e:s.e,E:s.E,M:'golem'});
    let best=null;rows.forEach((r,j)=>[...r].forEach((c,i)=>{if('CHZQNwyeEMgF1xc'.includes(c)&&(!best||'Zw'.includes(c)))best=[x0+i,y0+j,c]}));if(best)tg.push(best)}
  const hubT=tg.find(t=>t[2]==='w')||tg.find(t=>t[2]==='N')||tg[0]||[s.x,s.y];const hub=[hubT[0],hubT[1]+1];z.hub=hub;if(ar.t[A(...hub)]===SKY)ar.t[A(...hub)]=s.g;
  /* roads: cheapest route from the middle to every place, bridging water and gaps */
  const N=W*H,dist=new Float64Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),bk=Array.from({length:1},()=>[]);const h0=L(...hub);dist[h0]=0;
  const heap=[[0,h0]];const push=v=>{heap.push(v);let i=heap.length-1;while(i&&heap[(i-1)>>1][0]>heap[i][0]){const j=(i-1)>>1;[heap[i],heap[j]]=[heap[j],heap[i]];i=j}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let a=i*2+1;if(a>=heap.length)break;if(a+1<heap.length&&heap[a+1][0]<heap[a][0])a++;if(heap[a][0]>=heap[i][0])break;[heap[i],heap[a]]=[heap[a],heap[i]];i=a}}return t};
  while(heap.length){const[d,i]=pop();if(d>dist[i])continue;const x=i%W+z.x0,y=(i/W|0)+z.y0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(!inB(X,Y))continue;const j=L(X,Y),t=ar.t[A(X,Y)],o=ar.obj(X,Y);let c=1+noise(X*11,Y*11)*2;if(ar.blk[A(X,Y)]&&!o)c=1e6;else if(o){c=['bramble','ice','boulder','gate','conduit'].includes(o.k)?2:900}else if(t===WALL)c=1e6;else if(rsv[j]===2&&(t===WATER||t===LAVA||t===PIT))c=300;else if(t===WATER||t===LAVA)c=7;else if(t===SKY)c=16;else if(t===PATH&&s.g!==PATH)c=.5;
    if(d+c<dist[j]){dist[j]=d+c;prev[j]=i;push([d+c,j])}}}
  for(const[tx,ty]of tg){let i=L(tx,ty),g=0;while(i>=0&&g++<400){const x=i%W+z.x0,y=(i/W|0)+z.y0;if(rsv[i]===2&&ar.t[A(x,y)]===s.g&&!ar.obj(x,y)&&s.g!==PATH)ar.t[A(x,y)]=PATH;if(rsv[i]!==2){const t=ar.t[A(x,y)];ar.t[A(x,y)]=(t===WATER||t===LAVA||t===SKY||t===WOOD)?WOOD:PATH;rsv[i]=3}i=prev[i]}}
  /* plants, rocks and wandering foes */
  const gT=s.g===PATH?GRASS:s.g,dens=s.trees??(s.crumb?.08:s.town?.05:.13);
  for(let y=z.y0+1;y<z.y0+H-1;y++)for(let x=z.x0+1;x<z.x0+W-1;x++){if(!inB(x,y))continue;const i=A(x,y),t=ar.t[i];if(rsv[L(x,y)]||!WALK[t]||t===PATH||t===WOOD)continue;const n=noise(x*8+off,y*8+99),r=R();
    if((x+y)%2===0&&n>1-dens*1.9&&r<.72&&(x-hub[0])**2+(y-hub[1])**2>9)mkObj(ar,z,'tree',x,y,'',{g:t===SAND&&s.g!==SAND?SAND:gT,v:R()<.3?1:0});
    else if(r<.018)mkObj(ar,z,'rock',x,y,'',{g:gT,v:R.i(0,1)});else if(r<.04)mkObj(ar,z,'bush',x,y,'',{g:gT});else if(r<.24)z.deco.push([x*TS+R.i(3,12),y*TS+R.i(6,14),R()<.62?0:R()<.6?1:gT===PUFF||gT===FOREST?3:2,gT])}
  const seen=new Uint8Array(N),q=[hub];seen[h0]=1;while(q.length){const[x,y]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(inB(x+a,y+b)&&!seen[L(x+a,y+b)]&&ar.free(x+a,y+b)){seen[L(x+a,y+b)]=1;q.push([x+a,y+b])}}z.seen=seen;
  z.reach=(x,y)=>inB(x,y)&&!!seen[L(x,y)];
  if(!s.town&&!s.crumb&&s.id!=='clock'){let n=Math.round(s.r*.36),g=0;while(n>0&&g++<400){const x=R.i(z.x0,z.x0+W-1),y=R.i(z.y0,z.y0+H-1);if(!z.reach(x,y)||rsv[L(x,y)]||hyp(x-hub[0],y-hub[1])<(s.id==='haven'?13:9))continue;z.sp.push({i:z.sp.length,k:R()<.74?s.e:s.E,x:x*TS+8,y:y*TS+8,wild:1});n--}}
  const used=new Set();
  for(const[k,f,dx,dy]of s.sc){reg(f);let b=null,bd=1e9;for(let y=z.y0;y<z.y0+H;y++)for(let x=z.x0;x<z.x0+W;x++)if(z.reach(x,y)&&rsv[L(x,y)]!==2&&!used.has(x+','+y)&&ar.t[A(x,y)]!==WOOD){const d=hyp(x-s.x-dx,y-s.y-dy);if(d<bd){bd=d;b=[x,y]}}if(b){used.add(b+'');mkObj(ar,z,'pick',b[0],b[1],'',{f,p:k,sol:false})}}
  /* where a ship waits */
  let bd=1e9;for(let y=z.y0-2;y<z.y0+H+4;y++)for(let x=z.x0-2;x<z.x0+W+2;x++){if(ar.T(x,y)!==SKY)continue;let ok=1;for(let a=-2;a<3&&ok;a++)for(let b=-2;b<3;b++)if(ar.T(x+a,y+b)!==SKY){ok=0;break}if(!ok)continue;let near=0;for(let a=-4;a<5&&!near;a++)for(let b=-4;b<5;b++)if(z.reach(x+a,y+b)){near=1;break}if(!near)continue;const d=hyp(x-hub[0],y-hub[1])-(y>hub[1]?3:0);if(d<bd){bd=d;z.dock=[x*TS+8,y*TS+8]}}
  return z}
function buildWorld(){const sky=AREAS.sky=new Area('sky',WW,WH);sky.name='Sky';ISL.forEach((s,i)=>{if(!s.crumb)reg('v.'+s.id);reg('w.'+s.id);genIsland(sky,s,i+1);for(const st of s.st)if(st[3]?.camp)reg(st[3].camp)});
  for(const d in DUN){const D=DUN[d],gw=Math.max(...D.grid.map(r=>r.length)),ar=AREAS[d]=new Area(d,gw*17,D.grid.length*11);ar.t.fill(WALL);ar.pal=D.pal;ar.name=D.name;ar.void=new Set();ar.dun=D;
    D.grid.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='.')return;const rm=D.rooms[c],z=ar.zones[c]={id:d+':'+c,r:c,dun:d,ar,rm,objs:[],sp:[],cnt:{},deco:[],x0:i*17,y0:j*11,w:17,h:11,dead:new Set(),tg:0,f:reg('r.'+d+'.'+c)};
      place(ar,z,rm.m,z.x0,z.y0,{...rm},{floor:STONE,pit:PIT,e:rm.e||D.e,E:D.E,M:D.M,boss:D.boss});
      if(rm.sol)for(const o of z.objs)if(o.k==='gate')o.need=z.f;
      for(const o of z.objs)if(o.k==='exit')ar.start=[o.x,o.y-14]}))}
  for(const f of['p.stop','p.flame','p.frost','p.gale','p.spark','p.rewind','bell.1','bell.2','bell.3','bell.4','vex.1','race.1','whale.1','i.fish','obs.on','lamp.on','m.memory','m.pre','m.rest','m.end','ship.gun','ship.hull','ship.fan','shop.bag','shop.h','shop.box'])reg(f);
  for(let i=1;i<5;i++)REW['bell.'+i]=['heart'];
  for(const id in NPC)for(const t of NPC[id].talk){if(typeof t[2]==='string'&&t[2])reg(t[2]);const g=t[3]?.give;if(g&&t[2])REW[t[2]]=g.map(content);if(t[3]?.race){reg(t[3].race.f);REW[t[3].race.f]=t[3].race.give}}}
const zoneAt=(ar,x,y)=>{const tx=x/TS|0,ty=y/TS|0;if(!ar.sky){for(const k in ar.zones){const z=ar.zones[k];if(tx>=z.x0&&ty>=z.y0&&tx<z.x0+17&&ty<z.y0+11)return z}return null}
  let b=null,bd=1e9;for(const s of ISL){const d=hyp(tx-s.x,ty-s.y)-s.r;if(d<bd){bd=d;b=s}}return bd<5?ar.zones[b.id]:null};

/* ---------- painting the ground, one 256-pixel square at a time ---------- */
const GP={[GRASS]:['#3f8a48','#57a34c','#74bb52','#95cf60'],[PATH]:['#a8824e','#c29a5e','#d6b374','#e6ca90'],[SAND]:['#c8a062','#dcb974','#eccd8a','#f6dfa4'],[SNOW]:['#a8c4dc','#cadeee','#e4f0f8','#ffffff'],[ASH]:['#4a3a44','#5f4a50','#735a5a','#8a6c64'],[STONE]:['#6a6a80','#80809a','#9494ac','#aaaac0'],[FOREST]:['#2a6650','#367a56','#478f5c','#5fa566'],[VIO]:['#54407c','#684f94','#7e62ac','#9a7cc4'],[PUFF]:['#8a5a78','#a26e88','#b98498','#d09eac'],[WOOD]:['#7a5236','#96683f','#b07f4c','#c69960']};
const PALS={root:{f:['#4a4038','#5a4e42','#6a5c4c','#7a6c58'],w:['#33402e','#46583a','#5b7048','#7a9058'],fr:['#2c2822','#403a30','#544a3c'],a:'#8ff0b0'},fire:{f:['#4a3438','#5c4040','#6e4e48','#805c52'],w:['#5a2c2c','#7a3c34','#96503e','#b8704e'],fr:['#331c20','#4a2828','#60362e'],a:'#ff9a4c'},ice:{f:['#7f9cbc','#94b2cf','#aac6de','#c2d9ea'],w:['#4a6a94','#6488b2','#82a8cc','#b4d4ea'],fr:['#35507a','#48688f','#5f82a8'],a:'#7fdcff'},storm:{f:['#4a4468','#5a5480','#6b6494','#8078aa'],w:['#3a2f60','#50427e','#695a9c','#9080c0'],fr:['#261f44','#382e5a','#4a3e70'],a:'#c79bff'},time:{f:['#8a7450','#a08862','#b59d76','#cab48c'],w:['#3f3a62','#544e7e','#6d669a','#9a90c0'],fr:['#2a2646','#3b365c','#4e4874'],a:'#ffd76b'}};
const RGB={};const rgb=h=>RGB[h]||(RGB[h]=hex(h));
function paintChunk(ar,cx,cy){const c=cv(256,256),im=c.g.createImageData(256,256),D=im.data,pal=PALS[ar.pal]||null,W=ar.w,T=(x,y)=>ar.T(x,y),sky=ar.sky;let any=false;
  const X0=cx*256,Y0=cy*256;const near=ISL.length&&sky?ISL.filter(s=>Math.abs(s.x*16-X0-128)<s.r*16+220&&Math.abs(s.y*16-Y0-128)<s.r*16+260):null;if(sky&&!near.length)return null;
  const rockC=s=>({[SNOW]:['#5f7a9a','#7f9cba','#a4bed6'],[ASH]:['#33262e','#4a3438','#644844'],[VIO]:['#33285a','#4a3a78','#645094'],[SAND]:['#8a6440','#a87e50','#c49a66'],[STONE]:['#44445a','#5c5c76','#767692'],[PUFF]:['#5a3a58','#75506e','#906884']}[s]||['#5a4436','#77593f','#94734e']).map(rgb);
  const isl=sky?near[0]:null;const rc=sky?rockC(isl.g):null,walls=sky?{[SNOW]:PALS.ice,[ASH]:PALS.fire,[VIO]:PALS.storm,[SAND]:PALS.time,[STONE]:PALS.time}[isl.g]||PALS.root:pal;
  for(let py=0;py<256;py++)for(let px=0;px<256;px++){const wx=X0+px,wy=Y0+py,n1=noise(wx*2+17,wy*2+5),n2=noise(wx*5+90,wy*5+44),bx=(BAYER[((wy&3)<<2)|(wx&3)]);let gx=wx>>4,gy=wy>>4,t0=T(gx,gy),t;
    const j=(py*256+px)*4;let k=null,sh=0;
    if(t0===WALL||(!sky&&t0!==WATER&&t0!==LAVA))t=t0;else{const sx=wx+((n1-.5)*13|0),sy=wy+((noise(wx*2+120,wy*2+61)-.5)*13|0);t=T(sx>>4,sy>>4);if(t===WALL)t=t0===SKY?SKY:t0===WALL?WALL:t0;if(t===WOOD&&t0!==WOOD||t0===WOOD)t=t0;gx=sx>>4;gy=sy>>4;
      if(t===SKY){let d=0;for(let q=2;q<58;q+=2){const u=T(sx>>4,(sy-q)>>4);if(u!==SKY){d=q;break}}if(!d)continue;const len=20+noise(wx*3+7,11)*46;if(d>len)continue;const col=noise(wx*9,wy*1.4+30),v=col*.7+(1-d/len)*.5+bx*.12;k=rc[v>.78?2:v>.5?1:0];if(d<4)k=[k[0]*.6,k[1]*.6,k[2]*.6];sh=d/len>.75?.75:1;D[j]=k[0]*sh;D[j+1]=k[1]*sh;D[j+2]=k[2]*(sh*.9+.1);D[j+3]=255;any=true;continue}
      const up=T(sx>>4,(sy-3)>>4),dn=T(sx>>4,(sy+3)>>4);if(up===SKY)sh=22;if(dn===SKY)sh=-34;if(t===WATER||t===LAVA){if(up!==t&&up!==WOOD&&up!==SKY)sh=-60;else if(T(sx>>4,(sy-6)>>4)!==t)sh=26}}
    if(t===WATER){const w=Math.sin(wy*.42+n1*9+wx*.05)*.5+n2*.6;k=rgb(w>.72?'#8fe0f0':w>.3?'#4fb4dc':w>-.1?'#3c98cc':'#3286bc');if(sh===-60)k=rgb('#2a5f86')}
    else if(t===LAVA){const w=n2*.7+n1*.6+bx*.1;k=rgb(w>.92?'#fff0a0':w>.74?'#ffc24a':w>.5?'#ff8a30':'#e0502a');if(sh===-60)k=rgb('#6a2420')}
    else if(t===WALL){const lx=wx&15,ly=wy&15,below=T(wx>>4,(wy>>4)+1),fr=below!==WALL;if(fr&&ly>5){const row=(ly-6)/5|0,bk=((wx+row*4)%8===0)||(ly-6)%5===4;k=rgb(walls.fr[bk?0:n2>.5?2:1]);if(ly===6)k=rgb(walls.fr[0])}else{const v=n2*.8+n1*.4+bx*.12;k=rgb(walls.w[v>.86?3:v>.6?2:v>.36?1:0]);const e=(T((wx-2)>>4,wy>>4)!==WALL)||(T((wx+2)>>4,wy>>4)!==WALL)||(T(wx>>4,(wy-2)>>4)!==WALL)||(fr&&ly>3);if(e)k=rgb(walls.w[3])}}
    else if(t===PIT){const u=T(wx>>4,(wy>>4)-1);if(u!==PIT&&(wy&15)<9){k=rgb(walls.fr[(wy&15)<2?2:(wx&7)===0?0:1])}else{const v=n1*.5+bx*.2;k=sky||v<.35?[14,10,24]:[22,16,36]}}
    else if(t===WOOD){const v=(wy%5===4)?0:((wx*3+((wy/5|0)*37))%29===0)?0:n2>.6?3:n2>.35?2:1;k=rgb(GP[WOOD][v]);if((wx&15)===1||(wx&15)===14)k=rgb(GP[WOOD][Math.max(0,v-1)])}
    else if(!sky||t===STONE){const lx=wx&15,ly=wy&15,P=pal?pal.f:GP[STONE],alt=((wx>>4)+(wy>>4))&1;let v=n2*.5+n1*.55+(alt?.07:0)+bx*.1;let q=v>.88?3:v>.58?2:1;if(lx===0||ly===0)q=0;if(lx===1&&ly>0||ly===1&&lx>0)q=Math.min(3,q+1);k=rgb(P[q]);if(T(wx>>4,(wy>>4)-1)===WALL&&ly<5)sh=-26+ly*3}
    else{const P=GP[t]||GP[1];let v=n1*.75+n2*.35+bx*.16;let q=v>.86?3:v>.58?2:v>.3?1:0;if(t===GRASS||t===FOREST){const g=(wx*7+wy*13+(n1*40|0))%23;if(g===0)q=Math.min(3,q+1);else if(g===1)q=Math.max(0,q-1)}else if(t===PATH&&((wx*5+wy*11)%37===0))q=0;k=rgb(P[q]);const u=T(gx,((wy+((noise(wx*2+120,wy*2+61)-.5)*13|0))-2)>>4);if(t===PATH&&u!==PATH&&u!==WOOD&&u!==WALL)sh=-20}
    D[j]=clamp(k[0]+sh,0,255);D[j+1]=clamp(k[1]+sh,0,255);D[j+2]=clamp(k[2]+sh,0,255);D[j+3]=255;any=true}
  if(!any)return null;c.g.putImageData(im,0,0);
  for(const k in ar.zones){const z=ar.zones[k];if((z.x0+z.w)*16<X0||z.x0*16>X0+256||(z.y0+z.h)*16<Y0||z.y0*16>Y0+256)continue;for(const[x,y,v,g]of z.deco)if(x>X0-10&&x<X0+266&&y>Y0-10&&y<Y0+276){const s=decoS(g||1,v);c.g.drawImage(s,(x-X0-7)|0,(y-Y0-12)|0)}}
  return c}
function chunk(ar,cx,cy){const k=cx+','+cy;let c=ar.ch.get(k);if(c===undefined){if(chunk.budget<=0)return null;chunk.budget--;c=paintChunk(ar,cx,cy);ar.ch.set(k,c);if(ar.ch.size>90)ar.ch.delete(ar.ch.keys().next().value)}else{ar.ch.delete(k);ar.ch.set(k,c)}return c}chunk.budget=2;
