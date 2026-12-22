'use strict';
/* ---------- pixel art, drawn from shaded primitives at real pixel size ---------- */
function hex(h){if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function toHsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return[0,0,l];const s=l>.5?d/(2-mx-mn):d/(mx+mn);return[(mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4)*60,s,l]}
function fromHsl(h,s,l){h=(h%360+360)%360;s=clamp(s,0,1);l=clamp(l,0,1);const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return[f(0),f(8),f(4)]}
const css=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;
/* five-step ramp: shadows lean violet, highlights lean warm */
const RC={};function ramp(h){return RC[h]||(RC[h]=(()=>{const[H,S,L]=toHsl(hex(h)),sh=(t,k)=>H+angDiff(H/360*TAU,t/360*TAU)/TAU*360*k;
  return[[sh(265,.3),S*.95,L*.36],[sh(265,.16),S,L*.62],[H,S,L],[sh(55,.12),S*.95,L+(1-L)*.24],[sh(55,.24),S*.9,L+(1-L)*.55]].map(a=>fromHsl(...a))})())}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;c.g=c.getContext('2d',w<200&&h<200?{willReadFrequently:true}:undefined);c.g.imageSmoothingEnabled=false;return c}
function mk(w,h,fn,out='#140d20'){const c=cv(w,h),g=c.g,im=g.createImageData(w,h),D=im.data;
  const px=(x,y,k)=>{x|=0;y|=0;if(x<0||y<0||x>=w||y>=h)return;if(typeof k==='string')k=hex(k);const i=(y*w+x)*4;if(!k){D[i+3]=0;return}D[i]=k[0];D[i+1]=k[1];D[i+2]=k[2];D[i+3]=255};
  const p={w,h,px,
    r(x,y,a,b,k){if(typeof k==='string')k=hex(k);for(let j=0;j<b;j++)for(let i=0;i<a;i++)px(x+i,y+j,k)},
    o(cx,cy,rx,ry,k){if(typeof k==='string')k=hex(k);for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;if(a*a+b*b<=1)px(x,y,k)}},
    ball(cx,cy,rx,ry,R){if(typeof R==='string')R=ramp(R);for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry,q=a*a+b*b;if(q>1)continue;
      const l=-a*.5-b*.66+Math.sqrt(1-q)*.56,d=BAYER[((y&3)<<2)|(x&3)]*.16;px(x,y,R[clamp(Math.floor((l+d+.62)*2.9),0,4)])}},
    l(x0,y0,x1,y1,k,t=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)this.r(Math.round(lerp(x0,x1,i/n)-(t-1)/2),Math.round(lerp(y0,y1,i/n)-(t-1)/2),t,t,k)},
    /* faceted spike from base centre to tip */
    spike(x0,y0,x1,y1,wd,R){if(typeof R==='string')R=ramp(R);const n=Math.ceil(hyp(x1-x0,y1-y0)*1.5),nx=-(y1-y0),ny=x1-x0,m=hyp(nx,ny)||1;for(let i=0;i<=n;i++){const t=i/n,W=wd*(1-t);for(let s=-W;s<=W;s+=.5)px(lerp(x0,x1,t)+nx/m*s,lerp(y0,y1,t)+ny/m*s,R[s<-W*.35?3:s<W*.3?2:1])}},
    mir(){for(let y=0;y<h;y++)for(let x=0;x<w>>1;x++){const i=(y*w+x)*4,j=(y*w+w-1-x)*4;for(let k=0;k<4;k++)D[j+k]=D[i+k]}}};
  fn(p);
  if(out){const o=hex(out),A=new Uint8Array(w*h);for(let i=0;i<w*h;i++)A[i]=D[i*4+3]?1:0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A[y*w+x]&&((x&&A[y*w+x-1])||(x<w-1&&A[y*w+x+1])||(y&&A[(y-1)*w+x])||(y<h-1&&A[(y+1)*w+x])))px(x,y,o)}
  g.putImageData(im,0,0);return c}
function tint(s,f){const c=cv(s.width,s.height);const im=s.g.getImageData(0,0,s.width,s.height),D=im.data;for(let i=0;i<D.length;i+=4)if(D[i+3]){const k=f(D[i],D[i+1],D[i+2]);D[i]=k[0];D[i+1]=k[1];D[i+2]=k[2]}c.g.putImageData(im,0,0);return c}
const deadCol=(r,g,b)=>{const l=(r*.3+g*.55+b*.15);return[l*.52+16,l*.52+15,l*.66+28]};
const flashOf=s=>s.fl||(s.fl=tint(s,()=>[255,250,235])),deadOf=s=>s.dd||(s.dd=tint(s,deadCol));
const memo=f=>{const m=new Map();return(...a)=>{const k=a.join();let v=m.get(k);if(!v)m.set(k,v=f(...a));return v}};


