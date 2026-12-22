'use strict';
/* ---------- online co-op ----------
   Every player sends one small message about 14 times a second: where they are, their story flags and their last few events.
   In each place, one player's device runs the foes and the others follow it. Lost messages don't matter: the next one replaces them. */
const FK=Object.keys(FOE),B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const packF=()=>{const a=new Uint8Array(Math.ceil(FLAGS.length/6));for(const f of G.F){const i=FIX[f];a[i/6|0]|=1<<i%6}return[...a].map(v=>B64[v]).join('')};
const unpackF=s=>{const o=[];for(let i=0;i<s.length;i++){const v=B64.indexOf(s[i]);if(v>0)for(let b=0;b<6;b++)if(v>>b&1&&FLAGS[i*6+b])o.push(FLAGS[i*6+b])}return o};
const Net={on:false,host:false,join:false,code:'',tr:null,id:'me',peers:new Map(),ev:[],seq:1+Math.random()*1e6|0,acc:0,room:null,tried:false,lobby:[],
  async claudeRoom(){if(this.room||this.tried)return this.room;try{this.room=window.claude?.use?await claude.use('room'):null}catch{}this.tried=true;
    if(this.room)this.room.onPeers(c=>{this.lobby=c.peers.filter(p=>!p.sameTab&&p.presence?.open&&typeof p.presence.open.c==='string').map(p=>({c:String(p.presence.open.c).slice(0,4),n:String(p.presence.open.n||'Someone').slice(0,12)}));UI.lobby()},()=>{this.room=null});return this.room},
  announce(o){try{this.room?.presence({open:o?{c:this.code,n:G.P.n}:null})?.catch?.(()=>{})}catch{}},
  async open(code,host){this.close();const h=(id,o)=>this.recv(id,o),bye=id=>this.gone(id);let tr;
    if(location.hash==='#local')tr=TrLocal(code,h,bye);else if(await this.claudeRoom())tr=await TrClaude(this.room,code,h,bye);else tr=await TrPeer(code,host,h,bye);
    this.tr=tr;this.on=true;this.host=host;this.join=!host;this.code=code;this.id=tr.id;this.ev=[];this.peers.clear();if(host)this.announce(1)},
  close(){if(!this.on)return;this.announce(null);try{this.tr.close()}catch{}this.on=false;this.host=false;this.join=false;this.tr=null;this.peers.clear()},
  near(){let n=0;const z=G.zoneId();for(const p of this.peers.values())if(p.z===z)n++;return n},
  gone(id){const p=this.peers.get(id);if(!p)return;this.peers.delete(id);UI.toast(p.n+' left','');hudSync(true);if(p.h&&!this.host)UI.lostHost()},
  recv(id,o){if(!o||typeof o!=='object'||!Array.isArray(o.p))return;let p=this.peers.get(id);const now=performance.now(),nw=!p;
    if(!p){if(this.peers.size>=3)return;p={id,seq:-1,x:+o.p[0]||0,y:+o.p[1]||0,walk:0,fr:0};this.peers.set(id,p)}
    p.t=now;p.n=String(o.n||'Wren').slice(0,12);p.h=!!o.h;p.age=+o.g||0;p.z=String(o.z||'').slice(0,12);p.L=(Array.isArray(o.l)?o.l:[]).map(v=>v|0);const a=o.p.map(v=>+v||0);[p.tx,p.ty,p.f,p.mov,p.hp,p.mhp,p.sw,p.a,p.sail,p.sa,p.w]=a;p.w=Object.keys(WEAP)[p.w|0]||'courier';
    if(hyp(p.tx-p.x,p.ty-p.y)>130){p.x=p.tx;p.y=p.ty}
    if(nw){UI.toast(p.n+' joined','');Snd.play('rev');hudSync(true)}
    if(typeof o.f==='string'&&o.f.length<200){
      if(this.join){if(p.h){this.join=false;UI.adopt(unpackF(o.f),+o.d||0,p)}}
      else if(o.f!==p.lf&&!o.j){p.lf=o.f;for(const f of unpackF(o.f))if(!G.F.has(f))G.flag(f)}}
    if(p.h&&!this.host&&o.d&&Math.abs(o.d-G.tod)>.02)G.tod=+o.d||0;
    if(G.on&&p.z===G.zoneId()&&Array.isArray(o.e)&&!isAuth())this.foes(o.e,p);
    const ev=Array.isArray(o.v)?o.v:[];if(p.seq<0){p.seq=ev.length?+ev[ev.length-1][0]:0;return}
    for(const e of ev)if(Array.isArray(e)&&e[0]>p.seq){p.seq=e[0];try{netEvent(e,p)}catch(x){console.warn('bad event',x)}}},
  foes(l,p){if(p.z==='sky'&&hyp(p.x-G.p.x,p.y-G.p.y)>600)return;const seen=new Set();for(const q of l.slice(0,40)){if(!Array.isArray(q))continue;const[id,k,x,y,hp,st,a,d,z,b,sp,mh]=q.map(v=>+v||0),K=FK[k];if(!K||this.dead?.has(id))continue;seen.add(id);let e=G.foes.find(e=>e.id===id&&e.k===K);if(!e){e=spawn(K,x,y,sp,null);G.nid--;e.id=id;G.nid=Math.max(G.nid,id+1);e.born=G.t-1}
      if(!e.nx||hyp(e.x-x,e.y-y)>80){e.x=x;e.y=y}e.nx=x;e.ny=y;e.hp=Math.max(.1,hp);e.st=st;e.sg=Math.sign((a-e.a)||e.sg||1);e.a=a;e.d=d;e.z=z;e.boss=!!(b&1);e.sp=sp;if(mh)e.mhp=mh;if(b&2)e.fz=G.t+.3;const s=G.zone?.sp?.[sp];if(s){e.camp=s.camp}}
    G.foes=G.foes.filter(e=>seen.has(e.id))},
  send(...e){if(this.on){const r=[++this.seq,...e];r.at=performance.now();this.ev.push(r)}},
  tick(dt){if(!this.on)return;this.acc+=dt;if(this.acc<.07)return;this.acc=0;const now=performance.now();this.ev=this.ev.filter(e=>now-e.at<1300).slice(-50);const p=G.p,P=G.P,s=G.ship;
    const o={n:P.n,h:this.host?1:0,z:G.zoneId(),l:[P.coat,P.skin,P.hair,P.style],p:[Math.round(p.x*10)/10,Math.round(p.y*10)/10,p.f,p.mov|0,Math.max(0,p.hp),P.mhp,p.sw>0?1:0,+p.a.toFixed(2),G.sail?1:0,+(s.a||0).toFixed(2),Object.keys(WEAP).indexOf(P.w)],f:packF(),d:+G.tod.toFixed(3),g:+(G.zAge||0).toFixed(1),v:this.ev};
    if(this.join)o.j=1;if(isAuth()&&[...this.peers.values()].some(q=>q.z===o.z))o.e=G.foes.slice(0,30).map(e=>[e.id,FK.indexOf(e.k),e.x|0,e.y|0,Math.ceil(e.hp),e.st,+(e.a||0).toFixed(2),+(e.d%TAU).toFixed(1),e.z|0,(e.boss?1:0)|(e.fz>G.t?2:0),e.sp,Math.ceil(e.mhp)]);
    let n=JSON.stringify(o).length;while(n>3700&&o.v.length>4){o.v=o.v.slice(Math.ceil(o.v.length/4));n=JSON.stringify(o).length}while(n>3800&&o.e?.length>8){o.e=o.e.slice(0,-4);n=JSON.stringify(o).length}
    this.tr.send(o);for(const[id,q]of this.peers)if(now-q.t>12000)this.gone(id)}};
