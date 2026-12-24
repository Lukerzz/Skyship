'use strict';
/* ---------- saving ---------- three slots, in this browser and (when signed in to Claude) in the player's private cloud space */
const Save={set:{mus:.6,sfx:.7,swapAB:false,shake:true,easy:false},slots:[null,null,null],cur:-1,db:null,
  load(){try{Object.assign(this.set,JSON.parse(localStorage.getItem('skyship.set')||'{}'))}catch{}for(let i=0;i<3;i++)try{this.slots[i]=this.ok(JSON.parse(localStorage.getItem('skyship.'+i)||'null'))}catch{}},
  ok(s){return s&&s.v===1&&s.P&&Array.isArray(s.F)?s:null},
  async cloud(){try{if(!window.claude?.use)return;const[db,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;const col=db.collection('data/users/'+id),q=await col.get();this.db=db;this.uid=id;
      q.docs.forEach(d=>{const m=/^slot([0-2])$/.exec(d.id);if(!m)return;const s=(()=>{try{return this.ok(JSON.parse(d.data().j))}catch{return null}})(),l=this.slots[+m[1]];if(s&&(!l||s.t>l.t)&&this.cur!==+m[1]){this.slots[+m[1]]=s;this.local(+m[1])}});
      UI.refresh('title')}catch(e){console.warn('cloud save off',e)}},
  local(i){try{localStorage.setItem('skyship.'+i,JSON.stringify(this.slots[i]))}catch{}},
  push(i){if(!this.db||this.busy)return;const now=Date.now();if(now-(this.lastPush||0)<20000)return;this.lastPush=now;this.busy=1;this.db.doc('data/users/'+this.uid+'/slot'+i).set({j:JSON.stringify(this.slots[i])}).catch(()=>{}).finally(()=>this.busy=0)},
  sets(){try{localStorage.setItem('skyship.set',JSON.stringify(this.set))}catch{}},
  now(force){if(this.cur<0||!G.on)return;const s=G.snap();if(Net.on&&!Net.host){const o=this.slots[this.cur];if(!o)return;s.F=o.F;s.C=o.C;s.pos=o.pos;s.ship=o.ship;s.tod=o.tod}
    this.slots[this.cur]=s;this.local(this.cur);if(force)this.lastPush=0;this.push(this.cur)},
  del(i){this.slots[i]=null;try{localStorage.removeItem('skyship.'+i)}catch{}if(this.db)this.db.doc('data/users/'+this.uid+'/slot'+i).delete().catch(()=>{})}};
const newP=()=>({n:'Wren',coat:0,skin:1,hair:0,style:0,hp:6,mhp:6,mp:60,mmp:60,coins:0,w:'courier',ws:[],charm:'',charms:[],tr:0,tb:0,bag:3,edge:0,sh:0,msh:0,coats:[0,1,2,3,4,5],pows:[],pow:'',fish:0,kills:0,falls:0});

/* ---------- the game ---------- */
const G={on:false,area:null,zone:null,p:null,P:null,F:new Set(),C:{},foes:[],shots:[],fx:[],drops:[],tel:[],echo:null,t:0,stops:[],slow:0,tod:.3,ship:null,sail:false,trail:[],camx:0,camy:0,shake:0,cut:null,race:null,play:0,fade:0,nid:1,dead:0,rewT:0,
  has(f){return this.F.has(f)},pw(k){return this.F.has('p.'+k)||this.P.pows.includes(k)},powers(){return POW.filter(k=>this.pw(k))},
  cnt(p){let n=0;for(const f of this.F)if(f.startsWith(p))n++;return n},
  num(p){if(p==='hen'||p==='post'||p==='cot'||p==='cub'||p==='cog'||p==='cap'||p==='bty'||p==='rel')p+='.';return this.cnt(p)},
  cond(c){if(!c)return true;for(const t of c.split(' ')){if(!t)continue;const m=/^(.+)>=(\d+)$/.exec(t);if(m){if(this.num(m[1])<+m[2])return false}else if(t[0]==='!'?this.has2(t.slice(1)):!this.has2(t))return false}return true},
  has2(f){return f.startsWith('p.')?this.pw(f.slice(2)):this.F.has(f)},
  txt(s){return s.replace(/\{n\}/g,this.P.n).replace(/\{#([^}]+)\}/g,(_,k)=>this.num(k))},
  flag(f,quiet){if(!f||this.F.has(f)||!(f in FIX))return;this.F.add(f);const r=REW[f];if(r&&!quiet)for(const g of r)give(g);if(!quiet)onFlag(f)},
  snap(){const p=this.p,P={...this.P,hp:Math.max(2,p.hp),mp:p.mp};const s=this.safePos;return{v:1,t:Date.now(),P,F:[...this.F],C:this.C,pos:s,ship:{x:this.ship.x,y:this.ship.y},tod:this.tod,play:this.play|0}},
  start(s,slot){Save.cur=slot;this.P={...newP(),...s.P};this.F=new Set((s.F||[]).filter(f=>f in FIX));/* anyone who opened a key chest owns its key, even if it was opened in a version that forgot to hand it over */for(const f of[...this.F])for(const c of REW[f]||[])if(/^b?k\./.test(c))this.F.add(c);this.C=s.C||{};this.tod=s.tod??.3;this.play=s.play||0;const h=AREAS.sky.zones.haven;
    this.p={x:0,y:0,f:0,a:Math.PI/2,hp:this.P.hp,mp:this.P.mp,vx:0,vy:0,inv:0,walk:0,sw:0,cmb:0,dash:0,dcd:0,cast:0,kx:0,ky:0,safe:null,hist:[]};
    this.ship={x:s.ship?.x||h.dock[0],y:s.ship?.y||h.dock[1],vx:0,vy:0,a:-Math.PI/2,hp:20,inv:0,cd:0};this.sail=false;this.on=true;this.foes=[];this.stops=[];this.dead=0;this.race=null;this.echo=null;this.trail=[];
    for(const a in AREAS)resetArea(AREAS[a],true);
    const g=AREAS.sky.zones.haven.objs.find(o=>o.id==='gran');this.home=['sky',g.x+20,g.y+22];
    const q=s.pos||this.home;this.safePos=q;this.warp(q[0],q[1],q[2],true);if(!this.pw(this.P.pow))this.P.pow=this.powers()[0]||'';hudSync(true)},
  warp(a,x,y,quick){const go=()=>{const ch=!this.area||this.area.id!==a;if(ch&&this.area){resetArea(this.area)}if(ch&&!AREAS[a].sky)resetArea(AREAS[a]);for(const k in AREAS)for(const q in AREAS[k].zones)if(AREAS[k].zones[q].sealed)seal(AREAS[k].zones[q],false);this.area=AREAS[a];const p=this.p;if(!this.area.sky)this.sail=false;p.x=x;p.y=y;p.vx=p.vy=p.kx=p.ky=0;p.dash=0;this.foes=[];this.shots=[];this.drops=[];this.tel=[];this.echo=null;this.trail=[];this.zone=null;p.safe=[x,y];this.safePos=[a,x,y];
      if(a==='sky'&&!AREAS.sky.free(x/TS|0,y/TS|0)){const q=nearFree(AREAS.sky,x,y);if(q){p.x=q[0];p.y=q[1];p.safe=q}}
      this.camx=p.x;this.camy=p.y;this.snapCam=1;chunk.budget=12;if(ch&&!AREAS[a].sky&&!quick){UI.banner(AREAS[a].name,AREAS[a].dun.sub||'')}Snd.music(AREAS[a].sky?this.mus||0:AREAS[a].dun.mus)};
    if(quick)go();else{this.fade=1;this.fadeGo=go}},
  flash(x,y,t,c='#fff'){this.fx.push({k:'txt',x,y,t:0,l:.9,s:t,c})}};
function nearFree(ar,x,y){const tx=x/TS|0,ty=y/TS|0;for(let r=0;r<14;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.max(Math.abs(a),Math.abs(b))===r&&ar.free(tx+a,ty+b)){const z=zoneAt(ar,(tx+a)*TS,(ty+b)*TS);if(!z||!z.reach||z.reach(tx+a,ty+b))return[(tx+a)*TS+8,(ty+b)*TS+8]}return null}
/* put things back the way they should be for the flags we have */
function resetArea(ar,all){for(const k in ar.zones){const z=ar.zones[k];z.dead.clear();z.tg=0;z.live=false;if(!ar.sky||all)for(const o of z.objs)resetObj(ar,z,o)}for(const[i,v]of ar.tmp)ar.t[i]=v.o;ar.tmp.clear()}
function resetObj(ar,z,o){if(o.sol)ar.lift(o);o.s=0;o.tm=0;o.gone=false;if(o.tx!==o.ox||o.ty!==o.oy){o.tx=o.ox;o.ty=o.oy;o.x=o.tx*TS+8;o.y=o.ty*TS+8}o.px=0;o.py=0;
  if(o.k==='blade'){o.x=o.ox*TS+8;o.y=o.oy*TS+8;return}
  o.sol=!!SOLID[o.k]&&!('sol'in o&&o.nosol);const F=G.F;
  if(o.k==='chest'||o.k==='altar'||o.k==='orb'||o.k==='bell')o.s=F.has(o.f)?1:0;
  else if(o.k==='hchest'){const solved=o.camp?F.has(o.camp):F.has(z.f);o.s=F.has(o.f)?1:0;o.sol=o.vis=solved||o.s===1}
  else if(o.k==='bramble'||o.k==='ice'||o.k==='boulder'){if(F.has(o.f)){o.sol=false;o.gone=true}}
  else if(o.k==='gate'){const n=o.need||z.f;if(F.has(n)){o.sol=false;o.s=1}}
  else if(o.k==='lock'){if(F.has(o.f)){o.sol=false;o.gone=true}}
  else if(o.k==='xlock'){if(F.has('xo.'+z.dun)||bossDone(z.dun)){o.sol=false;o.gone=true}}
  else if(o.k==='pick'){o.gone=F.has(o.f)}
  else if(o.k==='mend'){o.s=F.has(o.f)?1:0}
  else if(o.k==='rbridge'){const i=o.ty*ar.w+o.tx;if(F.has(o.f)){ar.t[i]=WOOD;o.s=1}else ar.t[i]=PIT;ar.ch.delete((o.tx>>4)+','+(o.ty>>4))}
  else if(o.k==='torch'||o.k==='conduit'||o.k==='mill'||o.k==='utorch'||o.k==='plate'){if(z.f&&F.has(z.f)||o.sf&&F.has(o.sf)||(o.f&&F.has(o.f)))o.s=1;if(o.k==='conduit'&&o.f&&o.s)o.sol=false}
  if(o.sol)ar.put(o)}
const bossDone=d=>({d1:'bell.1',d2:'bell.2',d3:'bell.3',d4:'m.memory',d5:'bell.4',d6:'m.end'})[d]&&G.F.has({d1:'bell.1',d2:'bell.2',d3:'bell.3',d4:'m.memory',d5:'bell.4',d6:'m.end'}[d]);
const bossDead=z=>G.F.has('bd.'+z.dun);
for(const d of['d1','d2','d3','d4','d5','d6']){reg('xo.'+d);reg('bd.'+d)}
function onFlag(f){for(const k in AREAS){const ar=AREAS[k];if(ar!==G.area&&!ar.sky)continue;for(const q in ar.zones){const z=ar.zones[q];for(const o of z.objs)if(o.f===f||o.need===f||o.camp===f||z.f===f||o.sf===f||(o.k==='xlock'&&f==='xo.'+z.dun)){if(o.k==='block')continue;if((o.k==='gate'||o.k==='hchest')&&G.zone===z)Snd.play('door');const px=o.x,py=o.y;resetObj(ar,z,o);if((o.k==='hchest'&&o.vis&&!o.s||o.k==='gate')&&G.area===ar)puff(px,py,'#ffe9a0',10)}}}
  if(f.startsWith('r.')){Snd.play('win')}
  if(/^bell/.test(f)){Snd.play('bell')}
  if(f==='m.ship'){const d=AREAS.sky.zones.haven.dock;G.ship.x=d[0];G.ship.y=d[1]}
  for(const q of QST){if(q.main)continue;if(q.when===f)UI.toast('New side quest',q.n,'scroll')}
  const m=QST[0];const i=m.st.findIndex(s=>s[1]===f);if(i>=0&&i<m.st.length-1&&!Net.join){setTimeout(()=>G.on&&UI.toast('Main quest',G.txt(curStep(m)?.[0]||''),'scroll'),1200)}
  hudSync(true);Save.dirty=1}
const curStep=q=>q.st.find(s=>!G.cond(s[1]));
const qState=q=>!q.main&&!G.cond(q.when)?0:curStep(q)?1:2;
/* ---------- rewards ---------- */
/* 3 to start, 7 from shards, 2 from quests, 4 from bells, 8 from trials */
const MAXH=24;
function addHeart(){const P=G.P;if(P.mhp<MAXH*2)P.mhp+=2;G.p.hp=P.mhp}
/* how many hearts this world's story has really handed out */
function heartsEarned(){let h=G.has('shop.h')?1:0,n=3+G.cnt('orb.');for(const f of G.F)for(const c of REW[f]||[]){if(c==='h')h++;if(c==='heart')n++}return Math.min(MAXH,n+(h>>2))}
function give(c){const P=G.P,p=G.p,T=(a,b,i)=>UI.toast(a,b,i);let m;
  if(m=/^c(\d+)$/.exec(c)){P.coins+=+m[1];T('+'+m[1]+' coins','','coin');Snd.play('coin')}
  else if(c==='h'){P.sh++;if(P.sh>=4){P.sh=0;addHeart();T('A new heart!','Four shards became one','heart');Snd.play('level')}else T('Heart shard',P.sh+' of 4','shard')}
  else if(c==='m'){P.msh++;if(P.msh>=2){P.msh=0;P.mmp+=20;p.mp=P.mmp;T('More magic!','Your magic bar grew','mshard');Snd.play('level')}else T('Magic shard',P.msh+' of 2','mshard')}
  else if(c==='heart'){addHeart();T('A new heart!','','heart');Snd.play('level')}
  else if(c==='tr'||c==='tb'){const k=c;P[k]=Math.min(P.bag,P[k]+1);T(k==='tr'?'Red tonic':'Blue tonic',P[k]+' in your satchel',k==='tr'?'tonicr':'tonicb')}
  else if(m=/^w:(.+)/.exec(c)){if(!P.ws.includes(m[1]))P.ws.push(m[1]);P.w=m[1];UI.got('weap',m[1],WEAP[m[1]][0],WEAP[m[1]][5])}
  else if(c==='ch:lucky2'){P.coins+=77;T('A smaller box','With 77 coins inside. Fair enough','coin')}
  else if(m=/^ch:(.+)/.exec(c)){if(!P.charms.includes(m[1]))P.charms.push(m[1]);if(!P.charm)P.charm=m[1];UI.got('thing','charm',CHARM[m[1]][0],CHARM[m[1]][1]+' Wear one charm at a time from the menu.')}
  else if(m=/^coat:(\d+)/.exec(c)){if(!P.coats.includes(+m[1]))P.coats.push(+m[1]);UI.got('thing','coat',COATS[+m[1]][0]+' coat','Change your coat in the menu.')}
  else if(c==='edge'){P.edge=1;T('Blades sharpened','Every weapon hits harder','ore')}
  else if(c==='bag'){P.bag+=2;T('Bigger satchel','Room for '+P.bag+' of each tonic','tonicr')}
  else if(c.startsWith('ship.')){G.flag(c);T('Ship upgraded',SHOP.ship.find(s=>s[0]===c)?.[1]||'','ore')}
  else if(m=/^ore\./.exec(c)){G.flag(c);T('Star ore',G.cnt('ore.')+' found','ore')}
  else if(c.startsWith('k.')){G.flag(c);T('Small key','Opens one locked door','key');Snd.play('chest')}
  else if(c.startsWith('bk.')){G.flag(c);T('Great key','Opens the guardian\'s door','bkey');Snd.play('chest')}
  else if(c.startsWith('rel.')){G.flag(c);T('Relic',G.num('rel')+' of 3','cog')}
  else if(c.startsWith('orb.')){G.flag(c);UI.orb()}
  else if(ITEM[c]){G.flag(c);if(c.startsWith('i.letter'))T(ITEM[c][0],ITEM[c][1],'scroll');else UI.got('thing',{'i.golden':'heat','i.locket':'charm','i.heat':'heat'}[c]||(c==='i.lift'?'ore':'scroll'),ITEM[c][0],ITEM[c][1])}
  hudSync(true)}
/* ---------- moving about ---------- */
function blocked(ar,x,y,fly){const tx=Math.floor(x/TS),ty=Math.floor(y/TS);if(ar.sky?tx<0||ty<0||tx>=ar.w||ty>=ar.h:false)return true;const i=ty*ar.w+tx;if(ar.blk[i])return true;const t=ar.T(tx,ty);return fly?t===WALL:!WALK[t]}
function hitBox(ar,x,y,r,fly){return blocked(ar,x-r,y-r*.6,fly)||blocked(ar,x+r,y-r*.6,fly)||blocked(ar,x-r,y+r*.7,fly)||blocked(ar,x+r,y+r*.7,fly)}
function walk(ar,e,dx,dy,r,fly){let hx=false,hy=false;const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/5));dx/=n;dy/=n;for(let i=0;i<n;i++){if(dx){if(!hitBox(ar,e.x+dx,e.y,r,fly)||(hitBox(ar,e.x,e.y,r,fly)&&fly!==undefined))e.x+=dx;else hx=true}if(dy){if(!hitBox(ar,e.x,e.y+dy,r,fly)||(hitBox(ar,e.x,e.y,r,fly)&&fly!==undefined))e.y+=dy;else hy=true}}
  if((hx&&!dy||hy&&!dx)&&e===G.p&&fly===undefined){/* slide round corners */const s=1.1;if(hx){if(!hitBox(ar,e.x+Math.sign(dx)*3,e.y-7,r))e.y-=s;else if(!hitBox(ar,e.x+Math.sign(dx)*3,e.y+7,r))e.y+=s}else{if(!hitBox(ar,e.x-7,e.y+Math.sign(dy)*3,r))e.x-=s;else if(!hitBox(ar,e.x+7,e.y+Math.sign(dy)*3,r))e.x+=s}}
  return hx||hy}
const stopped=(x,y)=>G.stops.some(s=>s.t>G.t&&(!G.area.sky&&s.z===G.zone?.id||hyp(s.x-x,s.y-y)<150));
function puff(x,y,c,n=8,v=50){if(G.fx.length>260)n>>=1;for(let i=0;i<n;i++){const a=rand(TAU),s=rand(v*.3,v);G.fx.push({k:'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-10,t:0,l:rand(.25,.6),c,z:rand(1,3)|0})}}
/* ---------- aim ---------- */
function aim(range=110){const p=G.p;if(I.ax||I.ay)return Math.atan2(I.ay,I.ax);if(I.mouse&&I.dev==='key'){const w=R.toWorld(I.mpx,I.mpy);return Math.atan2(w[1]-(p.y-6),w[0]-p.x)}
  let b=null,bd=1e9;const look=(x,y,w=1)=>{const d=hyp(x-p.x,y-p.y);if(d>range)return;const a=Math.abs(angDiff(p.a,Math.atan2(y-p.y,x-p.x)));if(a>1)return;const s=(d+a*50)*w;if(s<bd){bd=s;b=Math.atan2(y-p.y,x-p.x)}};
  for(const e of G.foes)if(!e.gone)look(e.x,e.y);return b??p.a}
function aimObj(k){const p=G.p;if(I.ax||I.ay||I.mouse&&I.dev==='key')return aim();const want={flame:['bramble','ice','torch','utorch'],spark:['conduit'],gale:['mill','boulder','block'],frost:[]}[k]||[];let b=null,bd=1e9;for(const o of G.zone?.objs||[])if(want.includes(o.k)&&!o.gone&&!(o.s&&o.k!=='mill'&&o.k!=='conduit')){const d=hyp(o.x-p.x,o.y-p.y),a=Math.abs(angDiff(p.a,Math.atan2(o.y-p.y,o.x-p.x)));if(d<120&&a<.75&&d+a*70<bd){bd=d+a*70;b=Math.atan2(o.y-p.y,o.x-p.x)}}
  const e=G.foes.some(e=>hyp(e.x-p.x,e.y-p.y)<120&&Math.abs(angDiff(p.a,Math.atan2(e.y-p.y,e.x-p.x)))<1);return e&&(b===null||bd>90)?aim():b??p.a}
/* ---------- player ---------- */
const spd=()=>94*(G.P.charm==='feather'?1.14:1);
function updPlayer(dt){const p=G.p,P=G.P,ar=G.area;
  p.inv=Math.max(0,p.inv-dt);p.dcd=Math.max(0,p.dcd-dt);p.cast=Math.max(0,p.cast-dt);p.swT=Math.max(0,(p.swT||0)-dt);
  if(!G.stops.length)p.mp=Math.min(P.mmp,p.mp+dt*(P.charm==='storm'?13:8));if(P.charm==='moss'){p.moss=(p.moss||0)+dt;if(p.moss>6){p.moss=0;if(p.hp<P.mhp&&!G.foes.some(e=>hyp(e.x-p.x,e.y-p.y)<120))p.hp++}}
  p.hist.push([G.t,p.hp]);while(p.hist.length&&p.hist[0][0]<G.t-5)p.hist.shift();
  if(G.dead>0){G.dead-=dt;if(G.dead<=0)respawn();return}
  const H=I.hit;const pw=G.powers();
  if(H.next&&pw.length){P.pow=pw[(pw.indexOf(P.pow)+1)%pw.length];Snd.play('ui');hudSync(true)}if(H.prev&&pw.length){P.pow=pw[(pw.indexOf(P.pow)+pw.length-1)%pw.length];Snd.play('ui');hudSync(true)}if(H.pow&&pw.includes(POW[H.pow-1])){P.pow=POW[H.pow-1];Snd.play('ui');hudSync(true)}
  if(H.weap){const L=['courier',...P.ws.filter(w=>w!=='courier')];if(L.length>1){P.w=L[(L.indexOf(P.w)+1)%L.length];Snd.play('turn');G.flash(p.x,p.y-28,WEAP[P.w][0],'#fff3c0');hudSync(true)}else say('No other weapon yet. Look in chests and camps.')}
  if(H.tonic&&P.tr>0&&p.hp<P.mhp){P.tr--;p.hp=Math.min(P.mhp,p.hp+8);Snd.play('heart');puff(p.x,p.y-10,'#ff8a9a',14);hudSync(true)}
  if(H.tonic2&&P.tb>0&&p.mp<P.mmp){P.tb--;p.mp=P.mmp;Snd.play('heart');puff(p.x,p.y-10,'#8fd0ff',14);hudSync(true)}
  if(G.sail)return updSail(dt);
  if(p.dash>0){p.dash-=dt;const s=p.leap?226:236;const wasFly=walk(ar,p,p.dx*s*dt,p.dy*s*dt,4.5,true);if(Math.random()<.6)G.fx.push({k:'p',x:p.x,y:p.y+4,vx:0,vy:0,t:0,l:.25,c:p.leap?'#c8ffe0':'#ffffff',z:3});
    /* remember ground reached after a gap, so a long leap catches the ledge instead of overshooting it */if(overVoid(ar,p.x,p.y))p.gap=1;else if(p.gap&&!hitBox(ar,p.x,p.y,4.5))p.ledge=[p.x,p.y];
    if(p.dash<=0){p.leap=0;if(overVoid(ar,p.x,p.y)){if(p.ledge)[p.x,p.y]=p.ledge;else fall()}}return}
  if(p.sw>0){p.sw-=dt;const w=WEAP[P.w];if(!p.hitDone&&p.sw<p.swL*.72){p.hitDone=1;strike(w)}}
  const slow=p.sw>0?.62:p.cast>0?.5:1;let vx=I.mx*spd()*slow+p.kx,vy=I.my*spd()*slow+p.ky;p.kx*=1-Math.min(1,dt*9);p.ky*=1-Math.min(1,dt*9);
  const mv=hyp(I.mx,I.my);if(mv>.1){if(p.sw<=0){p.a=Math.atan2(I.my,I.mx);p.f=Math.abs(I.mx)>Math.abs(I.my)*.9?(I.mx<0?3:2):(I.my<0?1:0)}p.walk+=dt*mv*8;p.mov=1}else p.mov=0;
  const ox=p.x,oy=p.y;if(vx||vy){const h=walk(ar,p,vx*dt,vy*dt,4.5);if(h&&mv>.3)push(dt);else p.pt=0}
  if(!overVoid(ar,p.x,p.y)&&!(ar.tmp.has((p.y/TS|0)*ar.w+(p.x/TS|0))))p.safe=[p.x,p.y];else if(overVoid(ar,p.x,p.y))fall();
  if(G.t-(G.sfT||0)>1&&p.hp>0&&ar.free(p.x/TS|0,p.y/TS|0)){G.sfT=G.t;if(ar.sky)G.safePos=['sky',p.x,p.y]}
  if(H.dash&&p.dcd<=0){const a=mv>.1?Math.atan2(I.my,I.mx):p.a;p.dx=Math.cos(a);p.dy=Math.sin(a);p.leap=G.pw('gale')?1:0;p.gap=0;p.ledge=null;p.dash=p.leap?.31:.15;p.dT=G.t;p.dcd=(P.charm==='feather'?.38:.6)+p.dash;p.inv=Math.max(p.inv,p.dash+.05);p.sw=0;Snd.play('dash')}
  if(H.act)act();
  else if((H.atk||I.atkHeld&&p.sw<=0&&p.swT<=0)&&p.sw<=.06){const near=actTarget();if(H.atk&&I.dev==='touch'&&near&&!G.foes.some(e=>hyp(e.x-p.x,e.y-p.y)<60)){act();return}swing()}
  if(H.cast)cast();
  if(H.ship)horn()}
const overVoid=(ar,x,y)=>{const t=ar.T(x/TS|0,(y+2)/TS|0);return t===PIT||t===WATER||t===LAVA||t===SKY};
function fall(){const p=G.p,ar=G.area,t=ar.T(p.x/TS|0,(p.y+2)/TS|0);Snd.play(t===WATER?'splash':'down');puff(p.x,p.y,t===LAVA?'#ff9a4c':t===WATER?'#9fe4f4':'#cfd8f0',16);G.P.falls++;p.hp-=1;G.shake=3;p.inv=1.4;p.dash=0;p.kx=p.ky=0;const s=p.safe||[p.x,p.y];p.x=s[0];p.y=s[1];if(p.hp<=0)die();hudSync(true)}
function swing(){const p=G.p,w=WEAP[G.P.w];p.cmb=G.t-(p.lastSw||0)<.55?(p.cmb+1)%3:0;p.lastSw=G.t+w[3];p.swL=p.sw=w[3]*(p.cmb===2?1.2:1);p.swT=p.sw+.02;p.hitDone=0;p.a=aim(70);p.f=dirOf(p.a);if(p.cmb===2){p.kx+=Math.cos(p.a)*60;p.ky+=Math.sin(p.a)*60}Snd.play(p.cmb===2?'swing3':'swing')}
const dirOf=a=>{const c=Math.cos(a),s=Math.sin(a);return Math.abs(c)>Math.abs(s)*.9?(c<0?3:2):(s<0?1:0)};
const power=()=>(G.P.edge?1.35:1);
function strike(w){const p=G.p,rch=w[2]+(p.cmb===2?5:0),arc=G.P.w==='spear'?.55:1.25;let any=false;
  for(const e of G.foes){if(e.gone)continue;const d=hyp(e.x-p.x,e.y-(p.y-4))-FOE[e.k][4];if(d<rch&&(d<4||Math.abs(angDiff(p.a,Math.atan2(e.y-p.y+4,e.x-p.x)))<arc)){any=true;hitFoe(e,w[1]*power()*(p.cmb===2?1.5:1)*(G.slow>0?1.5:1),p.a,w[6]&&Math.random()<.35?w[6]:'hit',G.P.w==='anchor'?210:p.cmb===2?150:80)}}
  const x=p.x+Math.cos(p.a)*15,y=p.y-2+Math.sin(p.a)*15,done=new Set();for(const[a,r]of[[0,15],[0,26],[-.6,16],[.6,16]]){const o=G.area.obj((p.x+Math.cos(p.a+a)*r)/TS|0,(p.y-1+Math.sin(p.a+a)*r)/TS|0);if(o&&!done.has(o)){done.add(o);if(hitObj(o,'hit',Math.cos(p.a),Math.sin(p.a)))any=true}}
  for(const s of G.shots)if(s.own==='foe'&&hyp(s.x-x,s.y-y)<16){s.t=9;puff(s.x,s.y,'#fff',5)}
  if(any){rumble(60,.3)}}
/* ---------- magic ---------- */
function cast(){const p=G.p,P=G.P,k=P.pow;if(!k||p.cast>0)return;const c=PINFO[k][2];if(p.mp<c){Snd.play('no');G.flash(p.x,p.y-26,'Not enough magic','#9fd0ff');return}
  p.mp-=c;p.cast=.28;const a=aimObj(k);p.a=a;p.f=dirOf(a);magic(k,p.x,p.y-2,a,'me');Net.send('c',k,p.x|0,p.y|0,+a.toFixed(2),G.zoneId());rumble(80,.4)}
function magic(k,x,y,a,own){const c=Math.cos(a),s=Math.sin(a),z=G.zone;Snd.play(k);
  if(k==='flame')G.shots.push({k:'flame',x:x+c*8,y:y+s*8,vx:c*185,vy:s*185,own,t:0,l:.85,r:7,d:4*(own==='me'&&G.P.charm==='ember'?2:1),el:'flame'});
  else if(k==='frost')G.shots.push({k:'frost',x:x+c*8,y:y+s*8,vx:c*200,vy:s*200,own,t:0,l:.62,r:9,d:2.5,el:'frost',pierce:1,hit:new Set()});
  else if(k==='gale')G.shots.push({k:'gale',x,y,vx:c*230,vy:s*230,a,own,t:0,l:.48,r:17,d:1.5,el:'gale',pierce:1,hit:new Set()});
  else if(k==='spark'){let px=x,py=y-4;const done=new Set();let ang=a,first=true;for(let i=0;i<5;i++){let b=null,bd=first?112:78;const tr=(o,ox,oy,m)=>{if(done.has(o))return;const d=hyp(ox-px,oy-py);if(d>bd)return;if(first&&Math.abs(angDiff(ang,Math.atan2(oy-py,ox-px)))>.62)return;bd=d;b=[o,ox,oy,m]};
      for(const e of G.foes)if(!e.gone)tr(e,e.x,e.y-6,1);if(z)for(const o of z.objs)if(o.k==='conduit'&&!(o.f&&o.s))tr(o,o.x,o.y-8,0);
      if(!b)break;first=false;done.add(b[0]);G.fx.push({k:'bolt',x:px,y:py,x2:b[1],y2:b[2],t:0,l:.22});px=b[1];py=b[2];if(b[3]){if(own==='me')hitFoe(b[0],5-i*.6,ang,'spark',40)}else hitObj(b[0],'spark',0,0)}
    if(first)G.fx.push({k:'bolt',x,y:y-4,x2:x+c*70,y2:y+s*70,t:0,l:.18})}
  else if(k==='stop'){G.stops.push({x,y,t:G.t+5,z:z?.id});G.fx.push({k:'ring',x,y,t:0,l:.7,c:'#ffd76b',r:170})}
  else if(k==='rewind'){G.fx.push({k:'ring',x,y,t:0,l:.8,c:'#ff9ad5',r:120});G.rewT=G.t;
    if(z)for(const o of z.objs)if((o.k==='rbridge'||o.k==='mend')&&!o.s&&hyp(o.x-x,o.y-y)<112){puff(o.x,o.y,'#ff9ad5',8);G.flag(o.f)}
    if(z&&!G.area.sky)for(const o of z.objs)if(o.k==='block'&&hyp(o.x-x,o.y-y)<112&&!G.F.has(z.f)&&(o.tx!==o.ox||o.ty!==o.oy))resetObj(G.area,z,o);
    for(const s of G.shots)if(s.own==='foe'&&hyp(s.x-x,s.y-y)<130){s.vx*=-1.3;s.vy*=-1.3;s.own=own;s.d=(s.d||1)*4;s.t=0;s.el='rewind'}
    for(const e of G.foes)if(e.k==='ossian'&&e.st===5)hitFoe(e,1,0,'rewind',0);
    if(own==='me'){const p=G.p,h=Math.max(p.hp,...p.hist.map(q=>q[1]));if(h>p.hp){p.hp=h;G.flash(p.x,p.y-24,'Undone!','#ff9ad5')}if(G.trail.length>5)G.echo={tr:G.trail.slice(),i:0,t:0,x:G.trail[0][0],y:G.trail[0][1],f:0};hudSync(true)}}}
function freeze(ar,tx,ty){const i=ty*ar.w+tx,t=ar.t[i];if(tx<0||ty<0||tx>=ar.w||ty>=ar.h)return;if(t===WATER||t===LAVA){ar.tmp.set(i,{o:t,e:G.t+12});ar.t[i]=t===WATER?ICE:COOL}else if(ar.tmp.has(i))ar.tmp.get(i).e=G.t+12}
/* ---------- what happens when something is hit ---------- */
function hitObj(o,el,dx,dy){const ar=G.area,z=o.z,p=G.p;if(o.gone)return false;switch(o.k){
  case'pot':o.gone=true;ar.lift(o);puff(o.x,o.y,'#e8a070',10);Snd.play('pot');loot(o.x,o.y,1);return true;
  case'bush':if(el==='hit'||el==='flame'){o.gone=true;ar.lift(o);puff(o.x,o.y,'#8fd07a',10);Snd.play('grass');loot(o.x,o.y,.6);return true}return false;
  case'lever':if(o.cd>G.t)return true;o.cd=G.t+.3;o.s=1;z.tg=G.t+2.6;for(const q of z.objs)if(q.k==='tgate'&&!q.s){q.s=1;q.sol=true;ar.lift(q)}Snd.play('door');puff(o.x,o.y-6,'#8ff0b0',6);if(el==='hit')Net.send('o',G.zoneId(),o.i,'hit');return true;
  case'torch':case'utorch':if(el==='flame'&&!o.s){o.s=1;o.tm=G.t+7;puff(o.x,o.y-10,'#ffb347',10);Snd.play('lit',1);check(z)}return el==='flame';
  case'bramble':if(el==='flame'){puff(o.x,o.y,'#ff9a4c',16);G.flag(o.f);for(const q of z.objs)if(q.k==='bramble'&&!q.gone&&Math.abs(q.tx-o.tx)+Math.abs(q.ty-o.ty)===1)setTimeout(()=>{if(!q.gone){puff(q.x,q.y,'#ff9a4c',10);G.flag(q.f)}},130);return true}if(el==='hit')say('Thorny. Fire would clear this.');return el==='hit';
  case'ice':if(el==='flame'){puff(o.x,o.y,'#c8f0ff',16);Snd.play('splash');G.flag(o.f);return true}if(el==='hit')say('Solid ice. It needs something hot.');return el==='hit';
  case'boulder':if(el==='gale'){puff(o.x,o.y,'#b0a498',18);Snd.play('boom');G.shake=4;G.flag(o.f);return true}if(el==='hit')say('Far too heavy. A big gust might move it.');return el==='hit';
  case'conduit':if(el==='spark'){if(o.f){puff(o.x,o.y-8,'#c79bff',14);G.flag(o.f)}else{o.s=1;o.tm=G.t+10;puff(o.x,o.y-10,'#c79bff',12);check(z)}return true}if(el==='hit')say('A conduit. It is waiting for lightning.');return el==='hit';
  case'mill':if(el==='gale'){o.s=1;o.sp=9;puff(o.x,o.y-12,'#c8ffe0',10);check(z);return true}return false;
  case'block':if(el==='gale'){let n=0;const h=Math.abs(dx)>Math.abs(dy);while(n<8&&shove(o,h?Math.sign(dx):0,h?0:Math.sign(dy),true))n++;return true}return false;
  case'rib':if(el==='hit'){o.tm=G.t+.4;const f=[0,196,262,330][o.n];if(Snd.ok())Snd.tone('sine',f,f*.99,1.4,.3);song(o.n);return true}return false;
  case'tree':case'rock':case'grave':case'npc':return false}return false}
function song(n){const S=[1,2,3,2];G.song=(G.song||[]).concat(n).slice(-4);if(G.song.join()===S.join()&&!G.has('whale.1')&&G.has('i.logbook')){G.whale=G.t;Snd.play('bell');setTimeout(()=>G.flag('whale.1'),4200)}}
let sayT=0;function say(s){if(G.t<sayT)return;sayT=G.t+2.5;G.flash(G.p.x,G.p.y-30,s,'#fff3c0')}
function shove(o,dx,dy,far){const ar=G.area,z=o.z,tx=o.tx+dx,ty=o.ty+dy,i=ty*ar.w+tx,t=ar.T(tx,ty);if(o.lk||ar.blk[i]||t===WALL||t===WATER||t===LAVA)return false;if(tx<z.x0+1||ty<z.y0+1||tx>z.x0+15||ty>z.y0+9)return false;
  ar.lift(o);o.px=(o.px||0)-dx*TS;o.py=(o.py||0)-dy*TS;o.tx=tx;o.ty=ty;o.x+=dx*TS;o.y+=dy*TS;if(t===PIT){ar.t[i]=STONE;ar.ch.delete((tx>>4)+','+(ty>>4));o.gone=true;Snd.play('down');return false}ar.put(o);const pl=z.objs.find(q=>q.k==='plate'&&q.tx===tx&&q.ty===ty);if(pl){Snd.play('door');check(z);return false}if(!far||Math.random()<.5)Snd.play('push');return true}
function push(dt){const p=G.p,h=Math.abs(I.mx)>Math.abs(I.my),dx=h?Math.sign(I.mx):0,dy=h?0:Math.sign(I.my),o=G.area.obj((p.x+dx*9)/TS|0,(p.y+dy*8)/TS|0);
  if(o?.k==='lock'){if(G.cnt('k.'+o.z.dun+'.')>G.cnt('lk.'+o.z.dun+'.')){Snd.play('door');puff(o.x,o.y,'#ffd76b',12);G.flag(o.f)}else say('Locked. A small key is in this temple.');return}
  if(o?.k==='xlock'){if(G.has('bk.'+o.z.dun)||o.z.dun==='d6'){Snd.play('door');puff(o.x,o.y,'#ff7a5a',16);G.flag('xo.'+o.z.dun)}else say('The guardian\'s door. It needs a great key.');return}
  if(o?.k!=='block'){p.pt=0;return}p.pt=(p.pt||0)+dt;if(p.pt>.22){p.pt=0;const pl=o.z.objs.some(q=>q.k==='plate'&&q.tx===o.tx&&q.ty===o.ty);if(pl)return;if(shove(o,dx,dy)||true)Net.send('b',G.zoneId(),o.i,o.tx,o.ty)}}
/* is this room solved? */
const pressed=o=>{const z=o.z,on=(x,y)=>Math.abs(x-o.x)<9&&Math.abs(y-o.y)<9;if(on(G.p.x,G.p.y)&&G.p.dash<=0)return true;if(G.echo&&on(G.echo.x,G.echo.y))return true;for(const q of Net.peers.values())if(q.z===z.id&&on(q.x,q.y))return true;return z.objs.some(b=>b.k==='block'&&!b.gone&&b.tx===o.tx&&b.ty===o.ty)};
function check(z){if(!z||G.zone!==z)return;const sol=z.rm?.sol;const all=k=>{const l=z.objs.filter(o=>OK[k]===o.k);return l.length&&l.every(o=>k==='p'?o.s:o.s)};
  if(sol&&!G.F.has(z.f)){for(const k of sol){if(k==='k'){if(!isAuth()||!z.live||!z.dead.size||G.foes.some(e=>!e.gone&&e.sp>=0))return}else if(!all(k))return}G.flag(z.f)}
  const g=z.objs.filter(o=>o.sf);if(g.length&&!G.F.has(g[0].sf)&&g.every(o=>o.s)){Snd.play('win');G.flag(g[0].sf)}}
/* ---------- using things ---------- */
function actTarget(){const p=G.p,z=G.zone;if(!z)return shipNear()?{k:'ship'}:null;let b=null,bd=26;for(const o of z.objs){if(o.gone)continue;const ok=o.k==='npc'||o.k==='pick'||(o.k==='chest'||o.k==='hchest'&&o.vis)&&!o.s||o.k==='way'||o.k==='dun'||o.k==='trial'||o.k==='exit'||o.k==='altar'&&!o.s||o.k==='orb'&&!o.s||o.k==='bell'&&bellOK(o)||o.k==='rod'||o.k==='story'&&storyOK(o)||o.k==='fire';if(!ok)continue;const d=hyp(o.x-p.x,o.y-(o.k==='dun'?-12:0)-p.y)-(o.k==='dun'?10:o.k==='altar'||o.k==='bell'||o.k==='orb'||o.k==='story'?13:0);if(d<bd){bd=d;b=o}}
  return b||(shipNear()?{k:'ship'}:null)}
const shipNear=()=>G.area.sky&&G.has('m.ship')&&!G.sail&&hyp(G.ship.x-G.p.x,G.ship.y-G.p.y)<96;
const bellOK=o=>bossDead(o.z)&&!G.has('bell.'+o.n),storyOK=o=>o.z.dun==='d4'?bossDead(o.z)&&!G.has('m.memory'):o.z.dun==='d6'&&!G.has('m.rest');
const LABEL={npc:'Talk',chest:'Open',hchest:'Open',way:'Wayclock',dun:'Enter',trial:'Enter trial',exit:'Leave',altar:'Touch',orb:'Take',bell:'Ring the bell',rod:'Fish',story:'Look closer',fire:'Rest',ship:'Climb aboard'};
const label=o=>o.k==='pick'?SCN[o.p]:o.k==='npc'?'Talk to '+NPC[o.id].n:LABEL[o.k];
function act(){const o=actTarget(),p=G.p;if(!o)return;switch(o.k){
  case'npc':{o.look=p.x<o.x?3:2;p.a=Math.atan2(o.y-p.y,o.x-p.x);p.f=dirOf(p.a);return talk(o.id)}
  case'chest':case'hchest':Snd.play('chest');puff(o.x,o.y-6,'#ffe9a0',14);return G.flag(o.f);
  case'pick':puff(o.x,o.y,'#fff',8);Snd.play(o.p==='chime'?'chime':'xp');if(o.p==='kid'){UI.dlg('Mitt',null,['You found me! This is Fort Mitt. The walls are snow, the door is snow, and I am the king.','Is Sledge looking for me? Tell him he can be a knight. If he brings snacks.'],()=>G.flag(o.f));return}
    G.flag(o.f);if(o.p==='chime')UI.toast('A lost chime!',G.cnt('ch.')+' of 33','charm');else if(o.p==='cat')UI.dlg('A cat',null,['Prrrrp.','(The cat allows this. For now.)']);else{const n={hen:[4,'Hen caught'],cotton:[4,'Cloudcotton'],cub:[3,'A sleepy cub'],cap:[5,'Glowcap'],cog:[3,'A dancing cog']}[o.p];if(n)UI.toast(n[1],G.num(o.f.split('.')[0])+' of '+n[0],{hen:'hen',cotton:'cotton',cub:'cub',cap:'cap',cog:'cog'}[o.p]);else if(o.p==='carrot')UI.toast('A carrot','A very nose-shaped one','carrot');else if(o.p==='heat')UI.toast('Heatstone','Warm as fresh bread','heat')}return;
  case'way':{const s=o.z.isl;if(!G.has('w.'+s.id)){G.flag('w.'+s.id);Snd.play('lit')}p.hp=G.P.mhp;p.mp=G.P.mmp;G.ship.hp=hull();hudSync(true);Save.now(true);UI.toast('Rested and saved','Pick a wayclock on the map to travel','heart');if(ISL.filter(q=>G.has('w.'+q.id)).length>1)UI.show('map',{warp:1});return}
  case'dun':case'trial':G.back=[o.x,o.y+20];G.backs=G.backs||{};G.backs[o.to]=['sky',o.x,o.y+20];Snd.play('door');return G.warp(o.to,...AREAS[o.to].start);
  case'exit':return leave();
  case'altar':Snd.play('lit');G.shake=5;puff(o.x,o.y-20,PINFO[o.pow][1],30,90);G.flag(o.f);{const go=()=>{G.flag('p.'+o.pow);if(!G.P.pows.includes(o.pow))G.P.pows.push(o.pow);G.P.pow=o.pow;UI.got('pow',o.pow,PINFO[o.pow][0],PINFO[o.pow][3]+' '+UI.keyFor('cast'));hudSync(true)};if(o.pow==='stop')Cut.play('tick',go);else go()}return;
  case'orb':G.flag(o.f);return;
  case'bell':/* one ring at a time: the heart comes with the bell's flag, so everyone gets exactly one */if(o.rung>G.t-6)return;o.rung=G.t;Snd.play('bell');G.shake=9;G.fx.push({k:'ring',x:o.x,y:o.y,t:0,l:1.6,c:'#ffe9a0',r:300});setTimeout(()=>{G.flag('bell.'+o.n);p.hp=G.P.mhp;hudSync(true);UI.banner(['','The Bell of Flame','The Bell of Frost','The Bell of Wind','The Bell of Storm'][o.n],'is awake');setTimeout(()=>{const n=o.n;scene({1:'free1',2:'free2',3:'free3',4:'free5'}[n],()=>{if(n<4)UI.dlg('Tick','tick',[null,['It rang! Did you feel that? The whole island just stood up straighter.','One bell down. Two more are in reach: Frost in the north-west, Wind in the west. Your fire will open both their doors.'],['Brrrr-ilant. Ha. Sorry. I have been saving that one.',G.has('bell.3')?'That is three! Quill wanted to talk to me about something. Let\'s go to the market.':'Galewood is next. Head west from the market.'],['The leaves are clapping. I think that\'s for you.',G.has('bell.2')?'That is three! Quill wanted to talk to me about something. Let\'s go to the market.':'Next is Frostholm. Wear socks.'],['That\'s all four. {n}... I can hear the tower now. It\'s ticking. Very, very quietly.','Quill should know.']][o.n])})},2600)},900);return;
  case'rod':G.flag('q.fish');return UI.fish();
  case'story':if(o.z.dun==='d4')return Cut.play('memory',()=>{G.flag('m.memory')});return Cut.play('rest',()=>{G.flag('m.rest');UI.toast('You feel rested','If you fall, you wake up here','heart');p.hp=G.P.mhp;p.mp=G.P.mmp;hudSync(true)});
  case'fire':p.hp=G.P.mhp;Snd.play('heart');UI.toast('Warm and rested','','fire');hudSync(true);return;
  case'ship':return board()}}
function leave(){const d=G.area.id,b=G.backs?.[d]||(()=>{for(const k in AREAS.sky.zones)for(const o of AREAS.sky.zones[k].objs)if(o.to===d)return['sky',o.x,o.y+20];return G.home})();Snd.play('door');G.warp(...b)}
function talk(id){const N=NPC[id];const e=N.talk.find(t=>G.cond(t[0]));if(!e)return;const x=e[3]||{};UI.dlg(N.n,id,e[1],()=>{if(e[2])G.flag(e[2]);if(id==='gran'&&e[2]==='m.wake')UI.tut=G.t;
  if(x.shop)UI.show('shop',x.shop);if(x.race)startRace(x.race,id);if(x.ask)UI.ask(x.ask[0],x.ask[1],x.ask[2],()=>{if(x.ask[3].duel)scene('vex',startDuel)});if(x.after==='ship')Cut.play('launch',()=>UI.cutShip());if(e[2]==='m.tower')Cut.play('tower')})}
function startRace(r){const z=G.zone,s=z.isl;G.race={...r,x:(s.x+r.to[0])*TS+8,y:(s.y+r.to[1])*TS+8,end:G.t+r.t};UI.toast('Go!','Reach the temple door','fire');Snd.play('warn')}
/* ---------- the ship ---------- */
const hull=()=>G.has('ship.hull')?40:20;
function board(){const s=G.ship;G.sail=true;G.zAge=0;s.vx=s.vy=0;s.hp=Math.max(s.hp,6);Snd.play('sail');G.foes=[];G.zone=null;UI.tip('sail');hudSync(true)}
function horn(){if(!G.area.sky||!G.has('m.ship')||G.sail)return;const p=G.p;let b=null,bd=1e9;const tx=p.x/TS|0,ty=p.y/TS|0,ar=G.area;for(let y=ty-16;y<ty+17;y++)for(let x=tx-16;x<tx+17;x++){if(ar.T(x,y)!==SKY||x<3||y<3||x>WW-4||y>WH-4)continue;let ok=1;for(const[a,b2]of[[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,-1],[1,-1],[-1,1]])if(ar.T(x+a,y+b2)!==SKY){ok=0;break}if(!ok)continue;const d=hyp(x-tx,y-ty);if(d<bd){bd=d;b=[x*TS+8,y*TS+8]}}Snd.play('sail');if(Snd.ok()){Snd.tone('sawtooth',147,146,.8,.12);Snd.tone('sawtooth',220,219,.8,.08)}if(b){G.ship.x=b[0];G.ship.y=b[1];puff(b[0],b[1],'#fff',24,80);UI.toast(bd<6?'Your ship is here':'Your ship waits at the nearest edge','','coin')}else UI.toast('Too far inland','Walk toward the edge and try again')}
function land(){const s=G.ship,ar=G.area,q=(()=>{const tx=s.x/TS|0,ty=s.y/TS|0;let b=null,bd=6.2;for(let y=ty-6;y<=ty+6;y++)for(let x=tx-6;x<=tx+6;x++){if(!ar.free(x,y))continue;const z=zoneAt(ar,x*TS,y*TS);if(!z||!z.reach(x,y))continue;const d=hyp(x-s.x/TS+.5,y-s.y/TS+.5);if(d<bd){bd=d;b=[x*TS+8,y*TS+8]}}return b})();return q}
const guard=(x,y)=>{/* walls of weather round the last islands */const tx=x/TS,ty=y/TS;if(!G.has('i.glass')&&hyp(tx-IBY.storm.x,ty-IBY.storm.y)<IBY.storm.r+7)return'storm';if(!G.has('m.tower')&&hyp(tx-IBY.clock.x,ty-IBY.clock.y)<IBY.clock.r+7)return'clock';return''};
function updSail(dt){const s=G.ship,p=G.p,ar=G.area,H=I.hit,top=(G.has('ship.fan')?1.25:1)*(G.has('q.whale2')?1.15:1)*(s.bst>0?1.75:1);s.inv=Math.max(0,s.inv-dt);s.cd=Math.max(0,s.cd-dt);s.bst=Math.max(0,(s.bst||0)-dt);s.bcd=Math.max(0,(s.bcd||0)-dt);
  const ac=260*top;s.vx+=I.mx*ac*dt;s.vy+=I.my*ac*dt;const v=hyp(s.vx,s.vy),mx=150*top;if(v>mx){s.vx*=mx/v;s.vy*=mx/v}const dr=Math.exp(-dt*(I.mx||I.my?.7:1.5));s.vx*=dr;s.vy*=dr;
  if(hyp(I.mx,I.my)>.1)s.a+=angDiff(s.a,Math.atan2(I.my,I.mx))*Math.min(1,dt*5);
  const bump=(x,y)=>{for(const[a,b]of[[0,0],[12,0],[-12,0],[0,9],[0,-9]])if(ar.T((x+a)/TS|0,(y+b)/TS|0)!==SKY)return true;return x<20||y<20||x>WW*TS-20||y>WH*TS-20};
  let nx=s.x+s.vx*dt,ny=s.y+s.vy*dt;if(bump(nx,s.y)&&!bump(s.x,s.y)){s.vx*=-.3;nx=s.x}if(bump(nx,ny)&&!bump(nx,s.y)){s.vy*=-.3;ny=s.y}
  const g=guard(nx,ny);if(g&&!guard(s.x,s.y)){const I0=IBY[g],a=Math.atan2(s.y-I0.y*TS,s.x-I0.x*TS);s.vx=Math.cos(a)*190;s.vy=Math.sin(a)*190;nx=s.x;ny=s.y;G.shake=6;Snd.play(g==='storm'?'spark':'stop');UI.toast(g==='storm'?'Thunder throws you back':'The air here will not move',g==='storm'?'You need a stormglass to pass':'Only the sound of four bells can break it','')}
  s.x=nx;s.y=ny;p.x=s.x;p.y=s.y;if(Math.random()<v/200)G.fx.push({k:'p',x:s.x-Math.cos(s.a)*24+rand(-5,5),y:s.y-Math.sin(s.a)*24+rand(-5,5),vx:0,vy:0,t:0,l:.7,c:'#ffffff',z:rand(2,5)|0,a:.5});
  if(H.dash&&s.bcd<=0){s.bst=.9;s.bcd=2.6;Snd.play('gale')}
  if((H.atk||I.atkHeld||H.cast)&&s.cd<=0){s.cd=.42;let a=s.a;if(I.ax||I.ay)a=Math.atan2(I.ay,I.ax);else if(I.mouse&&I.dev==='key'){const w=R.toWorld(I.mpx,I.mpy);a=Math.atan2(w[1]-s.y,w[0]-s.x)}else{let bd=190;for(const e of G.foes){const d=hyp(e.x-s.x,e.y-s.y);if(d<bd){bd=d;a=Math.atan2(e.y-s.y,e.x-s.x)}}}
    for(const o of G.has('ship.gun')?[-.09,.09]:[0]){G.shots.push({k:'ball',x:s.x+Math.cos(a)*16,y:s.y+Math.sin(a)*16,vx:Math.cos(a+o)*270+s.vx*.3,vy:Math.sin(a+o)*270+s.vy*.3,own:'me',t:0,l:.9,r:5,d:5,el:'hit',sky:1})}Snd.play('cannon');puff(s.x+Math.cos(a)*18,s.y+Math.sin(a)*18,'#fff',5,30);Net.send('sb',s.x|0,s.y|0,+a.toFixed(2))}
  if(H.act){const q=land();if(q){G.sail=false;p.x=q[0];p.y=q[1];p.safe=q;s.vx=s.vy=0;Snd.play('grass');puff(q[0],q[1],'#fff',8);G.safePos=['sky',q[0],q[1]];hudSync(true)}else say2('No solid ground close enough')}
  skySpawn(dt)}
let s2=0;function say2(s){if(G.t<s2)return;s2=G.t+1.5;G.flash(G.p.x,G.p.y-30,s,'#fff3c0')}
function skySpawn(dt){if(!isAuth()||G.duel)return;G.skT=(G.skT??9)-dt;if(G.skT>0||G.foes.length>3)return;G.skT=rand(9,17);const s=G.ship;if(ISL.some(i=>hyp(i.x*TS-s.x,i.y*TS-s.y)<i.r*TS+60))return;const n=G.cnt('bell.');let k=pick(n>1&&!G.has('i.flag')?['ray','zap','pirate']:n>0?['ray','ray','zap']:['ray']);const m=k==='ray'?1+(Math.random()*Math.min(3,n+1)|0):1,a=Math.atan2(s.vy,s.vx)+rand(-1,1);for(let i=0;i<m;i++)spawn(k,s.x+Math.cos(a+i*.2)*300,s.y+Math.sin(a+i*.2)*220,-1,null)}
function startDuel(){board();const g=IBY.gallows,s=G.ship,z=AREAS.sky.zones.gallows;s.x=(g.x-g.r-9)*TS;s.y=g.y*TS;s.hp=hull();G.camx=s.x;G.camy=s.y;G.duel=1;G.foes=[];spawn('vexship',s.x-190,s.y-70,-1,null).boss=true;UI.banner('The Magpie','Captain Vex, terror of most breezes');Snd.play('boss')}
function sinkShip(){puff(G.ship.x,G.ship.y,'#ffb347',40,120);Snd.play('boom');G.duel=0;G.foes=[];G.sail=false;G.ship.hp=hull();const z=ISL.filter(s=>G.has('v.'+s.id)).map(s=>AREAS.sky.zones[s.id]).filter(z=>z.dock).sort((a,b)=>hyp(a.dock[0]-G.p.x,a.dock[1]-G.p.y)-hyp(b.dock[0]-G.p.x,b.dock[1]-G.p.y))[0]||AREAS.sky.zones.haven;G.ship.x=z.dock[0];G.ship.y=z.dock[1];G.ship.vx=G.ship.vy=0;G.p.hp=Math.max(2,G.p.hp-2);G.warp('sky',z.hub[0]*TS+8,z.hub[1]*TS+12);UI.toast('The winds carried you to safety','The hull is patched up')}
/* ---------- getting hurt ---------- */
function hurt(d,x,y,el){const p=G.p;if(Save.set.easy)d=Math.max(1,d>>1);if(G.dead>0||UI.busy())return false;if(G.sail){const s=G.ship;if(s.inv>0)return false;s.inv=.7;s.hp-=d*2;G.shake=5;Snd.play('hurt');puff(s.x,s.y,'#ffb347',10);if(s.hp<=0)sinkShip();hudSync(true);return true}
  if(p.dash>0&&G.t-p.dT<.2&&!p.flur){p.flur=1;setTimeout(()=>p.flur=0,900);G.slow=G.P.charm==='clock'?2.4:1.3;Snd.play('stop',.6);G.flash(p.x,p.y-26,'Perfect dodge!','#ffd76b');G.fx.push({k:'ring',x:p.x,y:p.y,t:0,l:.4,c:'#fff',r:60});return false}
  if(p.inv>0)return false;p.hp-=d;p.inv=Save.set.easy?1.6:1;const a=Math.atan2(p.y-y,p.x-x);p.kx=Math.cos(a)*170;p.ky=Math.sin(a)*170;p.sw=0;G.shake=4;Snd.play('hurt');rumble(160,.8);UI.hurt();hudSync(true);if(p.hp<=0)die();return true}
function die(){if(G.dead>0)return;G.dead=1.8;G.P.falls++;Snd.play('down');G.race=null;puff(G.p.x,G.p.y,'#fff',24)}
function respawn(){const p=G.p,ar=G.area;p.hp=Math.max(6,Math.ceil(G.P.mhp*.6));p.mp=G.P.mmp;p.inv=2;G.stops=[];if(ar.sky){const z=G.zone||AREAS.sky.zones.haven;const w=z.objs?.find(o=>o.k==='way');G.warp('sky',...(w?[w.x,w.y+20]:[z.hub[0]*TS+8,z.hub[1]*TS+12]))}else if(ar.id==='d6'&&G.has('m.rest')){const z=ar.zones.d;G.warp('d6',(z.x0+8)*TS+8,(z.y0+7)*TS)}else G.warp(ar.id,...ar.start);UI.toast('Tick turned you back a little','Try again')}
/* ---------- zones ---------- */
Object.assign(G,{zoneId(){return this.sail?'sky':this.zone?.id||'sky'},
 enter(z){const o=this.zone;if(o?.sealed)seal(o,false);this.zone=z;this.zAge=0;this.foes=[];this.shots=[];this.tel=[];this.echo=null;if(o&&o!==z&&!this.area.sky&&o.rm&&!G.F.has(o.f))for(const q of o.objs)if(['block','torch','utorch','conduit','mill','lever','tgate'].includes(q.k))resetObj(this.area,o,q);if(o&&this.area.sky)o.leftT=this.t;if(!z)return;
  if(z.isl){const s=z.isl;if(!s.crumb){if(!this.has('v.'+s.id)){this.flag('v.'+s.id);UI.banner(s.name,s.sub)}else if(this.lastZ!==z.id)UI.place(s.name)}this.mus=s.mus;Snd.music(s.mus);if(z.leftT&&this.t-z.leftT>150)z.dead.clear();this.lastZ=z.id}
  if(z.dun==='d6'&&z.rm.boss&&bossDead(z)&&!this.has('m.end'))setTimeout(ending,700);
  this.populate(z)},
 populate(z){z.live=true;if(!isAuth())return;for(const s of z.sp){if(z.dead.has(s.i)||s.camp&&this.F.has(s.camp)||s.boss&&(bossDead(z)||bossDone(z.dun))||z.rm?.sol?.includes('k')&&this.F.has(z.f)){z.dead.add(s.i);continue}if(this.foes.some(e=>e.sp===s.i))continue;const e=spawn(s.k,s.x,s.y,s.i,s.camp);if(s.boss){e.boss=true;{const id='boss'+z.dun[1];z.intro=()=>{scene(id,()=>{if(z.dun==='d6')this.flag('m.pre');UI.banner(BNAME[s.k].split(',')[0],(BNAME[s.k].split(', ')[1]||''));Snd.play('boss')},1)}}}}}});
/* the gate behind you in a guardian's room: down once you are inside, up when the guardian falls or you do */
function seal(z,on){const ar=z.ar,i=(z.y0+10)*ar.w+z.x0+8;z.sealed=on;z.sealT=G.t;ar.blk[i]=on?1:0;if(on||G.zone===z){Snd.play('door');puff((z.x0+8)*TS+8,(z.y0+10)*TS+8,'#cfc4e8',10)}if(on){G.shake=4;if(z.intro){const f=z.intro;z.intro=null;setTimeout(()=>{if(G.on&&G.zone===z&&G.foes.some(e=>e.boss&&!e.gone))f()},420)}}}
function bossGate(){const z=G.zone;if(!z?.rm?.boss)return;const alive=G.foes.some(e=>e.boss&&!e.gone);if(!z.sealed&&alive&&G.dead<=0&&G.p.y<(z.y0+10)*TS-5)seal(z,true);else if(z.sealed&&!alive)seal(z,false)}
/* foes keep to the room they belong to */
function keepIn(e){const z=G.zone;if(!z||G.area.sky)return;const m=TS+(e.boss?Math.min(16,FOE[e.k][4]*.7):5),x=clamp(e.x,z.x0*TS+m,(z.x0+17)*TS-m),y=clamp(e.y,z.y0*TS+m,(z.y0+11)*TS-m+(e.boss?4:0));if(x!==e.x||y!==e.y){e.x=x;e.y=y;return true}}
function spawn(k,x,y,sp,camp){const f=FOE[k],n=1,e={id:G.nid++,k,x,y,hp:f[0]*n,mhp:f[0]*n,st:0,tm:rand(.3,1.2),d:rand(TAU),fr:0,sp,camp,fz:0,bn:0,kx:0,ky:0,fl:0,hx:x,hy:y,a:0,ph:0,mini:['golem','hushking','knightb'].includes(k),born:G.t};G.foes.push(e);return e}
/* whoever has been in a place longest runs its foes */
const isAuth=()=>{if(!Net.on)return true;const z=G.zoneId();for(const p of Net.peers.values()){if(p.z!==z||z==='sky'&&hyp(p.x-G.p.x,p.y-G.p.y)>600)continue;const d=p.age+(performance.now()-p.t)/1000-G.zAge;if(d>.5||d>-.5&&p.id<Net.id)return false}return true};
/* ---------- fighting back ---------- */
function hitFoe(e,d,a,el,kb=80,from){const f=FOE[e.k],own=isAuth();if(e.gone)return;e.fl=.12;
  if(!own&&!from){Net.send('d',G.zoneId(),e.id,+d.toFixed(1),+a.toFixed(2),el,kb);Snd.play('hit');puff(e.x,e.y-6,'#fff',4);return}
  let m=1,note='';if(f[6]===el)m=1.6;
  if(e.k==='knight'||e.k==='knightb'){if(e.st!==4&&e.fz<G.t&&el==='hit'&&!stopped(e.x,e.y)&&Math.abs(angDiff(a+Math.PI,e.d))<1.1){m=.12;note='Blocked';Snd.play('push');e.kx+=Math.cos(a)*50;e.ky+=Math.sin(a)*50}}
  if(e.k==='maw'){if(e.st===5&&el==='flame'){e.st=4;e.tm=4.5;G.shake=8;note='It swallowed it!';Snd.play('boom');m=3}else if(e.st!==4)m*=.3}
  if(e.k==='stag'&&e.st!==4)m*=.45;
  if(e.k==='moth'){if(e.st===1||e.st===3){if(el==='gale'){e.st=4;e.tm=4.2;G.shake=7;note='Down she comes!';Snd.play('boom')}else{note='Out of reach';m=0}}}
  if(e.k==='engine'&&e.st!==4){m=0;note='Shielded'}
  if(e.k==='ossian'&&e.st===5){if(el==='rewind'){e.st=4;e.tm=4;note='Unwound!';e.hp=Math.min(e.hp,e.h0);Snd.play('rewind');m=0}else m*=.4}
  if(e.k==='echo'&&e.st===5){m=0;e.st=4;e.tm=1.6;note='Broken!'}
  d*=m/(1+Net.near()*.45);if(el==='frost'&&!e.boss&&!e.mini){e.fz=G.t+3}if(el==='flame'&&d>0)e.bn=Math.max(e.bn,2);if(e.fz>G.t&&el==='flame'){e.fz=0;d*=1.7;note='Steam!';puff(e.x,e.y,'#e8f4ff',18)}if(e.fz>G.t&&el==='spark'){d*=1.6;note='Shatter!'}
  e.hp-=d;if(note)G.flash(e.x,e.y-20,note,'#ffd76b');else if(d>=.5)G.flash(e.x+rand(-5,5),e.y-14,String(Math.max(1,Math.round(d))),m>1?'#ffd76b':'#fff');
  Snd.play(m>1.2?'weak':'hit');puff(e.x,e.y-6,'#fff',5);if(!e.boss){const k=e.mini?.2:1;e.kx+=Math.cos(a)*kb*k*(el==='gale'?2.4:1);e.ky+=Math.sin(a)*kb*k*(el==='gale'?2.4:1);if(!e.mini&&el!=='tick'&&e.st===2&&d>3)e.st=0,e.tm=.5}
  if(e.hp<=0)kill(e)}
function kill(e){if(e.gone)return;e.gone=true;const z=G.zone,f=FOE[e.k];G.P.kills++;Snd.play(e.boss||e.mini?'boom':'die');puff(e.x,e.y,'#fff',e.boss?60:14,e.boss?140:60);puff(e.x,e.y,'#ffd76b',e.boss?40:6,90);
  Net.send('k',G.zoneId(),e.id,e.x|0,e.y|0,e.k);dropFor(e);
  if(e.k==='vexship'){G.duel=0;G.flag('vex.1');setTimeout(()=>UI.dlg('Captain Vex','vex',['Alright! ALRIGHT! White flag! Somebody find me a white flag! ...Use the tablecloth!','Come see me on the reef, courier. I pay my debts. Usually late.']),900);return}
  if(z&&e.sp>=0){z.dead.add(e.sp);if(e.camp&&z.sp.filter(s=>s.camp===e.camp).every(s=>z.dead.has(s.i))){G.flag(e.camp);Snd.play('win')}
    if(e.boss){G.stops=[];G.shots=[];G.tel=[];if(z.dun==='d6'){setTimeout(()=>ending(),1400)}G.flag('bd.'+z.dun);if(z.dun==='d4')UI.toast('Something glows in the glass','Look at the wall behind it','')}check(z)}}
function dropFor(e){const f=FOE[e.k];let c=f[3]*(G.P.charm==='lucky'?2:1);while(c>0){const v=c>=10?5:c>=4?2:1;c-=v;drop('coin',e.x,e.y,v)}if(Math.random()<(e.boss||e.mini?1:.26))for(let i=0;i<(e.boss?4:e.mini?2:1);i++)drop('heart',e.x,e.y,2);if(Math.random()<.34)drop('mana',e.x,e.y,15)}
function loot(x,y,k){const r=Math.random()*k;if(r>.72)drop('heart',x,y,2);else if(r>.5)drop('mana',x,y,12);else if(r>.22)drop('coin',x,y,1)}
function drop(k,x,y,v){const a=rand(TAU);G.drops.push({k,x,y,z:0,vz:rand(60,110),vx:Math.cos(a)*rand(10,45),vy:Math.sin(a)*rand(10,45),v,t:0})}
function ending(){if(G.has('m.end'))return;if(Cut.on||UI.v||UI.dl)return void setTimeout(ending,600);if(!G.on||G.demo||G.area.id!=='d6')return;Cut.play('end',()=>{G.fx=[];G.flag('m.end');G.p.hp=G.P.mhp;Save.now(true);UI.show('credits')})}
/* ---------- the frame ---------- */
function update(dt){const p=G.p;G.t+=dt;G.zAge=(G.zAge||0)+dt;G.play+=dt;G.tod=(G.tod+dt/620)%1;if(Net.on)netPeers(dt);
  if(G.fade>0){G.fade-=dt*2.6;if(G.fade<=.5&&G.fadeGo){const g=G.fadeGo;G.fadeGo=null;g();G.fade=.5}if(G.fadeGo)return}
  const z=G.sail?null:zoneAt(G.area,p.x,p.y);if(z!==G.zone&&!(G.area.sky===false&&!z))G.enter(z);
  G.slow=Math.max(0,G.slow-dt);G.stops=G.stops.filter(s=>s.t>G.t);
  if(!G.sail){G.trT=(G.trT||0)-dt;if(G.trT<=0){G.trT=.05;G.trail.push([p.x,p.y,p.f,p.mov]);if(G.trail.length>100)G.trail.shift()}}
  if(G.echo){const e=G.echo;e.t+=dt;const i=Math.floor(e.t/.05);const q=e.tr[Math.min(i,e.tr.length-1)];e.x=q[0];e.y=q[1];e.f=q[2];e.mov=i<e.tr.length&&q[3];if(e.t>e.tr.length*.05+7){puff(e.x,e.y,'#ff9ad5',10);G.echo=null}}
  updPlayer(dt);if(G.fadeGo)return;bossGate();
  const ar=G.area;for(const[i,v]of ar.tmp)if(G.t>v.e){const x=i%ar.w,y=i/ar.w|0;ar.t[i]=v.o;ar.tmp.delete(i);const b=ar.obj(x,y);if(b?.k==='block'){puff(b.x,b.y,'#9fe4f4',14);Snd.play('splash');resetObj(ar,b.z,b)}}
  const fz=G.slow>0?.22:1;if(G.zone)updObjs(G.zone,dt,fz);updFoes(dt*fz);updShots(dt,fz);updTel(dt*fz);
  for(const f of G.fx){f.t+=dt;if(f.vx!==undefined){f.x+=f.vx*dt;f.y+=f.vy*dt}}G.fx=G.fx.filter(f=>f.t<f.l);
  for(const d of G.drops){d.t+=dt;d.z+=d.vz*dt;d.vz-=320*dt;if(d.z<0){d.z=0;d.vz*=-.4;d.vx*=.5;d.vy*=.5}d.x+=d.vx*dt;d.y+=d.vy*dt;const dd=hyp(d.x-p.x,d.y-p.y),mag=G.sail?170:G.P.charm==='magnet'?90:34;if(d.t>.4&&dd<mag){const k=dt*(G.sail?420:260)/Math.max(dd,1);d.x+=(p.x-d.x)*k;d.y+=(p.y-d.y)*k}
    if(d.t>.35&&dd<(G.sail?26:12)){d.t=99;if(d.k==='coin'){G.P.coins+=d.v;Snd.play('coin')}else if(d.k==='heart'){p.hp=Math.min(G.P.mhp,p.hp+d.v);if(G.sail)G.ship.hp=Math.min(hull(),G.ship.hp+4);Snd.play('heart')}else{p.mp=Math.min(G.P.mmp,p.mp+d.v);Snd.play('xp')}hudSync(true)}}G.drops=G.drops.filter(d=>d.t<20);
  if(G.race){if(hyp(p.x-G.race.x,p.y-G.race.y)<34){UI.toast('You made it!',(G.race.end-G.t).toFixed(1)+' seconds to spare');Snd.play('win');G.flag(G.race.f);G.race=null}else if(G.t>G.race.end){UI.toast('Out of time','Talk to Sledge to try again');Snd.play('fail');G.race=null}}
  G.shake=Math.max(0,G.shake-dt*14);
  if(Save.dirty&&G.t-(Save.lt||0)>3||G.t-(Save.lt||0)>25){Save.dirty=0;Save.lt=G.t;Save.now()}
  Net.tick(dt);hudSync()}
function updObjs(z,dt,fz){const ar=G.area,p=G.p,st=stopped(p.x,p.y);
  if(st)z.tg+=dt;
  for(const o of z.objs){if(o.px)o.px=Math.abs(o.px)<2?0:o.px-Math.sign(o.px)*dt*90;if(o.py)o.py=Math.abs(o.py)<2?0:o.py-Math.sign(o.py)*dt*90;
    if(st&&o.tm&&(o.k==='utorch'||o.k==='conduit'))o.tm+=dt;
    switch(o.k){case'blade':{if(st)break;const d=o.sp*dt*fz*o.d;let nx=o.x+(o.v?0:d),ny=o.y+(o.v?d:0);const q=9*o.d,t=ar.T((nx+(o.v?0:q))/TS|0,(ny+(o.v?q:0))/TS|0),bl=ar.blk[((ny+(o.v?q:0))/TS|0)*ar.w+((nx+(o.v?0:q))/TS|0)],tx=nx/TS|0,ty=ny/TS|0;if(t===WALL||bl||tx<z.x0||tx>z.x0+16||ty<z.y0||ty>z.y0+10){o.d*=-1}else{o.x=nx;o.y=ny}if(hyp(o.x-p.x,o.y-p.y)<13)hurt(1,o.x,o.y);break}
      case'utorch':if(o.s&&G.t>o.tm&&!G.F.has(z.f)){o.s=0;puff(o.x,o.y-8,'#8a8498',5)}break;
      case'conduit':if(o.s&&!o.f&&G.t>o.tm&&!(z.f&&G.F.has(z.f)&&z.rm?.sol)&&!(o.sf&&G.F.has(o.sf)))o.s=0;break;
      case'mill':if(o.sp>0){o.sp-=dt*1.5;o.r=(o.r||0)+o.sp*dt*2}else if(o.s&&!(z.f&&G.F.has(z.f)))o.s=o.s;break;
      case'plate':{if(z.f&&G.F.has(z.f)&&z.rm?.sol)break;const s=pressed(o)?1:0;if(s!==o.s){o.s=s;Snd.play('turn');if(s)check(z)}break}
      case'tgate':if(o.s&&G.t>z.tg){if(hyp(o.x-p.x,o.y-p.y)<17)break;o.s=0;ar.put(o);Snd.play('door')}break;
      case'lever':if(o.s&&G.t>z.tg)o.s=0;break}}}
/* round warnings on the ground that go off after a moment */
function tele(x,y,r,del,d,c='#ff6a4a',share=true){G.tel.push({x,y,r,t:0,l:del,d,c});if(share&&Net.on)Net.send('t',G.zoneId(),x|0,y|0,r|0,+del.toFixed(2),d,c)}
function updTel(dt){if(stopped(G.p.x,G.p.y))return;for(const t of G.tel){t.t+=dt;if(t.t>=t.l&&!t.x2){t.x2=1;puff(t.x,t.y,t.c,14,t.r*3);Snd.play('s6'in Snd?'boom':'boom');G.shake=Math.max(G.shake,2);if(hyp(t.x-G.p.x,t.y-G.p.y)<t.r+4)hurt(t.d,t.x,t.y)}}G.tel=G.tel.filter(t=>t.t<t.l+.12)}
function shoot(e,a,v=95,d=1,k='seed',c='#ffb0c8',l=2.4){const s={k,x:e.x+Math.cos(a)*8,y:e.y-4+Math.sin(a)*8,vx:Math.cos(a)*v,vy:Math.sin(a)*v,own:'foe',t:0,l,r:4,d,c,sky:G.sail||e.sky};G.shots.push(s);if(Net.on)Net.send('s',G.zoneId(),s.x|0,s.y|0,+a.toFixed(2),v,d,k,c,l)}
function updShots(dt,fz){const p=G.p,ar=G.area;for(const s of G.shots){const foe=s.own==='foe';if(foe&&stopped(s.x,s.y))continue;const q=dt*(foe?fz:1);s.t+=q;s.x+=s.vx*q;s.y+=s.vy*q;const tx=s.x/TS|0,ty=s.y/TS|0;
    if(!s.sky){const t=ar.T(tx,ty);if(t===WALL){s.t=99;puff(s.x,s.y,s.c||PINFO[s.el]?.[1]||'#fff',5);continue}
      if(!foe){if(s.k==='frost'){for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])freeze(ar,tx+a,ty+b);if(Math.random()<.8)G.fx.push({k:'p',x:s.x+rand(-6,6),y:s.y+rand(-6,6),vx:0,vy:8,t:0,l:.4,c:'#d8f6ff',z:2})}
        else if(s.k==='flame'&&Math.random()<.8)G.fx.push({k:'p',x:s.x+rand(-4,4),y:s.y+rand(-4,4),vx:0,vy:-20,t:0,l:.35,c:pick(['#ff7a3c','#ffd76b','#ff9a4c']),z:3});
        const seen=s.seen||(s.seen=new Set());for(const[a,b]of s.k==='gale'?[[0,0],[-s.vy*.06,s.vx*.06],[s.vy*.06,-s.vx*.06]]:[[0,0]]){const o=ar.obj((s.x+a)/TS|0,(s.y+b)/TS|0);if(o&&!seen.has(o)&&o.sol){seen.add(o);const h=hitObj(o,s.el,s.vx,s.vy);if(s.k==='flame'&&o.k!=='tree'||!s.pierce&&!h&&o.k!=='bush'){s.t=99;puff(s.x,s.y,'#ff9a4c',10,70);break}}}}
      else if(ar.blk[ty*ar.w+tx]&&s.t>.12){s.t=99;continue}}
    if(foe){if(hyp(s.x-p.x,s.y-(p.y-5))<s.r+(G.sail?15:6)){if(hurt(s.d,s.x,s.y))s.t=99}}
    else if(s.own!=='other')for(const e of G.foes){if(e.gone||s.hit?.has(e))continue;if(hyp(s.x-e.x,s.y-(e.y-4))<s.r+FOE[e.k][4]){hitFoe(e,s.d,Math.atan2(s.vy,s.vx),s.el,s.el==='gale'?150:70);if(s.pierce)s.hit.add(e);else{s.t=99;break}}}
    if(!foe&&s.k==='gale')for(const o of G.shots)if(o.own==='foe'&&hyp(o.x-s.x,o.y-s.y)<22){o.own=s.own;o.vx=s.vx*.8;o.vy=s.vy*.8;o.d=3;o.t=0;o.el='gale'}}
  G.shots=G.shots.filter(s=>s.t<s.l)}