/* ---------- people ---------- dir: 0 down, 1 up, 2 right (flip for left). f: 0-3 walk frames, 4 swing */
const COATS=[['Courier blue','#3d78c8','#ffcf5a'],['Moss','#4f8f4a','#f4e3a0'],['Ember','#d1523a','#ffd76b'],['Plum','#8b4fa8','#8ff0d0'],['Slate','#56627e','#ff8a6a'],['Sunny','#e0a22e','#5a7fd8'],['Snowdrift','#cfe4f4','#e0506a'],['Cartographer','#3a8f86','#ffb0d0'],['Clockwork','#b8863a','#7fe0ff'],['Maestro','#c83a8a','#ffe05a']];
const HAIRS=['#5a3a28','#2c2030','#e0a040','#b5532e','#e8e4ee','#4fa8a0'],SKINS=['#f6d3b0','#f0c8a0','#d8a47c','#b87a50','#8a5a3c','#5f3b2a'],STYLES=['short','long','spiky','curly','bun','mohawk'];
/* gentler shading, for faces */
const SO={},soft=h=>SO[h]||(SO[h]=(()=>{const r=ramp(h),m=(a,b,t)=>a.map((v,i)=>Math.round(lerp(v,b[i],t)));const d=m(r[2],r[1],.42);return[d,d,r[2],m(r[2],r[3],.6),m(r[2],r[3],.9)]})());
function person(p,L,dir,f,o={}){const[sk,hc,st,ou,ex]=L,H=ramp(hc),S=soft(sk),kid=ex==='kid'?2:0,bob=(f===1||f===3)?1:0,step=[0,1,0,-1,0][f];
  if(ex==='snow'){p.ball(10,19,7,6,'#e8f2fa');p.ball(10,9,5.5,5.5,'#f4faff');p.r(7,8,2,2,'#2a2438');p.r(11,8,2,2,'#2a2438');p.r(7,12,6,1,'#2a2438');if(o.nose)p.r(9,10,5,2,'#ff8a3c');p.r(5,14,10,2,'#d8583f');p.l(3,17,0,13,'#6b4a32');p.l(17,17,19,12,'#6b4a32');return}
  if(ex==='fox'){p.ball(10,19,6,5,'#e8843c');p.ball(3,17,3,5,'#e8843c');p.o(3,13,2,2,'#fff');p.ball(10,11,6,5,'#e8843c');p.spike(5,8,4,2,2.4,'#e8843c');p.spike(15,8,16,2,2.4,'#e8843c');p.o(10,14,3.4,2,'#fff');p.r(9,12,2,2,'#2a1a20');p.r(6,10,2,2,'#2a1a20');p.r(12,10,2,2,'#2a1a20');p.o(10,21,3,3,'#fff');return}
  if(ex==='robot'){p.r(6,21,3,4,'#5a6478');p.r(11,21,3,4,'#5a6478');p.r(4,13,12,9,ramp(ou)[2]);p.r(4,13,12,2,ramp(ou)[3]);p.r(14,13,2,9,ramp(ou)[1]);p.o(10,18,2.5,2.5,'#7fe0ff');p.r(4,4,12,8,S[2]);p.r(4,4,12,2,S[3]);p.r(6,7,3,3,'#1a2030');p.r(11,7,3,3,'#1a2030');p.px(7,8,'#7fffb0');p.px(12,8,'#7fffb0');p.r(9,0,2,4,'#8f9db5');p.o(10,1,1.6,1.6,'#ff5a5a');p.r(1,14+bob,3,6,S[1]);p.r(16,15-bob,3,6,S[1]);return}
  const y=bob+kid,tr=ramp(o.legs||'#3a3450'),O=ramp(ou),bt='#4a3024';
  if(dir===2){p.r(7+step*2,20,3,3,tr[1]);p.r(7+step*2,23,4,2,bt);p.r(10-step*2,20,3,3,tr[2]);p.r(10-step*2,23,4,2,bt)}
  else{p.r(6,20,3,3+(step>0?-1:0),tr[2]);p.r(6,23-(step>0?1:0),3,2,bt);p.r(11,20,3,3+(step<0?-1:0),tr[2]);p.r(11,23-(step<0?1:0),3,2,bt)}
  p.ball(10,17+y*.6,dir===2?4:5,4.6-kid*.4,ou);p.r(dir===2?6:5,19+(kid?1:0),dir===2?8:10,1,O[0]);
  if(o.scarf){const sc=ramp(o.scarf);if(dir===2){p.r(6,13+y,8,2,sc[2]);p.l(6,14+y,1,16+y+(f&1),sc[2],2);p.px(1,17+y,sc[1])}else if(dir===1){p.r(6,13+y,8,2,sc[2]);p.l(11,15+y,13,20+y+(f&1),sc[2],2)}else{p.r(6,13+y,8,2,sc[2]);p.r(6,13+y,8,1,sc[3]);p.r(12,15+y,2,3,sc[1])}}
  if(dir!==2){p.ball(4.6,17+y*.6+step*.6,1.9,2.8,ou);p.ball(15.4,17+y*.6-step*.6,1.9,2.8,ou);p.r(4,19+y*.6+step,2,2,S[2]);p.r(15,19+y*.6-step,2,2,S[2])}else{p.ball(10,17+y*.6,1.9,2.6,ou);p.r(9-step,19+y*.6,2,2,S[2])}
  const h=y;
  if(st==='long')dir===1?p.ball(10,11+h,6,6,hc):(p.ball(5,11+h,2.6,5,hc),dir===2||p.ball(15,11+h,2.6,5,hc));
  if(st==='bun')p.ball(dir===2?6:10,1.8+h,2.8,2.3,hc);
  if(dir===1){p.ball(10,8+h,6,5.8,st==='bald'||st==='mohawk'?S:hc)}
  else{p.ball(10,8.4+h,6,5.6,S);
    if(st!=='bald'&&st!=='mohawk'){for(let yy=2;yy<(dir===2?11:8);yy++)for(let xx=3;xx<17;xx++){const a=(xx+.5-10)/6.5,b=(yy+.5-8)/6.4;if(a*a+b*b>1)continue;const fr=dir===2?(xx>9?5.4-(xx-9)*.2:11):(5.4+Math.abs(xx-9.5)*.32+(xx%3===0?.8:0));if(yy<fr)p.px(xx,yy+h,H[yy<4?3:yy<(dir===2?8:5)?2:1])}}
    const ey=9+h;if(dir===2){p.r(12,ey,2,3,'#241a30');p.px(13,ey,'#fff');p.px(15,ey+1,S[1])}else{p.r(6,ey,2,3,'#241a30');p.r(12,ey,2,3,'#241a30');p.px(6,ey,'#fff');p.px(12,ey,'#fff');p.px(5,ey+3,S[1]);p.px(14,ey+3,S[1])}
    if(st==='beard'){const b=dir===2?12:10;p.o(b,13+h,dir===2?3.6:5,3,H[2]);p.o(b,12+h,2,1,H[1]);p.r(b-3,14+h,6,1,H[3])}
    if(ex==='glasses'){if(dir===2){p.r(11,ey-1,4,1,'#f4e0a0');p.r(11,ey+3,4,1,'#f4e0a0');p.px(11,ey+1,'#f4e0a0')}else for(const x of[5,11]){p.r(x,ey-1,4,1,'#f4e0a0');p.r(x,ey+3,4,1,'#f4e0a0');p.r(x-1,ey,1,3,'#f4e0a0');p.r(x+4,ey,1,3,'#f4e0a0')}}}
  if(st==='spiky')for(const[a,b,c,d]of[[5,5,3,0],[9,3,8,-1],[13,4,15,0],[15,7,18,4]])p.spike(a,b+h,c,Math.max(0,d+h),2.2,hc);
  if(st==='curly')for(const[a,b]of[[5,5],[9,3],[14,5],[4,9]].concat(dir?[[15,9]]:[[16,9]]))p.ball(a,b+h,2.6,2.4,hc);
  if(st==='mohawk')p.r(dir===2?5:9,1+h,dir===2?8:3,dir===1?10:4,H[2]),p.r(dir===2?5:9,1+h,dir===2?8:3,1,H[4]);
  if(ex==='hat'||st==='hat'){const c=ex==='hat'&&st!=='hat'?'#2f2a44':'#c8a05a';p.ball(10,4+h,6,3.6,c);p.r(2,5+h,16,2,ramp(c)[1]);p.r(2,5+h,16,1,ramp(c)[3])}
  if(ex==='helmet'){p.ball(10,5+h,6.4,4.6,'#9aa6b8');p.r(4,7+h,12,1,'#5f6a80');p.r(9,0,2,3,'#d8583f')}}
const hero=memo((c,s,h,st,dir,f)=>mk(20,26,p=>person(p,[SKINS[s]||SKINS[0],HAIRS[h]||HAIRS[0],STYLES[st]||STYLES[0],(COATS[c]||COATS[0])[1]],dir,f,{scarf:(COATS[c]||COATS[0])[2]})));
const npcS=memo((id,dir,f,x)=>{const s=mk(20,26,p=>person(p,NPC[id]?.look||id.split('|'),dir,f,{nose:x}));if(id==='ghost'){const c=cv(20,26);c.g.globalAlpha=.75;c.g.drawImage(s,0,0);return c}return s});
const tickS=memo(f=>mk(13,17,p=>{p.spike(6,15,6,0,3,'#ffd76b');p.ball(6,11,4,4,'#ffd76b');p.r(4,10,2,2,'#3a2438');p.r(8,10,2,2,'#3a2438');p.px(6,13,'#3a2438');p.spike(3,9,0,f?5:8,1.6,'#fff3c0');p.spike(9,9,12,f?5:8,1.6,'#fff3c0')}));

