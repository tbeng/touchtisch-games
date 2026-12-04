// Browser regression checks, injected only into disposable local test copies.
function verify(){
 const check=(v,m)=>{if(!v)throw Error(G.title+' '+m)};
 const tick=n=>{for(let j=0;j<n;j++)step(1/120);render()};
 first=false;
 function down(i,x=0,id=i+1){
  const s=seats[i];
  canvas.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:id,button:0,clientX:(s.x+cos(s.a)*x)*innerWidth/W,clientY:(s.y+sin(s.a)*x)*innerHeight/H}))
 }
 const up=(id,type='pointerup')=>canvas.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch'}));
 function begin(n){
  home();for(let i=0;i<n;i++){down(i);up(i+1)}
  check(roster.length===n,'seat count');down(0,-51);up(1)
  check(phase==='count','start');tick(361);check(phase==='play','countdown');
 }
 begin(seats.length);pause();tick(10);check(phase==='pause','pause');resume();render();
 let extra='';
 check(seats.length===4,'four seats');
 for(const p of P)down(p.i);
 check(held.size===4,'four pedals');
 up(3,'pointercancel');check(!pressed(2,0)&&held.size===3,'independent pedal release');down(2);
 const initial=P.map(p=>p.offset);
 for(let k=0;k<120*100&&phase==='play';k++)step(1/120);
 check(phase==='over'&&P.every(p=>p.exits>0),'full throttle exits');
 extra=' full throttle '+time.toFixed(2)+'s';
 tick(95);down(0);up(1);check(phase==='count'&&P.every((p,j)=>p.offset!==initial[j]),'rotate lanes');
 begin(1);down(0);tick(60);const v=P[0].speed;up(1);tick(10);check(P[0].speed<v,'motor brake');
 begin(2);down(1);
 for(let k=0;k<120*90&&phase==='play';k++){
  if(k%6===0){
   if(P[0].speed<2.25)held.set(1,{i:0,k:0});else held.delete(1);
  }
  step(1/120)
 }
 check(results.length===1&&results[0]===0&&phase==='over','controlled speed beats full throttle');
 extra+=' controlled '+time.toFixed(2)+'s';
 home();check(!held.size&&phase==='lobby','home');return 'PASS '+G.title+' '+W.toFixed(0)+extra
}
