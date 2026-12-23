const buoys=[];
function stockCourse(rows) {
  buoys.length=0;
  const layouts=['kbj','jkb','jkb','bjk','kjb','bjk','bkj','jbk','kbj','jkb'];
  rows.forEach((s,r)=>[...layouts[r]].forEach((c,i)=>{
    buoys.push({s,x:(i-1)*5,kind:({k:'koi',b:'bell',j:'jet'})[c]});
  }));
}

function pickUpItem(k) {
  if(k.item || k.spin>0 || k.stock>0) return;
  for(const b of buoys) {
    if(Math.abs(mod(k.s,LENGTH)-b.s)<1.5 && Math.abs(k.x-b.x)<1.94) {
      k.stock=k===me?1:6.8+random()*3;
      k.lastPickup=b.s;
      k.item=b.kind;
      k.ammo=k.item==='jet' && place(k)>4?2:1;
      k.think=.85+random()*1.6;
      if(k===me) cue('get');
      break;
    }
  }
}
function useItem(k) {
  if(!k.item || k.spin>0 || k.done || k.cool>0) return;
  const ahead=pack.filter(r=>r.s>k.s && !r.done).sort((a,b)=>a.s-b.s);
  if(k.item==='jet') boost(k,1.8);
  if(k.item==='bell') {
    k.ring=1.1;
    for(const r of pack) if(r!==k && inBellRange(k,r)) spinOnce(r);
    if(k===me) cue('bell');
  }
  if(k.item==='koi') {
    if(!ahead.length) {
      k.ring=1.25;
      if(k===me) { announce('KOI GUARD','#78fff7',1); cue('bell'); }
    } else {
      // A racer in the back half can skip the nearest kart and hunt the leader.
      let target=place(k)>4 ? ahead.at(-1) : ahead[0];
      if(k!==me && target.hunted>0) {
        target=ahead.find(r=>!r.hunted);
        if(!target)return;
      }
      fireKoi(k,target);
    }
  }
  k.cool=.38;
  if(--k.ammo===0) k.item='';
}
function inBellRange(a,b) {
  return Math.abs(a.s-b.s)<10 && Math.abs(a.x-b.x)<7;
}
function fireKoi(owner,target) {
  target.hunted=5.8;
  const time=clamp((target.s-owner.s)/33,1.75,3);
  fish.push({owner,target,time,life:time,s:owner.s,x:owner.x});
  if(target===me || owner===me) cue(target===me?'alarm':'shot');
}
function spinOnce(k) {
  if(k.safe>0 || k.ring>0 || k.parry>0 || k.flight || k.done) return;
  k.spin=.72; k.safe=3.25; k.jet=k.charge=k.slide=k.fuse=0;
  k.v*=.38;
  if(k===me) { cue('spin'); announce('SPUN OUT','#ff9476',.8); }
}
function resolveHomingKoi(dt) {
  for(let i=fish.length-1;i>=0;i--) {
    const f=fish[i], k=f.target;
    f.time-=dt;
    const seek=clamp(dt/(dt+f.time),0,1);
    f.x=mix(f.x,k.x,seek);
    f.s=mix(f.s,k.s,seek);
    if(f.time<=0) {
      fish.splice(i,1);
      if(k.parry>0 && !k.done) {
        fireKoi(k,f.owner);
        if(k===me) { me.returns++;cue('bell'); announce('RETURNED!','#76fff6',1); }
      } else spinOnce(k);
    }
  }
}