/* ---------- foes ---------- f: 0,1 idle/walk, 2 attack */
const slimeA=(a,b,x)=>[20,18,(p,f)=>{const q=f===1?1:f===2?-2:0;p.ball(10,11+q,8+q*.6,6-q*.7,a);if(x)x(p,q);p.r(6,10+q,2,3,'#1e1428');p.r(12,10+q,2,3,'#1e1428');p.px(6,10+q,'#fff');p.px(12,10+q,'#fff');p.r(9,13+q,2,1,'#1e1428');p.o(6,7+q,2,1,ramp(a)[4])}];
const hushA=(a,m,w)=>[24,26,(p,f)=>{const s=f===1?1:0;p.r(8,21,3,4-s,'#4a3a2a');p.r(13,21,3,3+s,'#4a3a2a');p.ball(12,17,5.5,5,a);p.r(7,18,10,1,ramp(a)[0]);p.ball(12,9,6.5,6,a);p.spike(6,7,1,2,2.4,a);p.spike(18,7,23,2,2.4,a);p.o(12,10,4.8,4.2,m);p.r(9,9,2,3,'#1e1428');p.r(14,9,2,3,'#1e1428');p.r(11,12,2,1,'#c84a4a');w(p,f)}];
const knA=(a,g)=>[26,30,(p,f)=>{const s=f===1?1:0;p.r(8,24,4,5-s,'#4a4a60');p.r(14,24,4,4+s,'#4a4a60');p.ball(13,18,7,7,a);p.o(13,18,3,3,'#1e1a2c');p.o(13,18,1.8,1.8,g);p.ball(13,7,6,6,a);p.r(8,6,10,3,'#1e1a2c');p.r(f===2?9:10,7,2,1,g);p.r(15,7,2,1,g);p.r(12,0,2,3,g);p.r(20,12+(f===2?-6:0),2,14,'#cfd6e4');p.r(19,20+(f===2?-6:0),4,2,'#b8863a');p.r(2,12,6,11,ramp(a)[1]);p.r(2,12,6,2,ramp(a)[3]);p.r(4,16,2,3,g)}];
const golA=(a,g)=>[44,44,(p,f)=>{p.ball(15,38,6,5,a);p.ball(29,38,6,5,a);p.ball(22,24,14,13,a);p.ball(6,f===2?10:26+(f?2:0),6,9,a);p.ball(38,f===2?10:26-(f?2:0),6,9,a);p.ball(22,10,8,7,a);p.r(16,9,5,3,g);p.r(24,9,5,3,g);p.o(22,25,4,4,g);p.o(22,25,2,2,'#fff');p.l(14,30,18,35,ramp(a)[0]);p.l(29,16,27,22,ramp(a)[0]);p.o(14,17,3,2,'#6f9a4a');p.o(31,33,3,1.6,'#6f9a4a')}];
const FART={
 slime:slimeA('#5fc46a',0,(p,q)=>p.spike(10,6+q,12,1+q,1.8,'#8fe07a')),emberling:slimeA('#e8643a',0,(p,q)=>{p.spike(7,7+q,5,1+q,2,'#ffb347');p.spike(12,6+q,13,0+q,2.4,'#ffd76b')}),frostling:slimeA('#8fd4f0',0,(p,q)=>{for(const x of[5,10,15])p.spike(x,8+q,x,2+q,1.8,'#e8fbff')}),
 thorn:[24,24,(p,f)=>{p.r(11,14,3,8,'#4a7a3a');p.ball(6,20,5,2.6,'#5f9a4a');p.ball(18,20,5,2.6,'#5f9a4a');p.ball(12,9,7.5,f===2?8:7,'#b0486a');p.o(12,9,f===2?5:3.4,f===2?5:2.4,'#2a1020');for(let i=0;i<6;i++){const a=i/6*TAU;p.spike(12+Math.cos(a)*6,9+Math.sin(a)*6,12+Math.cos(a)*10,9+Math.sin(a)*9,1.6,'#e07a9a')}p.r(8,3,2,2,'#ffe07a');p.r(14,3,2,2,'#ffe07a')}],
 hush:hushA('#6a5a8a','#efe6d4',(p,f)=>{f===2?p.l(18,14,23,6,'#8a5a32',3):p.l(18,18,22,24,'#8a5a32',3)}),archer:hushA('#4a7a6a','#f4d8a0',(p,f)=>{p.l(20,11,22,16,'#8a5a32',1);p.l(22,16,20,22,'#8a5a32',1);p.l(20,11,f===2?16:20,16,'#fff');p.l(20,22,f===2?16:20,16,'#fff')}),
 hushking:[38,40,(p,f)=>{const s=f===1?1:0;p.r(12,33,5,6-s,'#4a3a2a');p.r(21,33,5,5+s,'#4a3a2a');p.ball(19,26,10,9,'#8a3a4a');p.r(9,28,20,2,'#e0b23a');p.ball(19,14,10,9,'#7a4a8a');p.spike(10,12,1,4,4,'#7a4a8a');p.spike(28,12,37,4,4,'#7a4a8a');p.o(19,16,7.5,6.5,'#efe6d4');p.r(14,14,3,4,'#1e1428');p.r(21,14,3,4,'#1e1428');p.r(16,20,6,1,'#c84a4a');for(const x of[12,17,22])p.spike(x+2,7,x+2,0,2.4,'#ffd76b');p.r(11,6,16,2,'#e0b23a');f===2?p.l(29,22,36,8,'#8a5a32',5):p.l(29,26,35,37,'#8a5a32',5)}],
 beetle:[26,20,(p,f)=>{for(const x of[6,12,18])p.l(x,13,x+(f===1?1:-1),18,'#5a4632',2);p.ball(12,10,9,6.5,'#b8863a');p.r(12,4,1,11,'#5a4020');for(const[x,y]of[[8,8],[16,8],[8,13],[16,13]])p.o(x,y,1.5,1.5,'#6a4a28');p.ball(20,12,4,3.6,'#8a6430');p.r(20,11,2,2,f===2?'#ff5a4a':'#7fe0ff');p.spike(22,10,25,f===2?8:5,1.6,'#e8dcc0')}],
 wispf:[20,24,(p,f)=>{p.spike(10,12,f?7:13,1,5,'#a8d8ff');p.spike(6,13,3,6,3,'#a8d8ff');p.spike(14,13,17,6,3,'#a8d8ff');p.ball(10,16,7,6.4,'#8fc4f4');p.ball(10,17,4.6,4.2,'#e8f8ff');p.r(6,14,3,3,'#1e1e3a');p.r(11,14,3,3,'#1e1e3a');if(f===2)p.o(10,19,2,2,'#1e1e3a')}],
 sparkler:[22,24,(p,f)=>{const a='#b07af0';for(let i=0;i<4;i++)p.l(5+i*4,14,4+i*4+(f?1:-1),22,'#7a4ac0',1);p.ball(11,9,8.5,7,a);p.l(8,3,12,7,'#ffe86a',2);p.l(12,7,9,9,'#ffe86a',2);p.l(9,9,13,13,'#ffe86a',2);p.r(5,9,2,3,'#1e1428');p.r(15,9,2,3,'#1e1428');if(f===2)p.o(11,14,3,2,'#fff')}],
 knight:knA('#7f8ba6','#7fe0ff'),knightb:[36,40,(p,f)=>{const s=f===1?1:0;p.r(11,32,5,7-s,'#4a4048');p.r(20,32,5,6+s,'#4a4048');p.ball(18,24,10,10,'#a05a3a');p.o(18,24,4,4,'#241a20');p.o(18,24,2.4,2.4,'#ff8a4a');p.ball(18,10,8,8,'#a05a3a');p.r(11,8,14,4,'#241a20');p.r(13,9,3,2,'#ff8a4a');p.r(20,9,3,2,'#ff8a4a');p.r(16,0,4,4,'#d8583f');p.r(28,f===2?6:15,3,20,'#d8c8b0');p.r(26,f===2?17:26,7,2,'#e0b23a');p.r(2,16,9,15,'#7a4430');p.r(2,16,9,2,'#c88a5a');p.r(5,21,3,4,'#ff8a4a')}],
 golem:golA('#8d8578','#7fffd0'),
 ray:[44,24,(p,f)=>{const w=f?4:0;p.spike(16,12,2,3+w,7,'#5a7fb8');p.spike(28,12,42,3+w,7,'#5a7fb8');p.ball(22,12,10,8,'#6f97d0');p.o(22,15,6,3,'#dfeeff');p.r(17,9,3,3,'#1e1e3a');p.r(24,9,3,3,'#1e1e3a');p.l(22,19,24,23,'#5a7fb8')}],
 zap:[26,28,(p,f)=>{for(let i=0;i<5;i++)for(let y=0;y<11;y++)p.r(4+i*4+Math.sin(y*.8+i+f*2)*1.4,15+y,1.5,1,'#8a5ad8');p.ball(13,10,11,9,'#a884f0');p.o(13,8,5,4,f===2?'#fff':'#ffe86a');p.r(7,12,2,3,'#1e1428');p.r(17,12,2,3,'#1e1428')}],
 maw:[76,62,(p,f)=>{const R='#8a3a34';for(let i=0;i<7;i++)p.spike(12+i*8.6,30-Math.sin(i/6*Math.PI)*8,8+i*10,14-Math.sin(i/6*Math.PI)*12,5,'#6a2c30');p.ball(38,38,32,22,R);for(const[x,y,a,b]of[[14,30,24,42],[62,28,52,40],[34,18,40,26]])p.l(x,y,a,b,'#ffb347',2);
   const o=f===2?13:5;p.o(38,44,20,o+2,'#2a0c14');p.o(38,45,16,o-1,f===2?'#ffd76b':'#ff7a2a');if(f===2)p.o(38,46,9,7,'#fff3c0');for(let i=0;i<6;i++){p.spike(22+i*6.4,43-o,22+i*6.4,49-o,2.8,'#f1dfc3');p.spike(24+i*6,46+o,24+i*6,40+o,2.4,'#f1dfc3')}
   p.o(22,26,5,5,'#ffe27a');p.o(54,26,5,5,'#ffe27a');p.o(23,27,2,3.4,'#2a0c14');p.o(53,27,2,3.4,'#2a0c14');for(const x of[8,62])p.ball(x+3,56,7,5,'#6a2c30')}],
 stag:[64,66,(p,f)=>{const s=f===1?2:0;for(const[x,d]of[[20,s],[27,-s],[38,s],[45,-s]])p.r(x,48+Math.max(0,d),5,15-Math.max(0,d),'#6f8fb8');p.ball(33,40,18,12,'#a8c8e4');p.ball(33,33,14,7,'#e8f6ff');p.ball(46,24,9,9,'#a8c8e4');p.ball(53,28,6,5,'#dff0fc');p.r(47,21,3,3,f===2?'#ff4a5a':'#2a3a6a');p.o(56,28,1.5,1.5,'#2a3a6a');
   for(const[a,b,c,d]of[[42,16,34,4],[38,10,28,8],[36,7,40,0],[48,15,54,3],[51,9,60,7],[53,6,50,0]])p.l(a,b,c,d,'#e8fbff',3),p.l(a,b,c,d,'#9fd8f4',1);p.spike(15,38,8,46,4,'#e8f6ff');for(let i=0;i<5;i++)p.spike(22+i*5,44,22+i*5,53,2.4,'#dff4ff')}],
 moth:[84,60,(p,f)=>{const y=f===1?10:0;for(const s of[-1,1]){p.ball(42+s*22,22+y,18,16-y*.5,'#b8864a');p.ball(42+s*17,42+y*.4,13,11,'#9a6a3a');p.o(42+s*24,20+y,8,7,'#f4e0a0');p.o(42+s*24,20+y,5,4.6,'#3a2438');p.o(42+s*24,19+y,2,2,'#8ff0b0');p.o(42+s*17,43+y*.4,4,4,'#e8c070')}
   p.ball(42,32,7,17,'#e8d8b8');for(let i=0;i<4;i++)p.r(37,30+i*5,10,2,'#a8845a');p.ball(42,16,7,7,'#f4e8d0');p.o(38,16,2.6,3.4,'#2a4a3a');p.o(46,16,2.6,3.4,'#2a4a3a');p.px(37,15,'#fff');p.px(45,15,'#fff');p.l(39,10,30,1,'#a8845a',2);p.l(45,10,54,1,'#a8845a',2)}],
 engine:[72,72,(p,f)=>{p.r(12,56,14,12,'#4c4460');p.r(46,56,14,12,'#4c4460');p.ball(36,40,28,24,'#6a6488');p.r(10,38,52,5,'#3a3450');for(let i=0;i<7;i++)p.o(14+i*7.4,40,1.6,1.6,'#f1d08a');p.ball(36,16,16,12,'#8a84a8');p.r(22,6,28,5,'#b8863a');for(const x of[20,50]){p.r(x,0,3,12,'#b8863a');p.o(x+1,1,3,3,'#c79bff')}
   p.o(36,18,8,7,'#1e1a2c');p.o(36,18,5.5,5,f===2?'#fff':'#ffe86a');p.o(36,52,8,8,'#1e1a2c');p.o(36,52,5.6,5.6,'#c79bff');p.o(36,52,2.6,2.6,'#fff');p.ball(5,42+(f===1?3:0),5,11,'#8a84a8');p.ball(67,42-(f===1?3:0),5,11,'#8a84a8')}],
 ossian:[34,42,(p,f)=>{p.ball(17,30,9,11,'#3a3458');p.r(8,38,18,3,'#2a2440');p.r(15,20,4,20,'#e0b23a');p.o(17,27,3.4,3.4,'#f4e8c0');p.l(17,27,17,25,'#2a2440');p.l(17,27,19,27,'#2a2440');p.ball(17,11,7,7,'#e6c4a4');p.ball(17,6,7.4,4.6,'#dcd8e8');p.o(17,18,5,5,'#dcd8e8');p.o(17,16,2,1,'#a8a0b8');p.r(12,10,3,3,'#1e1a2c');p.r(19,10,3,3,'#1e1a2c');p.r(11,9,5,1,'#e0b23a');p.r(18,9,5,1,'#e0b23a');
   f===2?(p.ball(6,18,2.6,4,'#3a3458'),p.l(4,16,4,0,'#ffd76b',3),p.ball(28,18,2.6,4,'#3a3458')):(p.ball(7,28,2.8,5,'#3a3458'),p.ball(27,28,2.8,5,'#3a3458'),p.l(29,40,29,14,'#ffd76b',3),p.spike(29,16,29,7,3,'#ffe9a0'))}]};