/* smooth other players between messages */
function netPeers(dt){for(const p of Net.peers.values()){if(p.tx===undefined)continue;p.x+=(p.tx-p.x)*Math.min(1,dt*13);p.y+=(p.ty-p.y)*Math.min(1,dt*13);if(p.mov)p.walk+=dt*8;p.swv=p.sw?Math.min(1,(p.swv||0)+dt*4):0}}
function netEvent(e,p){const[,t,...a]=e,zid=G.zoneId();switch(t){
  case'c':if(PINFO[a[0]]&&a[4]===zid){magic(a[0],+a[1]||0,(+a[2]||0)-2,+a[3]||0,'other')}break;
  case'd':if(a[0]===zid&&isAuth()){const f=G.foes.find(f=>f.id===a[1]);if(f)hitFoe(f,clamp(+a[2]||0,0,60),+a[3]||0,String(a[4]),clamp(+a[5]||0,0,300),p)}break;
  case'k':if(a[0]===zid){(Net.dead||(Net.dead=new Set())).add(a[1]);const f=G.foes.find(f=>f.id===a[1]);if(f){f.gone=true;const z=G.zone;puff(f.x,f.y,'#fff',f.boss?60:14,f.boss?140:60);Snd.play('die');dropFor(f);if(z&&f.sp>=0)z.dead.add(f.sp);if(f.boss&&z?.dun==='d6')setTimeout(ending,1400)}setTimeout(()=>Net.dead.delete(a[1]),4000)}break;
  case's':if(a[0]===zid&&!isAuth())G.shots.push({k:String(a[6]),x:+a[1],y:+a[2],vx:Math.cos(a[3])*a[4],vy:Math.sin(a[3])*a[4],own:'foe',t:0,l:clamp(+a[8]||1,0,4),r:4,d:clamp(+a[5]||1,0,4),c:/^#\w{3,6}$/.test(a[7])?a[7]:'#fff',sky:G.sail});break;
  case't':if(a[0]===zid&&!isAuth())tele(+a[1],+a[2],clamp(+a[3],0,60),clamp(+a[4],0,3),clamp(+a[5],0,4),/^#\w{3,6}$/.test(a[6])?a[6]:'#fff',false);break;
  case'o':if(a[0]===zid){const o=G.zone?.objs[a[1]|0];if(o)hitObj(o,'net',0,0)}break;
  case'b':if(a[0]===zid){const o=G.zone?.objs[a[1]|0];if(o?.k==='block'&&!o.gone&&(o.tx!==a[2]||o.ty!==a[3])&&Math.abs(o.tx-a[2])+Math.abs(o.ty-a[3])<3)shove(o,Math.sign(a[2]-o.tx),Math.sign(a[3]-o.ty))}break;
  case'sb':if(zid==='sky'&&hyp(a[0]-G.p.x,a[1]-G.p.y)<500)G.shots.push({k:'ball',x:+a[0],y:+a[1],vx:Math.cos(a[2])*270,vy:Math.sin(a[2])*270,own:'other',t:0,l:.9,r:5,d:0,el:'hit',sky:1});break;
  case'hi':G.flash(p.x,p.y-28,'!','#ffd76b');Snd.play('chime');break}}
/* three ways to connect: Claude's live room, two tabs of one browser, or straight between browsers when hosted elsewhere */
async function TrClaude(room,code,h,bye){const r=await room.join('sky-'+code.toLowerCase());let id='me'+Math.random();const me=r.peers().find(p=>p.sameTab);if(me)id=me.peer;
  r.onPeers(c=>{for(const p of c.joined.concat(c.updated))if(!p.sameTab&&p.presence.p)h(p.peer,p.presence);for(const p of c.left)bye(p.peer)},()=>Net.on&&UI.lostHost());
  return{id,send(o){r.presence({e:null,j:null,...o}).catch(()=>{})},close(){r.leave().catch(()=>{})}}}
function TrLocal(code,h,bye){const b=new BroadcastChannel('skyship-'+code),id='t'+Math.random().toString(36).slice(2,8);b.onmessage=e=>e.data.bye?bye(e.data.id):h(e.data.id,e.data.o);return{id,send(o){b.postMessage({id,o:JSON.parse(JSON.stringify(o))})},close(){b.postMessage({id,bye:1});b.close()}}}
function TrPeer(code,host,h,bye){return new Promise((res,rej)=>{const go=()=>{const pre='skyship-v1-',P=host?new Peer(pre+code):new Peer(),con=new Map();let ok=false;const fail=m=>{if(!ok){ok=true;try{P.destroy()}catch{}rej(new Error(m))}};setTimeout(()=>fail('Could not connect. Check the code and your internet.'),15000);
      const tr={send(o){for(const c of con.values())if(c.open)c.send({id:P.id,o})},close(){P.destroy()}};
      const wire=c=>{c.on('data',d=>{if(!d||typeof d!=='object')return;const id=host?c.peer:d.id;if(d.bye)bye(id);else h(id,d.o);if(host)for(const x of con.values())if(x!==c&&x.open)x.send({id,o:d.o})});c.on('close',()=>{con.delete(c.peer);bye(c.peer);if(host)for(const x of con.values())if(x.open)x.send({id:c.peer,bye:1})})};
      P.on('error',e=>fail(e.type==='unavailable-id'?'That code is taken. Try again.':e.type==='peer-unavailable'?'No game with that code.':'Could not connect.'));
      P.on('open',()=>{tr.id=P.id;if(host){ok=true;res(tr)}else{const c=P.connect(pre+code,{serialization:'json'});c.on('open',()=>{con.set(c.peer,c);wire(c);ok=true;res(tr)})}});
      if(host)P.on('connection',c=>{if(con.size>=3)return c.on('open',()=>c.close());c.on('open',()=>{con.set(c.peer,c);wire(c)})})};
    if(window.Peer)go();else{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';s.onload=go;s.onerror=()=>rej(new Error('Co-op is not available here.'));document.head.append(s)}})}
