// Frost Rally. Track and vehicle simulation are in slot-model.js and OpenSlotCars.
// This file only projects the metre-based circuit onto the table.
const gauges=[[-2.26,0],[2.75,-.68]];
let terrain,deck,sxM,syM,scaleM,halfRoad,laneCount,preview=[],engines=[],round=0;
// Motor pitch follows the axle speed. Stop audio when the tab is hidden.
function motorSound(){
 if(!audio)return;
 const active=sound&&phase==='play'&&!document.hidden,now=audio.currentTime;
 while(engines.length<(active?P.length:0)){
  const osc=audio.createOscillator(),gain=audio.createGain();
  osc.type='triangle';gain.gain.value=0;osc.connect(gain);gain.connect(audio.destination);osc.start();
  engines.push({osc,gain});
 }
 engines.forEach(({osc,gain},i)=>{
  const p=active&&P[i],v=p&&!p.off?p.speed/TOP:0;
  osc.frequency.setTargetAtTime(75+490*v,now,.025);
  gain.gain.setTargetAtTime(v>0?(.016+.034*p.volts)*Math.min(1,v*8)/Math.sqrt(P.length):0,now,.026);
 });
}
document.addEventListener('visibilitychange',motorSound);
const px=x=>B.cx+x*sxM,py=y=>500+y*syM;
const seconds=t=>Number.isFinite(t)?t.toFixed(2).replace('.',','):'–';
function metres(fn){c.save();c.translate(B.cx,500);c.scale(sxM,syM);fn();c.restore()}
function fir(x,y,size){
 local(x,y,0,()=>{
  dot(.19,.2,.83,'#30112555');
  for(let j=0;j<3;j++){
   const pts=Array.from({length:16},(_,i)=>{
    const a=i*PI/8+j*.38,r=(i%2?.59:1)*(1-j*.22);
    return [cos(a)*r,sin(a)*r-j*.09]
   });
   poly(pts,'#103e40','#09282c',.06);
   poly(pts.map(([x,y])=>[x*.86-.04,y*.86-.12]),j===2?'#fff':'#bce1e8')
  }
 },size)
}
const SPAN=1.07;
function route(offset,bridge){
 if(bridge)return [-SPAN,SPAN].map(t=>[t*cos(BRIDGE)-offset*sin(BRIDGE),t*sin(BRIDGE)+offset*cos(BRIDGE)]);
 const pts=[];
 for(let i=0;i<1600;i++){const q=lanePose(i*LAP/1600,offset);pts.push([q.x,q.y])}
 return pts
}
function roadArt(bridge){
 const pts=route(0,bridge),width=2*halfRoad;
 c.save();c.lineCap='butt';
 const band=(w,col)=>poly(pts,null,col,w,!bridge);
 if(!bridge){
  band(width+.21,'#580f244f');band(width+.145,'#d5b2ae');
  band(width+.117,'#f3e2d2');band(width+.09,'#191721');
 }
 band(width+.065,'#f8e8cf');
 c.setLineDash([.105,.105]);band(width+.066,'#f13c30');c.setLineDash([]);
 band(width,'#111522');band(width-.025,'#3e414a');
 for(let j=0;j<laneCount;j++){
  const offset=laneOffset(j,laneCount),path=route(offset,bridge);
  poly(path,null,'#343640',.115,!bridge);
  poly(path,null,'#161921',.047,!bridge);
  for(const d of [-.016,.016])poly(route(offset+d,bridge),null,'#bcc2cb',.009,!bridge);
  poly(path,null,'#090a10',.017,!bridge)
 }
 for(const sign of [-1,1])poly(route(sign*(halfRoad-.022),bridge),null,'#eee7cf',.009,!bridge);
 if(!bridge){
  for(let d=.19;d<LAP;d+=.42){
   const q=lanePose(d);
   local(q.x,q.y,q.a,()=>{
    line(0,-halfRoad+.005,0,halfRoad-.005,'#10121d88',.005);
    for(const sign of [-1,1])dot(0,sign*(halfRoad-.042),.006,'#c6bdb3')
   })
  }
 }
 c.restore()
}
function bridgeArt(){
 // The deck casts a shadow across the lower road. Abutments sit outside its clearance.
 local(0,0,BRIDGE,()=>{
  const h=halfRoad+.112;
  c.save();c.shadowColor='#060818ed';c.shadowBlur=21*S;c.shadowOffsetX=12*S;c.shadowOffsetY=22*S;
  rect(-.91,-h,1.82,2*h,.025,'#111521');c.restore();
  for(const side of [-1,1])for(const end of [-1,1]){
   const x=end*.88,y=side*(h-.024);
   rect(x-.11,y-.108,.22,.245,.022,'#221823');
   rect(x-.095,y-.113,.19,.216,.015,'#8b8c98');
   rect(x-.095,y-.113,.19,.18,.015,'#dbe5e8');
  }
 });
 roadArt(true);
 local(0,0,BRIDGE,()=>{
  const z=(2*halfRoad-.04)/18;
  for(let j=0;j<18;j++)for(let i=0;i<3;i++)
   rect((i-1.5)*z,j*z-halfRoad+.02,z+.001,z+.001,0,(i+j)%2?'#fff8de':'#12131c');
  for(const side of [-1,1]){
   const x=side*.965;
   line(x,-halfRoad,x,halfRoad,'#0e111a',.018);
   line(x+.012,-halfRoad,x+.012,halfRoad,'#a7b0bc',.006);
   // Raised box truss with a dark web, diagonal braces and lit end posts.
   local(0,side*(halfRoad+.092),side===1?0:PI,()=>{
    rect(-1,-.067,2,.157,.02,'#111425');
    for(const y of [-.048,.048]){
     line(-.98,y,.98,y,'#811d20',.036);
     line(-.98,y-.005,.98,y-.005,'#ff6130',.019);
     line(-.98,y-.012,.98,y-.012,'#ffcf92',.006)
    }
    for(let i=0;i<16;i++){
     const x=-.96+i*.12,y=i%2?.043:-.043;
     line(x,y,x+.12,-y,'#ea4821',.021);
     line(x,y-.005,x+.12,-y-.005,'#ffb363',.007);
     dot(x,y,.011,'#ffecc8')
    }
    for(let j=-2;j<=2;j++){
     const x=j*.48;
     rect(x-.037,-.066,.074,.137,.01,'#24222d','#d8ccd0',.006);
     rect(x-.024,-.049,.048,.092,.006,'#c44123');
     dot(x,0,.071,rad(x,0,.071,'#ffbb39','#ff750000'));dot(x,0,.017,'#fff6ab')
    }
   })
  }
 })
}
function guardrails(){
 for(const pts of rails){
  poly(pts,null,'#380f20',.058,false);
  poly(pts,null,'#7a8995',.037,false);
  poly(pts,null,'#edf7fa',.016,false);
  for(let i=0;i<pts.length;i+=3)dot(...pts[i],.018,'#23323e','#cedde4',.006)
 }
}
function chalet(x,y,a,size){
 local(x,y,a,()=>{
  rect(-.13,-.058,.35,.256,.018,'#390f2277');
  rect(-.152,-.11,.304,.258,.012,'#632822','#33192b',.012);
  for(const X of [-.09,0,.09])rect(X-.017,.102,.034,.037,.004,'#ffce68');
  rect(-.18,-.135,.36,.24,.012,'#772420');
  rect(-.175,-.134,.35,.108,.009,'#fff9e5');
  rect(-.175,-.019,.35,.11,.009,'#cbe2ed');
  for(let j=-2;j<=2;j++)line(j*.057,-.013,j*.057,.081,'#a5c5d6',.004);
  line(-.17,-.026,.17,-.026,'white',.013);
  rect(.078,-.093,.041,.046,.003,'#803c30','#fff',.006)
 },size)
}
function landscape(){
 rect(0,0,W,H,0,rad(B.cx,500,W*.63,'#ca3941','#ae2233','#63162c'));
 const random=rng(920);
 metres(()=>{
  // Irregular contour lines and clusters of snow-covered firs continue off the table.
  for(const [x,y] of [[-5.9,0],[5.4,-3.3],[0,3.9],[.1,-3.5],[4.5,2.1],[-3,1]]){
   for(let j=1;j<=13;j++){
    const pts=[];
    for(let k=0;k<120;k++){
     const a=k*TAU/120,r=j*.14*(1+.12*sin(3*a+x)+.07*cos(5*a+y))+.025*sin(a*9+j*.17);
     pts.push([x+1.34*r*cos(a),y+r*sin(a)])
    }
    poly(pts,null,'#ffceac19',.006)
   }
  }
  for(let i=0;i<2700;i++)dot((random()*2-1)*WORLD_X,(random()*2-1)*WORLD_Y,.003+random()*.011,'#fff1e43b');
  const path=route(0,false),houses=[[-4.27,-1.94,.22],[-3.85,-1.77,.22],[4.25,1.95,-.28],[3.79,2.02,-.28],[-.41,1.86,-.18],[.07,1.74,-.18],[.58,-2.08,.31]];
  for(let i=0;i<860;i++){
   const x=(random()*2-1)*WORLD_X,y=(random()*2-1)*WORLD_Y,r=.068+random()*.12;
   if(gauges.some(([X,Y])=>hyp(x-X,y-Y)<.76+r)||houses.some(([X,Y])=>hyp(x-X,y-Y)<.25+r))continue;
   if(path.some(([X,Y])=>(X-x)**2+(Y-y)**2<(.55+r)**2))continue;
   fir(x,y,r)
  }
  for(const h of houses)chalet(...h,1);
  roadArt(false);guardrails()
 })
}
function rebuild(n){
 laneCount=n;halfRoad=Math.max(.265,Math.abs(laneOffset(0,n))+.11);
 sxM=W/(2*WORLD_X);syM=H/(2*WORLD_Y);scaleM=Math.sqrt(sxM*syM);
 terrain=layer(landscape);deck=layer(()=>metres(bridgeArt),true);
 preview=Array.from({length:n},(_,i)=>{const p=player(i);initCar(p,laneOffset(i,n));p.distance=LAP*[.165,.655,.34,.82][i];return p})
}
function carArt(p){
 const col=p.col;
 if(p.speed>0){
  const light=grad(.04,0,.22,0,'#fff2b457','#fff2b400');
  for(const y of [-.02,.02])poly([[.04,y-.006],[.22,y-.043],[.22,y+.043],[.04,y+.006]],light)
 }
 rect(-.112,-.031,.157,.079,.019,'#0007');
 for(const x of [-.084,-.006])for(const y of [-.039,.026])rect(x,y,.024,.013,.003,'#080a0d');
 rect(-.108,-.033,.155,.066,.016,col,'#101724',.004);
 rect(-.106,-.035,.011,.070,.002,'#0e1016');rect(-.104,-.033,.004,.066,.001,col);
 rect(-.091,-.026,.084,.052,.011,'#121e2d');
 poly([[-.031,-.023],[-.012,-.018],[-.012,.018],[-.031,.023]],'#456278');
 line(-.027,-.018,-.014,-.010,'#a1dce7',.003);
 rect(-.073,-.025,.041,.05,.006,col);
 for(const y of [-.022,.014]){
  rect(.034,y,.008,.012,.003,'#fff9bf');
  rect(-.098,y,.004,.011,.001,p.volts?'#a31d2b':'#ff5049')
 }
 line(.004,-.006,.035,-.006,'#fff8e7',.005);line(.004,.006,.035,.006,'#fff8e7',.005);
 dot(-.052,0,.019,'#fff');txt(p.i+1,-.052,.001,.033,'#0a1122',950)
}
function sparks(h,age){
 const t=age-h.age;
 if(t>.26)return;
 const a=Math.atan2(h.ny,h.nx);
 local(px(h.x),py(h.y),0,()=>{
  c.globalAlpha=Math.max(0,1-t*12);
  dot(0,0,23,rad(0,0,23,'#fff9d5','#ff9a2055','#ff6c0000'));
  for(let i=0;i<14;i++){
   const life=.1+.016*(i%11);
   if(t>=life)continue;
   const angle=a+1.45*sin(i*12.41+1),speed=(70+(i*83)%240)*Math.min(1.5,h.force*.46);
   const d=speed*t*(1-.95*t),tail=Math.max(0,d-speed*.035);
   c.globalAlpha=1-t/life;
   line(cos(angle)*tail,sin(angle)*tail,cos(angle)*d,sin(angle)*d,i%2?'#fffbd2':'#ffb13d',2.6)
  }
 })
}
function drawCar(p){
 const q=lanePose(p.distance,p.offset),o=p.off,a=o?o.a:q.a+p.slip;
 const x=o?o.x:q.x-motor.pinToCenterOfMass*cos(a),y=o?o.y:q.y-motor.pinToCenterOfMass*sin(a);
 c.save();
 if(o){
  const fade=clamp((RETURN_TIME-o.age)/.32,0,1);
  c.globalAlpha=fade;
  for(const side of [-1,1]){
   const track=o.trail.map(t=>[px(t.x-.083*cos(t.a)-side*.05*sin(t.a)),py(t.y-.083*sin(t.a)+side*.05*cos(t.a))]);
   poly(track,null,'#0c0d18aa',scaleM*.018,false)
  }
  c.globalAlpha=1;
  const r=scaleM*.105;
  dot(px(q.x),py(q.y),r,'#10121cab',p.col,2.5);
  arc(px(q.x),py(q.y),r+4,-PI/2,-PI/2+TAU*o.age/RETURN_TIME,p.col,3);
  // Fade the reset position in as the wreck disappears.
  if(fade<1){
   c.globalAlpha=1-fade;
   local(px(q.x),py(q.y),Math.atan2(sin(q.a)*syM,cos(q.a)*sxM),()=>carArt(p),scaleM*2)
  }
  c.globalAlpha=fade
 }
 local(px(x),py(y),Math.atan2(sin(a)*syM,cos(a)*sxM),()=>{
  c.translate(.03,0);
  if(Math.abs(p.rearSlip)>.22&&!o){
   for(const d of [-1,1])line(-.09,d*.028,-.18,d*.028,'#ffffff60',.013)
  }
  rect(-.113,-.033,.168,.081,.022,'#040917a8');
  glow(p.col,9);rect(-.106,-.031,.15,.062,.015,p.col);off();carArt(p)
 },scaleM*2);
 if(o?.impact)sparks(o.impact,o.age);
 c.restore()
}
function instruments(){
 const lobby=phase==='lobby',best=Math.min(...P.map(p=>p.best));
 for(const [i,[x,y]] of gauges.entries())local(px(x),py(y),0,()=>{
  dot(0,.045,.56,'#480c2188');
  dot(0,0,.56,'#481226','#f3917b',.012);
  dot(0,0,.52,rad(0,-.26,.78,'#742334','#31142a'),'#ee8e7066',.007);
  for(let j=0;j<40;j++)local(0,0,j*TAU/40,()=>line(j%5?.481:.457,0,.493,0,'#ffa98799',.008));
  if(lobby&&i===0){
   c.save();c.transform(1,0,-.15,1,0,0);
   txt('FROST',0,-.135,.202,'#fff6e5',950,'Arial Black, Arial',.73);
   txt('RALLY',0,.061,.215,'#ff8261',950,'Arial Black, Arial',.72);c.restore();
   txt(roster.length?roster.length+' AM START':'1–4 SPIELER',0,.27,.073,'#ffe4bd',800);
   return
  }
  const heading=i===0?'RUNDE':lobby?'ALPENRING':'BESTZEIT';
  const value=i===0?Math.min(LAPS,1+Math.floor(Math.max(...P.map(p=>p.distance))/LAP))+' / '+LAPS:lobby?seconds(LAP)+' m':seconds(best);
  txt(heading,0,-.205,.104,'#ffce9e',800,'Arial',.68);
  txt(value,0,.012,.233,'#fff',950,'Arial',.76);
  txt(i===0?seconds(time)+' s':lobby?'18 KURVEN':Number.isFinite(best)?'SEKUNDEN':'–',0,.236,.087,'#ffc4b1',800,'Arial',.65)
 },Math.min(sxM,syM)*1.03)
}
// Recessed controls sit in the infield at the four edges. The full touch
// target includes a small margin so a thumb can stay on the same button.
function pedal(x,w,col,on){
 const h=76,y=on?3:0;
 rect(x-w/2-4,-h/2-4,w+8,h+14,25,'#120e1bd9');
 rect(x-w/2,-h/2+y,w,h,21,on?col:grad(0,-38,0,38,'#303443','#101422'),col,3);
 line(x-w/2+19,-33+y,x+w/2-19,-33+y,'#ffffff4a',1.6)
}
const G={
 title:'FROST RALLY',accent:'#ff624f',solo:true,maxPlayers:4,inlineTitle:true,
 layout(){
  seats[0].x=59;seats[1].x=W-59;
  seats[0].y=514;
  rebuild((phase==='lobby'?roster.length:P.length)||2)
 },
 reset(lobby){
  const n=P.length||2;if(n!==laneCount)rebuild(n);
  if(lobby){round=0;return}
  P.forEach((p,j)=>initCar(p,laneOffset((j+round)%P.length,P.length)));
  round++
 },
 lobbySeat(s){
  if(!roster.includes(s.i)){
   pedal(0,154,s.col,false);line(-15,0,15,0,s.col,6);line(0,-15,0,15,s.col,6);
   zone(0,0,182,102,()=>{roster.push(s.i);tone(480+s.i*58)})
  }else{
   pedal(-45,140,s.col,true);txt('START',-45,4,30,'#101523',950);
   zone(-45,0,148,100,start);
   pedal(77,68,s.col,false);
   line(67,-10,87,10,s.col,4);line(67,10,87,-10,s.col,4);
   zone(77,0,88,100,()=>{roster=roster.filter(i=>i!==s.i)})
  }
 },
 controls(p){
  control(p,0,0,0,234,107,on=>{
   if(p.i<2&&W<1550)c.scale(.88,.88);
   pedal(0,208,p.col,on);
   const fg=on?'#0d1321':p.col,y=on?4:1;
   dot(-68,y,21,on?'#0d1321':p.col);
   txt(p.i+1,-68,y+1,27,on?p.col:'#101423',950);
   txt('GAS',-2,y,32,fg,950);
   txt(Math.min(LAPS,1+Math.floor(p.distance/LAP))+'/'+LAPS,69,y,23,fg)
  })
 },
 update(dt){
  for(let n=0;n<4;n++){
   for(const p of P){
    const exits=p.exits,lap=p.lapStart,hits=p.off?.hits||0;
    drive(p,pressed(p.i,0),dt/4);
    if(p.exits>exits)tone(350,.29,'triangle',75);
    if(p.off&&p.off.hits>hits)tone(120,.13,'sawtooth',33);
    if(p.lapStart!==lap)tone(790,.12)
   }
   const firstTime=Math.min(...P.map(p=>p.finishAt));
   if(Number.isFinite(firstTime)){
    finish(P.filter(p=>p.finishAt-firstTime<1e-6),seconds(firstTime)+' s  ·  3 RUNDEN');return
   }
  }
 },
 draw(){
  motorSound();
  const lobby=phase==='lobby',n=(lobby?roster.length:P.length)||2;
  if(n!==laneCount)rebuild(n);
  const cars=lobby?preview:P;
  blit(terrain);instruments();
  for(const [j,p] of cars.entries()){
   if(lobby){p.i=roster[j]??j;p.col=colors[p.i]}
   if(!lanePose(p.distance,p.offset).bridge)drawCar(p)
  }
  blit(deck);
  for(const p of cars){
   const q=lanePose(p.distance,p.offset);
   const {x,y}=p.off||q;
   if(!q.bridge&&Math.abs(x*cos(BRIDGE)+y*sin(BRIDGE))<SPAN&&Math.abs(-x*sin(BRIDGE)+y*cos(BRIDGE))<halfRoad+.14)
    dot(px(x),py(y),6,p.col,'#131523',2)
  }
  for(const p of cars)if(lanePose(p.distance,p.offset).bridge)drawCar(p)
 }
};