const foeS=memo((k,f)=>{const a=FART[k]||FART.slime;return mk(a[0],a[1],p=>a[2](p,f))});
/* ---------- ships, seen from above, turned to 24 angles ---------- */
const SHIPC={me:['#a8683c','#f4ecdc','#3d78c8'],pirate:['#5a3a3a','#3a3448','#d8483f'],vexship:['#4a2a38','#a02838','#ffd76b']};
const shipB=memo((k,sz,col)=>mk(72*sz|0,48*sz|0,p=>{const[h,s]=SHIPC[k],c=col||SHIPC[k][2],W=72*sz,H2=24*sz,M=13*sz,R=ramp(h),D=ramp('#dca868');
  const hw=t=>t<.16?M*(.62+.38*Math.sin(t/.16*Math.PI/2)):t<.5?M:M*Math.sqrt(Math.max(0,1-((t-.5)/.5)**2.3));
  for(let x=0;x<W;x++){const t=x/W,w=hw(t);if(w<1)continue;for(let y=-w;y<=w;y++){const e=w-Math.abs(y);p.px(x,H2+y,e<1.6||x<2?R[1]:e<3.4||x<4?R[y<0?4:2]:D[(((y+60)|0)%4===0)?1:((x*3+((y+60)/4|0)*17)|0)%31===0?1:y<0?3:2])}}
  /* cabin, hatch, cannons, wheel */p.r(W*.07,H2-M*.55,W*.17,M*1.1,R[1]);p.r(W*.08,H2-M*.5,W*.15,M,R[3]);p.r(W*.08,H2-M*.5,W*.15,2,R[4]);p.r(W*.12,H2-2*sz,5*sz,4*sz,'#ffe08a');p.r(W*.37,H2-3*sz,6*sz,6*sz,R[0]);p.r(W*.385,H2-2*sz,4*sz,4*sz,R[2]);
  for(const y of[-1,1])for(const x of[.34,.62])p.r(W*x,H2+y*(M+.5)-1.5*sz,4*sz,3*sz,'#3a3a48');
  const S=ramp(s),C=ramp(c),sail=(x0,hh,th)=>{p.r(x0-1,H2-hh-1,2*sz,hh*2+2,'#5a3a28');for(let i=-hh;i<=hh;i++){const u=i/hh,b=(1-u*u)*5*sz,m=Math.abs(u)<.34;for(let j=0;j<th+b;j++){const q=j/(th+b);p.px(x0+1+j,H2+i,(m?C:S)[q<.2?2:q<.62?4:q<.86?3:1])}}};
  sail(W*.28,M*1.05,4*sz);sail(W*.54,M*1.5,6*sz);
  p.r(W*.88,H2-.5*sz,W*.12,sz+.5,R[3]);p.o(W*.9,H2,2*sz,2*sz,'#ffd76b')}));
