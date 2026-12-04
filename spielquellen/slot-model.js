// Alpine circuit, metres. Round each polygon corner with a tangent circular arc.
// The long diagonal passes above the return leg. Opposite signed turns sum to zero.
const corners=[
 [-3.30,2.75,.84],[3.30,-2.75,.98],[5.30,-2.75,1.10],
 [5.30,-1.22,.65],[4.15,-.55,.62],[4.15,.62,.69],
 [5.30,1.25,.66],[5.30,2.75,.93],[2.55,2.75,1.04],
 [2.55,.95,.63],[1.14,.95,.58],
 [-3.30,-2.75,1.18],[-5.30,-2.75,.96],[-5.30,-1,.64],
 [-3.82,-1,.61],[-3.82,.26,.70],[-5.30,1.47,.64],[-5.30,2.75,.88]
];
const BRIDGE=Math.atan2(-2.75,3.30),LAPS=3,RETURN_TIME=1.95;
const WORLD_X=5.98,WORLD_Y=3.43;
const motor=withParams(),TOP=terminalSpeed(1,motor);
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const heading=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const bends=corners.map((p,i)=>{
 const prev=corners[(i+corners.length-1)%corners.length],next=corners[(i+1)%corners.length];
 const a=heading(prev,p),turn=angleDelta(heading(p,next),a),sign=Math.sign(turn);
 const trim=p[2]*Math.tan(Math.abs(turn)/2);
 const x=p[0]-trim*Math.cos(a),y=p[1]-trim*Math.sin(a);
 return {x,y,a,turn,sign,r:p[2],trim,cx:x-sign*p[2]*Math.sin(a),cy:y+sign*p[2]*Math.cos(a)}
});
const lanes=new Map();
function buildLane(offset){
 const parts=[];let length=0;
 function straight(x,y,a,len,bridge=false){
  if(len<=0)throw Error('Overlapping corner tangents');
  parts.push({start:length,x:x-offset*Math.sin(a),y:y+offset*Math.cos(a),a,k:0,bridge});
  length+=len;
 }
 straight(0,0,BRIDGE,Math.hypot(...corners[1].slice(0,2))-bends[1].trim,true);
 for(let j=1;j<=corners.length;j++){
  const i=j%corners.length,b=bends[i],next=(i+1)%corners.length;
  const r=b.r-b.sign*offset;
  if(r<=0)throw Error('Invalid lane radius');
  parts.push({start:length,a:b.a,k:b.sign/r,cx:b.cx,cy:b.cy,bridge:false});
  length+=Math.abs(b.turn)*r;
  const a=b.a+b.turn,x=corners[i][0]+b.trim*Math.cos(a),y=corners[i][1]+b.trim*Math.sin(a);
  straight(x,y,a,i===0?Math.hypot(x,y):Math.hypot(bends[next].x-x,bends[next].y-y),i===0);
 }
 const lane={parts,length};lanes.set(offset,lane);return lane
}
const LAP=buildLane(0).length;
function lanePose(distance,offset=0){
 const lane=lanes.get(offset)||buildLane(offset);
 const s=((distance%LAP)+LAP)%LAP;
 let lo=0,hi=lane.parts.length;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(lane.parts[mid].start<=s)lo=mid;else hi=mid}
 const q=lane.parts[lo],d=s-q.start,a=q.a+q.k*d;
 if(!q.k)return {x:q.x+d*Math.cos(a),y:q.y+d*Math.sin(a),a,k:0,bridge:q.bridge};
 return {x:q.cx+Math.sin(a)/q.k,y:q.cy-Math.cos(a)/q.k,a,k:q.k,bridge:false}
}
function laneOffset(i,n){return (i-(n-1)/2)*Math.min(.30,.45/Math.max(1,n-1))}
// The same polylines are drawn as guardrails and used for collision detection.
// Continue the rail along short straights between bends on the same side.
const joined=bends.map((b,i)=>{
 const next=bends[(i+1)%bends.length],a=b.a+b.turn;
 const x=b.cx+b.sign*b.r*Math.sin(a),y=b.cy-b.sign*b.r*Math.cos(a);
 return b.sign===next.sign&&Math.hypot(next.x-x,next.y-y)<2.65
});
const rails=[];
for(const [j,b] of bends.entries()){
 const before=joined[(j+bends.length-1)%bends.length]?0:.06,after=joined[j]?0:.06;
 const r=b.r+.535,start=b.a-b.turn*before,angle=b.turn*(1+before+after);
 const n=Math.ceil(Math.abs(angle)*r/.075),points=[];
 for(let i=0;i<=n;i++){
  const a=start+angle*i/n;
  points.push([b.cx+b.sign*r*Math.sin(a),b.cy-b.sign*r*Math.cos(a)]);
 }
 rails.push(points);
}
for(let i=0;i<bends.length;i++)if(joined[i])rails[i].push(rails[(i+1)%bends.length][0]);
const walls=[...rails,[[-WORLD_X,-WORLD_Y],[WORLD_X,-WORLD_Y],[WORLD_X,WORLD_Y],[-WORLD_X,WORLD_Y],[-WORLD_X,-WORLD_Y]]]
 .flatMap(points=>points.slice(1).map(([X,Y],i)=>{
  const [x,y]=points[i],dx=X-x,dy=Y-y;
  return {x,y,dx,dy,len2:dx*dx+dy*dy,left:Math.min(x,X),right:Math.max(x,X),top:Math.min(y,Y),bottom:Math.max(y,Y)};
 }));
