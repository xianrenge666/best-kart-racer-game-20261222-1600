const roster=[
  ['PIP','#ffb20c','panda'],['MOSS','#54cb4d','frog'],
  ['PLUM','#a17aff','cat'],['SKIP','#ff4d87','bunny'],
  ['INK','#244fab','penguin'],['YUZU','#ff6238','fox'],
  ['MINT','#16dbc7','bear'],['SUN','#ffee48','chick']
];
const grid=[[-2,-18],[2,-15],[-4.6,-12],[4.6,-10],[-1.9,-7],[2,-5],[-4.6,-3],[4.6,-1]];
let pack,me,fish,wakes,state,clock,count,seed,order,message,pausedFrom,previous,record=0;
function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296;
}
function reset(mode='title') {
  seed=572;
  state=mode; count=3; clock=0; previous=null;
  order=[]; fish=[]; wakes=[]; message=null;
  try{ record=Number(localStorage.getItem(course.name))||0; }catch{record=0;}
  pack=roster.map(([name,color,kind],i)=>({
    name,color,kind,id:i,x:grid[i][0],s:grid[i][1],v:0,dx:0,yaw:0,
    slide:0,charge:0,jet:0,parry:0,ring:0,safe:0,spin:0,wall:0,pad:0,
    air:0,flight:'',cut:false,item:'',ammo:0,think:0,cool:0,done:0,
    stock:0,lastPickup:-1,hunted:0,links:0,returns:0,fuse:0,tracks:[],lastMark:-30,
    cruise:i?(night?26.1:23.6)+(i*13%7)*.58:31.5,laps:[],clears:0
  }));
  me=pack[0];
}
function place(k) {
  return k.done?order.indexOf(k)+1:1+pack.filter(r=>r.s>k.s).length;
}
function announce(text,color,time) { message={text,color,time}; }
function rival(k,dt) {
  const d=cutDistance(k.s), p=d+88;
  const take=(k.id+Math.floor(k.s/HALF))%(night?3:4)===0 || k.id===5 && sector(k.s)<260;
  let aim=5*Math.sin(k.id*4+k.s*.023);
  const bend=curvature(k.s+17);
  if(bend) aim=aim*.5+Math.sign(bend)*3.3;
  if(!k.item && k.stock<.5) {
    const b=buoys.find(b=> b.s>mod(k.s,LENGTH) && b.s-mod(k.s,LENGTH)<29 && Math.abs(b.x-aim)<3);
    if(b) aim=b.x;
  }
  if(take && d>-38 && d<111) aim=clamp(7+d*.41,5.8,15);
  if(liveWake(k.s) && d>17 && d<109 && !take) aim=(d-48)*.089;
  if(k.cut) aim=15;
  if(d>=108 && d<154) aim=4;
  const esses=night && p>-64 && p<49 && k.id%2;
  const slide=esses || (take && d>-14 && d<39) || (p>262 && p<309 && k.id%2) || (p>328 && p<380 && k.id%3);
  const driftSide=slide?(p>262 && p<309 || esses && p>0?-1:1):0;
  if(k.slide && driftSide!==k.slide) releaseDrift(k);
  const force=outwardSpeed(curvature(k.s),k.v,slide);
  let turn=clamp(((aim-k.x)*2+force-driftSide*4.6)/10,-1,1);
  if(slide && !k.slide) turn=driftSide;
  drive(k,dt,turn,true,false,slide);
  if(k.item && k.think<=0) {
    const launch=k.item==='jet' && k.jet<.3;
    if(k.item==='bell') {
      if(k.fuse>0) {
        k.fuse=Math.max(0,k.fuse-dt);
        if(!k.fuse) useItem(k);
      } else if(pack.some(r=>r.s>k.s && inBellRange(k,r)) || fish.some(f=>f.target===k && f.time<1)) {
        k.fuse=.78;
        if(inBellRange(k,me))cue('alarm');
      }
    }
    if(launch || (k.item==='koi' && (place(k)>1 || fish.some(f=>f.target===k && f.time<1)))) useItem(k);
  }
}
function separateKarts() {
  for(const a of pack) for(const b of pack) {
    if(a.id>=b.id || a.done || b.done || a.flight || b.flight || a.spin || b.spin) continue;
    const dx=b.x-a.x,ds=b.s-a.s;
    if(Math.abs(ds)>2.35 || Math.abs(dx)>2.05) continue;
    const back=ds>0?a:b,front=back===a?b:a;
    const shove=(dx<0?-1:1)*(2.05-Math.abs(dx))*.33;
    for(const [k,offset] of [[a,-shove],[b,shove]]) {
      const d=cutDistance(k.s);
      const max=d>=36 && d<108 && !k.cut?7.25:jettyEdge(d)-.75;
      k.x=clamp(k.x+offset,k.cut?12.25:-7.25,max);
    }
    if(back.v>front.v+1 && Math.abs(dx)<1.6) {
      const transfer=(back.v-front.v)*.32;
      front.v+=transfer;
      back.v-=transfer;
    }
  }
}
function advance(dt,input) {
  if(state==='grid') {
    const tick=Math.ceil(count);
    count-=dt;
    if(count<=0) { state='race'; cue('go'); }
    else if(Math.ceil(count)!==tick) cue('tick');
    return;
  }
  if(state!=='race') return;
  clock+=dt;
  if(message && (message.time-=dt)<=0) message=null;
  const finishers=[];
  for(const k of pack) {
    if(k.done) continue;
    for(const key of ['spin','jet','safe','wall','pad','parry','ring','think','cool','stock','hunted']) k[key]=Math.max(0,k[key]-dt);
    const old=k.s;
    if(k===me) drive(k,dt,input.turn,input.gas,input.brake,input.drift);
    else rival(k,dt);
    pickUpItem(k);
    const line=(k.laps.length+1)*LENGTH;
    if(k.s>=line) {
      const time=clock-dt*(k.s-line)/(k.s-old);
      k.laps.push(time);
      if(line===FINISH) {
        k.done=time;
        finishers.push(k);
      } else if(k===me) {
        const split=time-(k.laps.at(-2)||0);
        announce((k.laps.length===2?'FINAL LAP':'LAP 2')+'  •  '+split.toFixed(2)+'s','#ffed67',1.5);
        cue('bell');
      }
    }
  }
  order.push(...finishers.sort((a,b)=>a.done-b.done));
  separateKarts();
  resolveHomingKoi(dt);
  if(me.done) {
    state='finish';
    previous=record;
    if(!record || record>me.done) {
      record=me.done;
      try{localStorage.setItem(course.name,String(record));}catch{}
    }
    cue(place(me)===1?'win':'bell');
  }
}