const shipS=memo((k,a,sz,col)=>{const b=shipB(k,sz,col),n=Math.ceil(hyp(b.width,b.height))+2,c=cv(n,n);const S=b.g.getImageData(0,0,b.width,b.height).data,im=c.g.createImageData(n,n),D=im.data,co=Math.cos(-a/24*TAU),si=Math.sin(-a/24*TAU);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=x-n/2+.5,dy=y-n/2+.5,sx=Math.floor(dx*co-dy*si+b.width/2),sy=Math.floor(dx*si+dy*co+b.height/2);if(sx<0||sy<0||sx>=b.width||sy>=b.height)continue;const i=(sy*b.width+sx)*4,j=(y*n+x)*4;D[j]=S[i];D[j+1]=S[i+1];D[j+2]=S[i+2];D[j+3]=S[i+3]}c.g.putImageData(im,0,0);return c});

/* ---------- scenery and things ---------- */
const TREEC={[GRASS]:['#4f9a4a','#6fb84f'],[FOREST]:['#2f7a55','#3f9a5a'],[SNOW]:['#5f8fa0','#dff0f8'],[ASH]:['#5a4048','#7a4a48'],[VIO]:['#6a4fa0','#9a6fd0'],[SAND]:['#5f9a4a','#8ab84a'],[PUFF]:['#d8567a','#f08a9a'],[PATH]:['#4f9a4a','#6fb84f'],[STONE]:['#5f8a6a','#7aa87a']};
const treeS=memo((g,v)=>{const[a,b]=TREEC[g]||TREEC[1];
  if(g===SNOW)return mk(34,48,p=>{p.r(15,38,4,9,'#5b4a4c');for(let i=0;i<4;i++){p.spike(17,43-i*9,17,22-i*7,14-i*2.6,a);p.spike(17,36-i*9,17,24-i*7,9-i*2,b)}});
  if(g===PUFF)return mk(38,42,p=>{const h=v?6:0;for(let y=18+h;y<41;y++)p.r(15-(y>36?1:0),y,8+(y>36?2:0),1,ramp('#efe0cc')[y<22+h?1:2]);p.ball(19,14+h,17,11,v?'#7a6ad0':a);for(const[x,y]of[[9,12],[18,7],[28,12],[20,17]])p.o(x,y+h,3,2.2,'#fff0e8')});
  if(g===ASH)return mk(30,44,p=>{for(const[x,y,c,d,t]of[[15,43,14,20,5],[14,26,5,12,3],[15,22,24,8,3],[5,12,2,4,2],[24,8,28,2,2],[14,20,13,6,2]])p.l(x,y,c,d,a,t),p.l(x-1,y,c-1,d,'#8a6a68',1);if(v)for(const[x,y]of[[4,10],[24,7],[13,7]])p.ball(x,y,4,3,'#c8583a')});
  if(g===SAND)return mk(40,46,p=>{for(let i=0;i<30;i++)p.r(18+Math.sin(i/12)*4,45-i,4,1,ramp('#a8845a')[i%5?2:1]);const x=22,y=14;for(const[dx,dy]of[[-18,4],[-14,-8],[0,-13],[14,-7],[17,5],[-6,9],[8,10]])p.spike(x,y,x+dx,y+dy,5,b)});
  return mk(38,48,p=>{const w='#7a5038';p.r(16,30,6,17,ramp(w)[2]);p.r(16,30,2,17,ramp(w)[3]);p.r(20,30,2,17,ramp(w)[1]);p.r(14,44,10,3,ramp(w)[1]);p.ball(19,20,17,14,a);p.ball(11,16,9,8,b);p.ball(26,13,10,9,b);p.ball(19,9,9,7,b);if(v)for(const[x,y]of[[9,22],[18,16],[28,22],[24,9],[13,12]])p.o(x,y,2,2,g===VIO?'#ffd0ff':g===FOREST?'#ffe07a':'#ff5a5a')})});
const rockS=memo((g,v)=>{const c={[SNOW]:'#b8ccdc',[ASH]:'#6a5258',[VIO]:'#7a6a9a',[SAND]:'#c8a070',[PUFF]:'#a88a9a',[FOREST]:'#6f7f72'}[g]||'#8f8f98';return mk(20,18,p=>{p.ball(10,11,9,6,c);p.ball(7,8,5,5,c);if(v)p.o(12,8,3,1.6,g===SNOW?'#fff':'#6f9a4a');p.l(12,11,15,14,ramp(c)[0])})});
const decoS=memo((g,v)=>mk(14,12,p=>{const gr=(TREEC[g]||TREEC[1])[1];if(v===0)for(let i=0;i<4;i++)p.spike(3+i*2.6,11,2+i*3.2,4+(i%2)*3,1.2,g===SNOW?'#a8c8d8':gr);else if(v===1){p.l(7,11,7,5,'#4a8a4a');p.o(7,4,3,2.6,['#ff8ab0','#ffe07a','#a0c8ff','#ffffff'][g%4]);p.o(7,4,1,1,'#fff3a0')}else if(v===2){p.ball(5,8,3,2.4,'#9a9aa4');p.ball(10,9,2.4,1.8,'#7a7a88')}else{p.l(5,11,5,7,'#efe0cc',2);p.ball(5.5,6,3.5,2.4,'#e0607a');p.l(10,11,10,9,'#efe0cc');p.ball(10.5,8,2,1.5,'#e0607a')}},v===0?'':{[SNOW]:'#7f9ab8',[ASH]:'#33262e',[VIO]:'#3a2a5c',[SAND]:'#a87e50',[PUFF]:'#6a4058'}[g]||'#2a6a3e'));
const bushS=memo(g=>mk(18,16,p=>{const c=TREEC[g]||TREEC[1];p.ball(9,9,8,6,c[0]);p.ball(6,6,4,3.6,c[1]);p.ball(12,7,4,3.6,c[1])}));
const HOUSEC=['#c8543f','#3f7fb0','#8a4fa0','#5a6a8a','#3a3440','#8fb8d0','#d8567a','#2c2a40','#e8e4d8'];
const houseS=memo(v=>v===6?mk(60,64,p=>{for(let y=34;y<62;y++)p.r(16,y,28,1,ramp('#efe0cc')[y<40?1:2]);p.ball(30,22,29,20,'#d8567a');for(const[x,y]of[[14,16],[30,8],[46,18],[26,26],[40,30]])p.o(x,y,4,3,'#fff0e8');p.r(25,46,10,16,'#6b4a32');p.o(30,46,5,4,'#6b4a32');p.px(33,54,'#ffd76b');p.o(39,48,3,3,'#ffe9a0')}):v===8?mk(44,84,p=>{for(let y=20;y<82;y++){const w=11+y*.09;p.r(22-w,y,w*2,1,(y/12|0)%2?ramp('#d8483f')[2]:ramp('#f4ecdc')[3]);p.r(22+w*.4,y,w*.6,1,(y/12|0)%2?ramp('#d8483f')[1]:ramp('#f4ecdc')[2])}p.r(12,10,20,11,'#3a3450');p.r(14,11,16,8,'#ffe9a0');p.r(21,10,2,10,'#3a3450');p.spike(22,10,22,0,12,'#3a4a6a');p.r(17,68,10,14,'#6b4a32')}):mk(60,60,p=>{const R=ramp(HOUSEC[v]||HOUSEC[0]),W=ramp(v===4?'#7a6a6a':v===5?'#c8d8e4':'#ecd9b8');
  p.r(7,32,46,26,W[2]);p.r(7,32,46,3,W[1]);p.r(47,32,6,26,W[1]);for(const x of[7,27,51])p.r(x,32,2,26,'#7a5038');p.r(7,56,46,2,W[0]);
  for(let y=0;y<30;y++){const w=y<4?20+y*1.5:26+(y-4)*.12;for(let x=-w;x<w;x++){const k=(y%6===5)?0:((x+(y/6|0)*4+90|0)%8===0?1:y<8?3:x>w*.5?1:2);p.px(30+x,4+y,R[k])}}p.r(4,33,52,1,R[0]);
  p.r(40,0,7,10,'#8a7a78');p.r(40,0,7,2,'#b0a09c');if(v===5)p.r(6,3,46,3,'#fff');
  p.r(15,42,9,15,'#6b4428');p.r(15,42,9,2,'#8a5a38');p.px(21,50,'#ffd76b');p.r(34,41,12,10,'#5a3a28');p.r(35,42,10,8,'#ffe08a');p.r(39,42,2,8,'#5a3a28');p.r(35,45,10,1,'#5a3a28');p.r(33,51,14,3,'#8a5a38');for(let i=0;i<4;i++)p.o(35+i*3.4,51,1.4,1.4,i%2?'#ff8ab0':'#ffe07a')}));
