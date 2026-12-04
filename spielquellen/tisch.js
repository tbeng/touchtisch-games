'use strict';
// Shared table runtime. Each exported HTML contains its own copy.
const canvas=document.querySelector('canvas'),screen=canvas.getContext('2d',{alpha:false});
let c=screen,W,H=1000,S=1,B,seats=[],roster=[],P=[],phase='lobby',previous='',count=0,time=0,clock=0,last=0,acc=0,first=true,sound=false,audio,wake,results=[],resultText='',waitUntil=0,fx=[],zones=[],held=new Map();
const PI=Math.PI,TAU=PI*2,cos=Math.cos,sin=Math.sin,hyp=Math.hypot,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>mix(a,b,Math.random()),pick=a=>a[Math.floor(Math.random()*a.length)];
const colors=['#42e9ff','#ff608f','#ffca47','#81f18b','#bd8aff','#ff8944','#5a9eff','#ecfa64'];
const names=['CYAN','PINK','GOLD','GRÜN','LILA','ORANGE','BLAU','LIMETTE'];
function paint(fill,stroke,l=2){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}}
function rect(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,l)}
function dot(x,y,r,f,s,l){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);paint(f,s,l)}
function arc(x,y,r,a,b,col,l){c.beginPath();c.arc(x,y,r,a,b);paint(null,col,l)}
function poly(points,f,s,l,closed=true){c.beginPath();for(const [x,y] of points)c.lineTo(x,y);if(closed)c.closePath();paint(f,s,l)}
function line(x,y,X,Y,col,l=2){poly([[x,y],[X,Y]],null,col,l,false)}
function local(x,y,a,fn,scale=1){c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);fn();c.restore()}
function txt(t,x,y,size,col='#f8fbff',weight=800,font='Arial',max=1e4){c.font=weight+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(String(t),x,y,max)}
function gradient(g,...cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
const grad=(x,y,X,Y,...cols)=>gradient(c.createLinearGradient(x,y,X,Y),...cols),rad=(x,y,r,...cols)=>gradient(c.createRadialGradient(x,y,0,x,y,r),...cols);
function glow(col,blur=14){c.shadowColor=col;c.shadowBlur=blur*S}
function off(){c.shadowBlur=0}
function star(x,y,r,f){poly(Array.from({length:10},(_,i)=>{const a=i*PI/5-PI/2,d=i%2?r*.47:r;return [x+cos(a)*d,y+sin(a)*d]}),f)}
function arrow(x,y,a,r,col){local(x,y,a,()=>poly([[-.42,-.68],[.28,0],[-.42,.68]],null,col,.24,false),r)}
function rng(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function layer(draw,transparent=false){
 const img=document.createElement('canvas');img.width=canvas.width;img.height=canvas.height;
 const old=c;c=img.getContext('2d',{alpha:transparent});setup();try{draw()}finally{c=old}return img
}
function setup(){c.setTransform(S,0,0,S,0,0);c.lineCap='round';c.lineJoin='round'}
function blit(img){c.drawImage(img,0,0,W,H)}
function base(a='#101b32',b='#060a16'){
 c.fillStyle=rad(W/2,500,W*.65,a,b);c.fillRect(0,0,W,H);
}
function clip(fn){c.save();c.beginPath();c.roundRect(B.x,B.y,B.w,B.h,26);c.clip();fn();c.restore()}
function tone(f,d=.08,type='sine',end=f){
 if(!sound||!audio)return;
 const a=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(end,a+d);
 g.gain.setValueAtTime(.001,a);g.gain.exponentialRampToValueAtTime(.12,a+.006);g.gain.exponentialRampToValueAtTime(.001,a+d);
 o.connect(g);g.connect(audio.destination);o.start();o.stop(a+d)
}
function burst(x,y,col,n=16,label=''){
 for(let i=0;i<n;i++){const a=rand(0,TAU),v=rand(40,230);fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v,col,t:clock,d:rand(.25,.55)})}
 if(label)fx.push({x,y,vx:0,vy:-95,col,t:clock,d:.7,label})
}
function particles(){
 fx=fx.filter(p=>clock-p.t<p.d);
 for(const p of fx){const t=clock-p.t;c.globalAlpha=1-t/p.d;
 if(p.label)txt(p.label,p.x,p.y+p.vy*t,44,p.col,950);
 else dot(p.x+p.vx*t,p.y+p.vy*t,5,p.col)}
 c.globalAlpha=1
}
async function awake(){try{if(!wake||wake.released)wake=await navigator.wakeLock?.request('screen')}catch{}}
async function full(){first=false;try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch{}}
function slots(){
 const end=G.duel?790:G.solo?236:Math.min(500,W*.28),wide=G.solo?236:Math.min(W*.254,490);
 return [[73,500,PI/2,end],[W-73,500,-PI/2,end],[W*.5,73,PI,wide],[W*.5,927,0,wide],[W*.217,73,PI,wide],[W*.783,927,0,wide],[W*.783,73,PI,wide],[W*.217,927,0,wide]].slice(0,G.duel?2:(G.maxPlayers||8)).map(([x,y,a,w],i)=>({x,y,a,w,i,col:colors[i]}))
}
function resize(){
 const old=B;W=H*innerWidth/innerHeight;S=Math.min(innerHeight*(devicePixelRatio||1)/H,2.2,4096/W);
 canvas.width=Math.round(W*S);canvas.height=Math.round(H*S);setup();
 const y=G.duel?28:147;B={x:148,y,w:W-296,h:H-2*y,cx:W/2,cy:500,r:W-148,b:H-y};
 if(G.solo)B={x:0,y:0,w:W,h:H,cx:W/2,cy:500,r:W,b:H};
 seats=slots();G.layout(old);render()
}
function player(i){return {i,col:colors[i],score:0,dead:false}}
function home(){held.clear();roster=[];P=[];fx=[];phase='lobby';time=0;G.reset(true);render()}
function start(){
 if(roster.length<(G.solo?1:2))return;
 held.clear();fx=[];P=roster.slice().sort((a,b)=>a-b).map(player);time=0;phase='count';count=3;G.reset(false);awake();tone(440)
}
function finish(winners,subtitle=''){
 results=winners.map(p=>p.i);resultText=subtitle;phase='over';held.clear();waitUntil=clock+.7;tone(523,.4,'triangle',1046)
}
function pause(){if(phase==='play'||phase==='count'){previous=phase;phase='pause';held.clear()}}
function resume(){phase=previous;held.clear();awake();acc=0;last=0}
function pressed(i,k){for(const p of held.values())if(p.i===i&&p.k===k)return true;return false}
function zone(x,y,w,h,fn){
 const m=c.getTransform().inverse();zones.push({x,y,w,h,m,fn})
}
function hit(x,y,e){
 for(let j=zones.length-1;j>=0;j--){
  const z=zones[j],m=z.m,X=m.a*x+m.c*y+m.e,Y=m.b*x+m.d*y+m.f;
  if(Math.abs(X-z.x)<=z.w/2&&Math.abs(Y-z.y)<=z.h/2){z.fn(e);render();return}
 }
}
function control(p,k,x,y,w,h,draw,enabled=true){
 const down=pressed(p.i,k);
 local(x,y,0,()=>draw(down));
 if(enabled)zone(x,y,w,h,e=>{
  if(phase!=='play'&&phase!=='count')return;
  held.set(e.pointerId,{i:p.i,k});if(phase==='play')G.press?.(p,k)
 })
}
function pad(x,y,w,h,col,on=false){
 rect(x-w/2,y-h/2+4,w,h,19,'#020613');
 rect(x-w/2,y-h/2,w,h,19,on?col:grad(0,y-h/2,0,y+h/2,col+'42',col+'14'),col+(on?'ff':'ae'),2.5)
}
function seatButton(s,label,fn,remove=false){
 const w=s.w-(remove?102:0),x=remove?-51:0,active=label!=='+'&&label!=='BEREIT';
 if(active)rect(x-w/2,-52,w,104,23,s.col);else pad(x,0,w,104,s.col);
 const ink=active?'#071224':s.col;
 if(label==='+'){line(x-17,0,x+17,0,ink,6);line(x,-17,x,17,ink,6)}
 else txt(label,x,1,32,ink,900,'Arial',w-22);
 zone(x,0,w,106,fn);
 if(remove){const X=s.w/2-44;pad(X,0,86,104,s.col);line(X-10,-10,X+10,10,s.col,4);line(X+10,-10,X-10,10,s.col,4);zone(X,0,88,106,()=>{roster=roster.filter(i=>i!==s.i)})}
}
function seatUI(s){
 const i=s.i,p=P.find(p=>p.i===i);
 local(s.x,s.y,s.a,()=>{
  if(phase==='lobby'){
   if(G.duel){
    const ready=roster.includes(i);
    seatButton(s,ready?'✓':'BEREIT',()=>{if(!ready){roster.push(i);if(roster.length===2)start()}});
   }else if(G.lobbySeat)G.lobbySeat(s);
   else if(!roster.includes(i))seatButton(s,'+',()=>{roster.push(i);tone(480+i*58)});
   else seatButton(s,(G.solo||roster.length>=2)?'START  ▶':'✓',()=>start(),true);
  }else if(p){
   if(phase==='pause')seatButton(s,'WEITER  ▶',resume);
   else if(phase==='over'){
    const win=results.length===1&&results[0]===i;
    seatButton(s,win?'★  SIEG  ·  REVANCHE':'REVANCHE',()=>{if(clock>=waitUntil)start()});
   }
   else G.controls(p,s.w)
  }
 })
}
function tool(x,y,icon,fn){
 rect(x-29,y-29,58,58,16,'#0b1529f5','#52617a',1.6);
 local(x,y,0,()=>{
  const f='#e0e9fa';
  if(icon==='full')for(const a of [0,PI/2,PI,PI*1.5])local(0,0,a,()=>poly([[-13,-5],[-13,-13],[-5,-13]],null,f,2.7,false));
  if(icon==='pause'){line(-5,-11,-5,11,f,5);line(5,-11,5,11,f,5)}
  if(icon==='home'){poly([[-15,0],[0,-13],[15,0]],null,f,3,false);poly([[-10,-2],[-10,12],[10,12],[10,-2]],null,f,3,false)}
  if(icon==='sound'){poly([[-14,-4],[-8,-4],[0,-12],[0,12],[-8,4],[-14,4]],f);if(sound){arc(1,0,8,-1,1,f,2);arc(1,0,14,-1,1,f,2)}else{line(6,-5,15,5,f,2.6);line(6,5,15,-5,f,2.6)}}
 });
 zone(x,y,64,64,fn)
}
function banner(title,sub,col='#fff',size=72){
 const w=Math.min(B.w*.84,Math.max(370,title.length*size*.57+90));
 rect(W/2-w/2,412,w,176,30,'#060c1af5',col+'77',2);
 txt(title,W/2,477,size,col,950,'Arial',w-44);txt(sub,W/2,546,25,'#e0ebfb',750,'Arial',w-35)
}
function logo(title,sub,col,angle=-.045){
 const w=Math.min(B.w*.68,Math.max(470,title.length*53));
 local(W/2,500,angle,()=>{
  rect(-w/2,-90,w,180,24,'#080e1ef5',col+'77',2);
  c.save();c.transform(1,0,-.14,1,0,0);
  txt(title,0,-12,88,col,900,'Impact, Arial Black, Arial',w-48);
  txt(title,0,-18,88,'#fff8ec',900,'Impact, Arial Black, Arial',w-48);c.restore();
  txt(sub,0,56,23,'#e0e8fa',800,'Arial',w-30);
 })
}
function render(){
 if(!B)return;zones=[];setup();G.draw();particles();
 if(phase==='lobby'&&!G.inlineTitle){c.save();logo(G.title,G.duel?'2 SPIELER  ·  BEIDE BEREIT?':G.solo?(roster.length?roster.length+' AM START':'1–4 SPIELER  ·  PLATZ WÄHLEN'):roster.length>=2?roster.length+' SPIELER  ·  START BEREIT':roster.length?'WEITEREN PLATZ WÄHLEN':'2–8 SPIELER  ·  PLATZ WÄHLEN',G.accent);c.restore()}
 if(phase==='count'){dot(W/2,500,83,'#080e1bf5',G.accent,4);txt(Math.ceil(count),W/2,503,105)}
 if(phase==='pause')banner('PAUSE','WEITER AM SPIELERPLATZ');
 if(phase==='over'){
  const win=results.length===1?results[0]:-1;
  banner(win<0?'REMIS':names[win]+' GEWINNT',resultText||'REVANCHE?',win<0?'#fff':colors[win],56)
 }
 for(const s of seats)seatUI(s);
 tool(39,40,'full',full);tool(W-40,960,'sound',()=>{sound=!sound;if(sound){audio??=new AudioContext();audio.resume();tone(610,.13)}});
 if(phase!=='lobby'){
  const menu=phase==='pause'||phase==='over';
  for(const [x,y] of [[W-40,40],[40,960]])tool(x,y,menu?'home':'pause',menu?home:pause)
 }
}
function step(dt){
 clock+=dt;
 if(phase==='count'){const n=Math.ceil(count);count-=dt;if(count<=1e-8){phase='play';tone(830,.18)}else if(Math.ceil(count)!==n)tone(430)}
 else if(phase==='play'){time+=dt;G.update(dt)}
}
function frame(now){
 acc+=last?clamp((now-last)/1000,0,.12):0;last=now;
 while(acc>=1/120){step(1/120);acc-=1/120}
 render();requestAnimationFrame(frame)
}
function boot(){
 resize();home();
 canvas.onpointerdown=e=>{
  if(e.button!==0)return;e.preventDefault();
  try{canvas.setPointerCapture(e.pointerId)}catch{}
  const r=canvas.getBoundingClientRect();hit((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height,e)
 };
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
  held.delete(e.pointerId);
  if(first&&type==='pointerup'&&roster.length&&!document.fullscreenElement)full()
 });
 canvas.oncontextmenu=e=>e.preventDefault();
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else awake()});
 window.addEventListener('blur',()=>held.clear());
 window.addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Escape'||e.code==='Space'){e.preventDefault();phase==='pause'?resume():pause()}if(e.code==='KeyF')full()});
 requestAnimationFrame(frame)
}
