// Run with node spielquellen/slot-check.cjs. Uses the exact physics and model bundled in the HTML.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const api=new Function(read('openslotcars/src/core/physics.js').replace(/^export /gm,'')+'\n'+read('slot-model.js')+read('test-driver.js')+
 '\nreturn {LAP,buildLane,laneOffset,lanePose,initCar,drive,brakeHint,angleDelta,releaseCar,crashStep,RETURN_TIME,WORLD_X,WORLD_Y}')();
const {LAP,buildLane,laneOffset,lanePose,initCar,drive,brakeHint,angleDelta}=api;
function race(offset,controlled){
 const p={};initCar(p,offset);let gas=true;
 for(let i=0;i<480*100&&!Number.isFinite(p.finishAt);i++){
  if(controlled&&i%24===0)gas=p.speed<brakeHint(p)*.91;
  const off=p.off,before=p.distance;
  drive(p,gas,1/480);
  if(off)assert.equal(p.distance,before);
  if(p.off){
   const o=p.off;
   assert([o.x,o.y,o.a,o.w,o.vx,o.vy].every(Number.isFinite));
   assert(Math.abs(o.x)<api.WORLD_X&&Math.abs(o.y)<api.WORLD_Y);
  }
  assert(p.distance>=before&&Number.isFinite(p.slip));
 }
 assert(Number.isFinite(p.finishAt));return p
}
// Releasing a straight-running car preserves its tangent, even when its
// body is already sideways. Reversing yaw reverses the initial rotation.
for(const sign of [-1,1]){
 const o=api.releaseCar({speed:4,slip:sign*.61,yawRate:sign*4},{x:0,y:0,a:Math.PI/2});
 const {x,y,a}=o;
 for(let i=0;i<48;i++)api.crashStep(o,1/480);
 assert(o.y-y>.3&&Math.abs(o.x-x)<.08&&sign*(o.a-a)>0);
 assert(Math.hypot(o.vx,o.vy)<4&&o.trail.length>5)
}
// A glancing guardrail impact transfers part of the impulse to rotation.
// Keep holding the throttle through three automatic resets.
{
 const p={};initCar(p,0);let rebounds=0,resets=0;
 for(let i=0;i<480*20&&resets<3;i++){
  const old=p.off,hits=old?.hits,vx=old?.vx,vy=old?.vy,w=old?.w;
  drive(p,true,1/480);
  if(old&&old.hits>hits){
   const h=old.impact,dx=old.x-h.x,dy=old.y-h.y;
   assert(h.force>0&&h.age<=old.age);
   assert(Math.hypot(old.vx,old.vy)<Math.hypot(vx,vy));
   if(vx*dx+vy*dy<0&&old.vx*dx+old.vy*dy>0&&Math.abs(w-old.w)>.1)rebounds++;
  }
  if(old&&!p.off){
   assert(Math.abs(old.age-api.RETURN_TIME)<1/480+.00001);
   assert(old.travel>.3&&p.speed===0&&p.slip===0);
   resets++
  }
 }
 assert(rebounds>0&&resets===3);
}
for(let n=1;n<=4;n++)for(let j=0;j<n;j++){
 const offset=laneOffset(j,n),lane=buildLane(offset);
 assert(Math.abs(lane.length-LAP)<1e-10);
 for(const q of lane.parts){
  const a=lanePose(q.start-1e-7,offset),b=lanePose(q.start+1e-7,offset);
  assert(Math.hypot(a.x-b.x,a.y-b.y)<3e-7);
  assert(Math.abs(angleDelta(a.a,b.a))<1e-6)
 }
 const full=race(offset,false),paced=race(offset,true);
 assert(full.exits>0&&paced.exits===0&&paced.finishAt<full.finishAt);
 console.log(n,j,lane.length.toFixed(6),full.finishAt.toFixed(2),paced.finishAt.toFixed(2))
}