const doorS=memo((k,open)=>mk(80,64,p=>{const c={d0:'#7a6a5a',d1:'#8a4a40',d2:'#8fb0d0',d3:'#5f8a5a',d4:'#c8a868',d5:'#6a5a9a',d6:'#a08a5a'}[k]||'#9a88b8',R=ramp(c);for(const x of[2,64]){p.r(x,18,14,45,R[2]);p.r(x,18,4,45,R[3]);p.r(x+10,18,4,45,R[1]);p.r(x-2,14,18,5,R[3]);p.r(x-2,58,18,5,R[1])}
  p.r(14,16,52,47,R[1]);p.r(8,4,64,13,R[2]);p.r(8,4,64,3,R[4]);p.r(8,15,64,2,R[0]);p.spike(40,5,40,0,12,c);p.r(26,28,28,35,'#140e1c');p.o(40,29,14,11,'#140e1c');for(let i=0;i<4;i++)p.r(26,51+i*3,28,1,`#${['2a2234','3a3046','4a3e58','5a4c6a'][i]}`);
  const g={d0:'#ffd76b',d1:'#ff7a3c',d2:'#7fdcff',d3:'#8ff0b0',d4:'#ff9ad5',d5:'#c79bff',d6:'#ffd76b'}[k]||'#7fffd0';p.o(40,10,4,4,'#140e1c');p.o(40,10,3,3,g);p.o(39,9,1,1,'#fff')}));
