// Estimate the speed from which releasing now will reach the next bend at grip speed.
// Test driver only. Never included in the playable HTML.
function brakeHint(p){
 let allowed=TOP;
 for(let d=0;d<=2.7;d+=.05){
  const q=lanePose(p.distance+d,p.offset);
  if(!q.k)continue;
  const v=criticalSpeed(q.k,motor);
  const braking=-netAcceleration(v,0,motor);
  allowed=Math.min(allowed,Math.sqrt(v*v+2*braking*Math.max(0,d-p.speed*.18)));
 }
 return allowed
}