function releaseCar(p,q){
 const a=q.a+p.slip,b=motor.pinToCenterOfMass,w=p.yawRate;
 // Remove the guide constraint. The centre of mass inherits both translation
 // and the velocity due to rotation about the guide pin.
 const vx=p.speed*Math.cos(q.a)+b*w*Math.sin(a),vy=p.speed*Math.sin(q.a)-b*w*Math.cos(a);
 return {x:q.x-b*Math.cos(a),y:q.y-b*Math.sin(a),a,vx,vy,w,age:0,hits:0,impact:null,trail:[],travel:0};
}
function crashStep(o,dt){
 o.age+=dt;
 const ca=Math.cos(o.a),sa=Math.sin(o.a);
 const forward=o.vx*ca+o.vy*sa,side=-o.vx*sa+o.vy*ca;
 // Sliding sideways dissipates more energy than rolling along the wheel axis.
 const v=Math.hypot(o.vx,o.vy);
 if(v>.015){
  const drag=Math.min(1,dt*(2.5+.09*v*v)/v);
  const f=forward*(1-drag),s=side*(1-drag)*Math.exp(-1.1*dt);
  o.vx=f*ca-s*sa;o.vy=f*sa+s*ca;
 }else{o.vx=0;o.vy=0}
 o.w*=Math.exp(-dt*(v>.15?2.7+.075*Math.abs(o.w):10));
 o.x+=dt*o.vx;o.y+=dt*o.vy;o.a+=dt*o.w;o.travel+=v*dt;
 // Two rounded ends approximate the enlarged tabletop sprite. An off-centre
 // impulse rotates the body; the normal component rebounds, the rest slides.
 const radius=.076,arm=.084,inertia=.009;
 for(const end of [-arm,arm]){
  const rx=end*Math.cos(o.a),ry=end*Math.sin(o.a);
  for(const wall of walls){
   const x=o.x+rx,y=o.y+ry;
   if(x<wall.left-radius||x>wall.right+radius||y<wall.top-radius||y>wall.bottom+radius)continue;
   const t=Math.max(0,Math.min(1,((x-wall.x)*wall.dx+(y-wall.y)*wall.dy)/wall.len2));
   const dx=x-wall.x-t*wall.dx,dy=y-wall.y-t*wall.dy,d=Math.hypot(dx,dy);
   if(d>=radius||d<1e-10)continue;
   const nx=dx/d,ny=dy/d,lever=rx*ny-ry*nx;
   o.x+=nx*(radius-d+.00001);o.y+=ny*(radius-d+.00001);
   const vn=o.vx*nx+o.vy*ny+o.w*lever;
   if(vn>=0)continue;
   const impulse=-1.36*vn/(1+lever*lever/inertia);
   o.vx+=impulse*nx;o.vy+=impulse*ny;o.w+=impulse*lever/inertia;
   if(vn<-.45){o.hits++;o.impact={x:x-dx,y:y-dy,nx,ny,force:-vn,age:o.age}}
  }
 }
 const last=o.trail[o.trail.length-1];
 if(!last||Math.hypot(last.x-o.x,last.y-o.y)>.023)o.trail.push({x:o.x,y:o.y,a:o.a});
}
function alignCar(p){
 Object.assign(p,{speed:0,slip:0,yawRate:0,rearSlip:0,off:null,volts:0});
}
function initCar(p,offset){
 Object.assign(p,{offset,distance:0,exits:0,lapStart:0,best:Infinity,lastLap:0,elapsed:0,finishAt:Infinity});
 alignCar(p)
}
function drive(p,gas,dt){
 if(Number.isFinite(p.finishAt))return;
 p.elapsed+=dt;
 if(p.off){
  const o=p.off;
  crashStep(o,dt);
  if(o.age>=RETURN_TIME)alignCar(p);
  return
 }
 // The button applies voltage with a short rise time. Release shorts the motor.
 p.volts=gas?1-(1-p.volts)*Math.exp(-dt/.065):0;
 const prev=p.distance,from=lanePose(prev,p.offset);
 const next=stepLongitudinal(p,p.volts,dt,motor,scrubDeceleration(p.speed,p.rearSlip,motor));
 const q=lanePose(next.distance,p.offset),turn=angleDelta(q.a,from.a);
 // Average curvature over this tiny step also handles a straight/arc boundary.
 const curvature=next.distance>prev?turn/(next.distance-prev):q.k;
 const yaw=stepYaw(p,{speed:next.speed,curvature,turn},dt,motor);
 Object.assign(p,next,yaw);
 if(Math.floor(prev/LAP)<Math.floor(p.distance/LAP)){
  const lap=Math.floor(p.distance/LAP);
  const crossing=p.elapsed-dt*(p.distance-lap*LAP)/(p.distance-prev);
  p.lastLap=crossing-p.lapStart;p.best=Math.min(p.best,p.lastLap);p.lapStart=crossing;
  if(lap===LAPS){p.finishAt=crossing;return}
 }
 if(hasSpunOut(p.slip,motor)){
  p.exits++;
  p.off=releaseCar(p,q);
  p.speed=0
 }
}