const trialS=memo(d=>mk(34,40,p=>{const c=d?'#8a9a8a':'#6a6aa0';p.ball(17,34,16,5,c);p.ball(17,20,12,16,c);p.r(10,18,14,18,'#140e1c');p.o(17,18,7,7,'#140e1c');p.o(17,8,3,3,d?'#8ff0b0':'#ff9ad5');for(const x of[7,25])for(let i=0;i<3;i++)p.r(x,20+i*5,2,2,d?'#8ff0b0':'#ff9ad5')}));
const THING={
 chest:[18,16,(p,s)=>{const R=ramp('#a8683c');p.r(1,s?6:3,16,s?9:12,R[2]);p.r(1,s?6:3,16,1,R[4]);p.r(1,13,16,2,R[0]);if(s){p.r(1,1,16,4,R[1]);p.r(2,6,14,3,'#1e1420')}else{p.r(1,7,16,1,R[0]);p.r(7,6,4,5,'#ffd76b');p.px(8,8,'#5a3a18');p.px(9,8,'#5a3a18')}p.r(1,s?6:3,2,s?9:12,'#e0b23a');p.r(15,s?6:3,2,s?9:12,'#e0b23a')}],
 torch:[14,24,p=>{p.r(5,9,4,14,'#6a6078');p.r(5,9,1,14,'#948aa8');p.r(2,6,10,4,'#8a7f9c');p.r(2,6,10,1,'#b8aeca');p.r(3,22,8,2,'#4a4258')}],
 utorch:[14,18,p=>{p.r(5,9,4,8,'#8a6a4a');p.r(2,5,10,4,'#c8a068');p.r(2,5,10,1,'#f0d098');p.r(3,16,8,2,'#5a4430')}],
 conduit:[16,28,(p,s)=>{p.r(2,22,12,5,'#4a4460');p.r(2,22,12,1,'#7a7498');p.spike(8,24,8,1,5,s?'#e8d0ff':'#6a5a8a');if(s)p.o(8,14,2,5,'#fff')}],
 mill:[30,38,(p,s)=>{p.r(13,16,4,21,'#7a5a42');p.r(10,35,10,3,'#5a4030');for(let i=0;i<4;i++){const a=i/4*TAU+s*TAU/16;p.spike(15+Math.cos(a+.5)*3,14+Math.sin(a+.5)*3,15+Math.cos(a)*14,14+Math.sin(a)*13,4,'#e8dcc0')}p.o(15,14,2.5,2.5,'#b8863a')}],
 block:[16,20,p=>{const R=ramp('#8a86a4');p.r(0,4,16,10,R[3]);p.r(0,14,16,6,R[1]);p.r(0,4,16,1,R[4]);p.r(2,6,12,6,R[2]);p.r(6,8,4,2,R[0]);p.r(0,19,16,1,R[0])},''],
 lever:[16,18,(p,s)=>{p.ball(8,14,6,3,'#6a6480');p.l(8,13,s?12:4,4,'#b8a890',2);p.o(s?12:4,4,3,3,s?'#8ff0b0':'#ff6a5a')}],
 pot:[14,16,p=>{p.ball(7,9,6,6,'#c87a4a');p.r(4,1,6,3,'#a85a34');p.r(3,1,8,1,'#e8a070');p.r(2,8,10,1,'#f4d8a0')}],
 lamp:[12,28,p=>{p.r(5,8,2,19,'#4a4258');p.r(2,25,8,2,'#3a3448');p.r(2,2,8,8,'#5a4a3a');p.r(3,3,6,6,'#ffe08a');p.r(4,4,3,3,'#fff8d8');p.r(1,1,10,1,'#3a3448')}],
 bramble:[18,20,p=>{for(const[a,b,c,d]of[[1,18,9,3],[17,18,7,6],[3,8,16,12],[2,14,14,3],[8,19,12,8]])p.l(a,b,c,d,'#4a6a3a',3),p.l(a,b,c,d,'#6f9a4a',1);for(const[x,y]of[[4,6],[13,5],[8,11],[14,14],[3,15]])p.spike(x,y,x+(x>8?3:-3),y-3,1.2,'#e8c8a0')}],
 ice:[18,22,p=>{p.r(1,5,16,16,'#8fd0ec');p.r(1,5,16,5,'#c8f0ff');p.r(1,18,16,3,'#5fa0c8');p.l(4,16,10,8,'#fff',2);p.l(11,17,14,13,'#fff');p.spike(5,6,4,0,2.4,'#dff8ff');p.spike(12,6,13,1,2.4,'#dff8ff')}],
 boulder:[20,20,p=>{p.ball(10,11,9.4,8.6,'#9a8f86');p.l(6,6,10,12,'#5a504a');p.l(10,12,15,13,'#5a504a');p.o(13,6,3,1.6,'#6f9a4a')}],
 gate:[16,22,p=>{for(let i=0;i<4;i++){p.r(1+i*4,2,2,19,'#8a86a4');p.r(1+i*4,2,1,19,'#c8c4e0');p.spike(2+i*4,3,2+i*4,0,1.4,'#c8c4e0')}p.r(0,6,16,2,'#5a5670');p.r(0,15,16,2,'#5a5670')},''],
 tgate:[16,22,p=>{for(let i=0;i<4;i++){p.r(1+i*4,2,2,19,'#c8a040');p.r(1+i*4,2,1,19,'#ffe08a')}p.r(0,6,16,2,'#7a5a20');p.o(8,12,4,4,'#fff3c8');p.l(8,12,8,9,'#3a2438');p.l(8,12,10,12,'#3a2438')},''],
 lock:[16,22,(p,s)=>{p.r(0,1,16,21,s?'#7a2a3a':'#8a5a38');p.r(0,1,16,1,'#c89060');p.r(0,8,16,2,'#4a4a58');p.r(0,17,16,2,'#4a4a58');p.r(4,9,8,8,'#ffd76b');p.r(7,11,2,4,'#3a2030');if(s){p.spike(5,9,3,4,1.6,'#ffd76b');p.spike(11,9,13,4,1.6,'#ffd76b')}},''],
 plate:[16,14,(p,s)=>{p.r(1,s?4:2,14,s?9:11,'#5a5670');p.r(2,s?5:2,12,s?7:9,s?'#8ff0b0':'#b0acc8');p.r(4,s?7:4,8,s?3:5,s?'#c8ffd8':'#8a86a4')},''],
 altar:[32,28,p=>{p.r(2,16,28,11,'#6a6480');p.r(2,16,28,2,'#a8a4c0');p.r(2,25,28,2,'#3a3448');p.r(6,10,20,7,'#8a84a4');p.r(6,10,20,2,'#c8c4e0');p.r(8,19,16,3,'#3a3448')}],
 bell:[48,56,p=>{const R=ramp('#d8a43a');p.r(4,4,40,5,'#6b4a32');p.r(4,4,40,1,'#9a7048');p.r(4,4,4,50,'#6b4a32');p.r(40,4,4,50,'#6b4a32');p.r(22,8,4,5,'#8a8498');for(let y=12;y<44;y++){const w=y<18?6+(y-12):y<36?12+(y-18)*.22:16+(y-36)*.7;for(let x=-w;x<=w;x++)p.px(24+x,y,R[x<-w*.6?3:x<-w*.2?4:x<w*.4?2:1])}p.r(7,42,34,2,R[0]);p.o(24,46,4,4,'#8a6a2a');p.r(10,30,28,1,R[1])}],
 way:[22,34,(p,s)=>{const c=s?'#8ff0e0':'#6a7488';p.r(3,28,16,5,'#6a6480');p.r(3,28,16,1,'#a8a4c0');p.r(8,12,6,17,'#8a84a4');p.r(8,12,2,17,'#b8b4cc');p.o(11,8,7,7,'#5a5670');p.o(11,8,5,5,c);p.l(11,8,11,5,'#1e1a2c');p.l(11,8,13,8,'#1e1a2c')}],
 orb:[26,32,p=>{p.r(4,22,18,9,'#6a6480');p.r(4,22,18,2,'#a8a4c0');p.o(13,12,9,9,'#ff9ad5');p.o(13,12,6.4,6.4,'#ffd0ec');p.o(11,9,2.4,2.4,'#fff')}],
 exit:[18,18,p=>{for(let i=0;i<5;i++)p.r(1+i,1+i*3.4,16-i*2,3,ramp('#8a84a4')[Math.min(4,i)])}],
 blade:[22,22,(p,s)=>{for(let i=0;i<8;i++){const a=i/8*TAU+s*.4;p.spike(11+Math.cos(a)*4,11+Math.sin(a)*4,11+Math.cos(a+.3)*10.5,11+Math.sin(a+.3)*10.5,3,'#c8d0e0')}p.o(11,11,5,5,'#8a94a8');p.o(11,11,2,2,'#ff6a5a')}],
 fire:[18,18,p=>{p.l(2,16,15,12,'#6b4a32',3);p.l(2,12,15,16,'#8a5a38',3);p.spike(9,14,9,1,5,'#ff7a3c');p.spike(9,14,10,5,3,'#ffd76b')}],
 rib:[26,44,p=>{for(let i=0;i<30;i++){const a=i/29*Math.PI*.8;p.o(20-Math.sin(a)*15,42-i*1.35,2.4,2.4,ramp('#efe6d4')[i>20?3:2])}p.ball(19,41,5,2.6,'#d8ccb4')}],
 grave:[16,20,p=>{p.r(2,6,12,13,'#8a86a4');p.o(8,7,6,6,'#8a86a4');p.r(3,5,2,13,'#b0acc8');p.r(5,8,6,1,'#5a5670');p.r(7,6,2,6,'#5a5670')}],
 rod:[20,26,p=>{p.r(4,12,3,13,'#6b4a32');p.l(5,12,18,1,'#a8784a',2);p.l(18,1,18,12,'#fff');p.r(1,23,9,2,'#5a4030')}],
 tree0:[60,70,(p,s)=>{const w='#7a5a48';p.r(25,38,10,30,ramp(w)[2]);p.r(25,38,3,30,ramp(w)[3]);p.r(20,64,20,4,ramp(w)[1]);for(const[a,b,c,d]of[[30,42,12,22],[30,40,48,20],[29,40,30,12],[14,24,4,14],[46,22,56,14]])p.l(a,b,c,d,w,4);if(s){for(const[x,y,r]of[[14,24,13],[46,22,13],[30,14,15],[22,30,11],[40,32,11]])p.ball(x,y,r,r*.82,'#f0a0c0');for(let i=0;i<14;i++)p.o(6+(i*17)%50,8+(i*11)%30,1.5,1.5,i%3?'#fff0f8':'#ffe07a')}}],
 lens:[24,30,(p,s)=>{p.r(4,24,16,5,'#6b4a32');if(s){p.o(12,12,10,10,'#b8863a');p.o(12,12,8,8,'#bff0ff');p.l(7,14,14,7,'#fff',2)}else{p.l(6,23,4,14,'#b8863a',2);p.l(18,23,20,16,'#b8863a',2);for(const[a,b]of[[8,22],[13,20],[16,23]])p.spike(a,b,a+2,b-7,2,'#bff0ff')}}],
 hen:[14,14,(p,s)=>{p.ball(6,8,5,4,'#f4f0e8');p.ball(10,4,3,3,'#f4f0e8');p.r(9,0,3,2,'#e0483f');p.r(13,4,1,1,'#ffb347');p.px(11,4,'#1e1428');p.l(5,12,5,13,'#ffb347');p.l(8,12,8,13,'#ffb347');p.spike(2,7,0,s?3:4,2,'#e0dcd0')}],
 cotton:[14,12,(p,s)=>{p.ball(5,7,4,3.6,'#ffffff');p.ball(9,6,4,4,'#f4f8ff');p.ball(7,9,4,2.4,'#dfe8f8')}],
 cat:[16,16,(p,s)=>{p.ball(7,11,5,4,'#4a4258');p.ball(10,6,4,3.6,'#4a4258');p.spike(7,4,7,0,1.6,'#4a4258');p.spike(13,4,13,0,1.6,'#4a4258');p.px(9,6,'#ffe07a');p.px(12,6,'#ffe07a');p.l(2,11,0,s?5:7,'#4a4258',2)}],
 heat:[14,12,p=>{p.ball(7,7,6,5,'#a83a2a');p.l(3,7,7,4,'#ffb347');p.l(7,4,11,8,'#ffd76b')}],
 cub:[14,13,(p,s)=>{p.ball(6,9,4,3.4,'#e8843c');p.ball(9,5,3.6,3.2,'#e8843c');p.spike(7,3,6,0,1.4,'#e8843c');p.spike(12,3,13,0,1.4,'#e8843c');p.px(8,5,'#1e1428');p.px(11,5,'#1e1428');p.o(1.5,s?7:8,1.5,2,'#fff')}],
 cap:[14,14,p=>{p.r(5,7,4,6,'#efe0cc');p.ball(7,5,6,4,'#5ad8c0');p.o(5,4,1,1,'#fff');p.o(9,5,1,1,'#fff')}],
 cog:[14,14,p=>{for(let i=0;i<8;i++){const a=i/8*TAU;p.r(6+Math.cos(a)*5,6+Math.sin(a)*5,3,3,'#b8863a')}p.o(7,7,5,5,'#d8a84a');p.o(7,7,2,2,'#3a2a18')}],
 carrot:[14,10,p=>{p.spike(4,5,13,5,3,'#ff8a3c');p.spike(4,5,0,1,1.4,'#5fb84f');p.spike(4,5,0,8,1.4,'#5fb84f')}],
 kid:[20,26,p=>person(p,['#f0c8a0','#5a3a28','bun','#e0607a','kid'],0,0,{scarf:'#7fe0ff'})],
 coin:[8,8,p=>{p.o(4,4,3.4,3.4,'#ffd76b');p.r(3,2,2,4,'#fff3b0')}],heart:[10,10,p=>{p.o(3,3.6,2.6,2.6,'#ff5a70');p.o(7,3.6,2.6,2.6,'#ff5a70');p.spike(5,4,5,10,4.4,'#ff5a70');p.px(3,3,'#fff')}],mana:[8,10,p=>{p.spike(4,5,4,0,3,'#6fc8ff');p.o(4,6,3,3,'#6fc8ff');p.px(3,5,'#fff')}],
 shard:[12,14,p=>{p.spike(6,8,6,0,4,'#ff5a70');p.spike(6,6,6,13,4,'#ff8a9a')}],mshard:[12,14,p=>{p.spike(6,8,6,0,4,'#6fc8ff');p.spike(6,6,6,13,4,'#b0e4ff')}],
 key:[12,14,p=>{p.o(6,4,3.6,3.6,'#ffd76b');p.o(6,4,1.6,1.6,null);p.r(5,7,2,6,'#ffd76b');p.r(7,10,2,1,'#ffd76b');p.r(7,12,2,1,'#ffd76b')}],bkey:[14,16,p=>{p.o(7,5,4.6,4.6,'#ff7a5a');p.o(7,5,1.8,1.8,'#2a1020');p.r(6,9,2,6,'#ffd76b');p.r(8,11,3,1,'#ffd76b');p.r(8,14,3,1,'#ffd76b');p.spike(4,3,1,0,1.4,'#ffd76b');p.spike(10,3,13,0,1.4,'#ffd76b')}],
 ore:[14,14,p=>{p.ball(7,8,6,5,'#6a7488');p.spike(7,9,7,1,3,'#a9f0ff');p.spike(4,9,2,4,2,'#d8fbff')}],tonicr:[12,14,p=>{p.o(6,9,4.6,4.4,'#e8485f');p.r(5,2,3,4,'#d8e4f0');p.r(4,1,5,2,'#a8784a');p.px(4,8,'#fff')}],tonicb:[12,14,p=>{p.o(6,9,4.6,4.4,'#4a9af0');p.r(5,2,3,4,'#d8e4f0');p.r(4,1,5,2,'#a8784a');p.px(4,8,'#fff')}],
 charm:[14,14,p=>{p.o(7,8,5,5,'#b8863a');p.o(7,8,3.4,3.4,'#8ff0d0');p.r(6,0,2,4,'#e0b23a');p.px(6,7,'#fff')}],scroll:[14,14,p=>{p.r(2,2,10,10,'#f4e8c8');p.r(1,1,12,2,'#c8a068');p.r(1,11,12,2,'#c8a068');p.r(4,5,6,1,'#8a6a4a');p.r(4,7,5,1,'#8a6a4a')}],
 coat:[14,14,p=>{p.r(4,2,6,11,'#c83a8a');p.r(1,3,3,6,'#c83a8a');p.r(10,3,3,6,'#c83a8a');p.r(6,2,2,11,'#ffe05a')}]};
const thing=memo((k,s=0)=>{const a=THING[k];return mk(a[0],a[1],p=>a[2](p,s|0),a[3]===undefined?'#140d20':a[3])});
const weapS=memo(w=>mk(WEAP[w][2]+6,11,p=>{const c=WEAP[w][4],n=WEAP[w][2]+4;if(w==='spear'){p.r(0,5,n-8,2,'#8a5a38');p.spike(n-9,5.5,n,5.5,3.4,c)}else if(w==='anchor'){p.r(0,5,n-4,2,'#6a7488');p.l(n-8,1,n-3,5,c,3);p.l(n-8,9,n-3,5,c,3);p.o(4,5,3,3,c)}else{p.r(0,4,5,3,'#6b4a32');p.r(4,2,2,7,'#e0b23a');p.r(6,4,n-9,3,ramp(c)[2]);p.r(6,4,n-9,1,ramp(c)[4]);p.spike(n-4,5,n,5,2,c)}}));
/* power icons */
const powS=memo(k=>mk(18,18,p=>{const c=PINFO[k][1],R=ramp(c);({stop(){p.o(9,9,7.6,7.6,R[1]);p.o(9,9,6,6,'#2a1c38');p.r(6,5,2,8,c);p.r(10,5,2,8,c)},flame(){p.spike(9,10,10,0,5,c);p.o(9,11,6,6,c);p.o(9,12,3.6,4,'#ffd76b');p.o(9,13,1.8,2,'#fff')},frost(){for(let i=0;i<3;i++){const a=i/3*Math.PI+Math.PI/2;p.l(9-Math.cos(a)*7,9-Math.sin(a)*7,9+Math.cos(a)*7,9+Math.sin(a)*7,c,2)}p.o(9,9,2.4,2.4,'#fff');for(const[x,y]of[[6,3],[11,3],[6,14],[11,14]])p.r(x,y,2,1,'#fff')},gale(){for(const[y,x,w]of[[5,3,10],[9,1,14],[13,4,8]]){p.r(x,y,w,2,c);p.r(x+w-1,y-2,2,3,c)}p.r(4,5,5,1,'#fff')},spark(){p.l(11,1,5,9,c,3);p.l(5,9,12,9,c,3);p.l(12,9,6,16,c,3);p.l(11,2,7,8,'#fff')},rewind(){for(let i=0;i<20;i++){const a=i/20*TAU*.8-1;p.r(8+Math.cos(a)*6.4,8+Math.sin(a)*6.4,2,2,c)}p.spike(12,4,5,3,4,c);p.r(8,6,2,4,'#fff');p.r(8,9,4,2,'#fff')}})[k]()}));
const url=memo((k,a,b)=>{const c=k==='pow'?powS(a):k==='weap'?weapS(a):k==='foe'?foeS(a,0):k==='npc'?npcS(a,0,0):thing(a,b|0);return c.toDataURL()});
