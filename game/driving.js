function outwardSpeed(bend,speed,slide) {
  // The wheel still has steering reserve even with a jet in the hairpin.
  const limit=slide?7:8.1;
  return clamp(bend*speed*speed*(slide?.205:.34),-limit,limit);
}
function releaseDrift(k) {
  if(k.charge>=.45) {
    const full=k.charge>=1.22;
    boost(k,full?1.55:.85);
    k.parry=.52;
    if(k===me) announce(full?'SUPER JET':'MINI JET','#83ffff',.62);
  }
  k.charge=0;
  k.slide=0;
}
function boost(k,duration) {
  if(k===me && k.jet<=0) cue('boost');
  k.jet=Math.max(k.jet,duration);
  k.v=Math.max(k.v,40);
}
function drive(k,dt,turn,gas,brake,drift) {
  const bend=curvature(k.s), stunned=k.spin>0;
  if(stunned) {
    turn=0; drift=false; brake=false;
  }
  if(drift && k.v>13 && !k.flight) {
    if(!k.slide && Math.abs(turn)>.15) k.slide=Math.sign(turn);
    if(k.slide) {
      k.charge+=dt*(turn*k.slide<-.3?.48:1);
      if(k===me && k.charge>=.45 && k.charge-dt<.45) cue('charge');
    }
  } else if(k.slide) {
    if(brake || k.v<=13) k.charge=0;
    releaseDrift(k);
  }
  const speed=k.jet>0 ? 44 : k.cruise;
  const target=brake?0:gas?speed:0;
  const rate=stunned?0:brake?38:k.v>target?(gas?15:9):k.jet>0?25:13;
  k.v+=clamp(target-k.v,-rate*dt,rate*dt);
  // Outside force rises quadratically. Countersteering a slide opens its arc.
  const push=outwardSpeed(bend,k.v,k.slide);
  const grip=turn*(k.slide?10:11.5)+k.slide*4.6;
  const wish=grip*Math.min(1,k.v/17)-push;
  k.dx=mix(k.dx,k.flight?0:wish,1-Math.exp(-dt*(k.slide?6:10)));
  k.yaw=mix(k.yaw,k.dx*.025+k.slide*.48+turn*.1,1-Math.exp(-dt*9));
  k.x+=k.dx*dt;
  const before=k.s;
  const inside=1-k.x*bend;
  k.s+=dt*k.v*(1-Math.min(.19,k.dx*k.dx*.0011))/inside;
  crossBreakwater(k,cutDistance(before),cutDistance(k.s),dt);
  if(k.slide && !k.flight && k.s-k.lastMark>.45) {
    k.tracks.push({s:k.s-.65,x:k.x-.65*Math.sin(k.yaw),time:clock});
    k.lastMark=k.s;
  }
  while(k.tracks.length && clock-k.tracks[0].time>.56) k.tracks.shift();
  if(padUnder(k.s,k.x) && k.pad<=0 && !stunned) {
    k.pad=.6;
    boost(k,.72);
  }
}
function crossBreakwater(k,old,d,dt) {
  if(old<36 && d>=36) {
    k.cut=k.x>9.8;
  }
  if(d>=108 || d<0) k.cut=false;
  if(k.cut && old<46 && d>=46) {
    k.flight=k.v>=37.5?'clear':'short';
    // The speed at the lip decides the jump; an unspent slide can't boost in mid-air.
    k.slide=k.charge=0;
    if(k.flight==='clear' && !liveWake(k.s)) {
      wakes[Math.floor(mod(k.s,LENGTH)/HALF)]={lead:k,until:clock+5,spent:false};
    }
    k.dx*=.3;
    if(k===me) {
      cue('jump');
      if(k.flight==='short') announce('SHORT!  •  135 KM/H','#ff9576',.6);
    }
  }
  rideWake(k,old,d);
  if(k.flight) {
    const t=(d-46)/30;
    k.air=k.flight==='clear'?Math.max(0,12*t*(1-t)):9*t*(.52-t);
    if(t>=1 || (k.flight==='short' && t>.54)) {
      if(k.flight==='short') {
        k.x=5; k.v=11; k.jet=0; k.dx=0; k.cut=false;
        k.slide=k.charge=0;
        if(k===me) { announce('SPLASH!   NEED 135 KM/H','#ffdb50',1.55); cue('splash'); }
      } else {
        boost(k,.85);
        k.clears++;
        if(k===me) announce('KOI CUT!','#6bffff',1);
      }
      k.flight=''; k.air=0;
    }
  }
  const lo=k.cut?12.25:-7.25;
  const hi=!k.cut && d>=36 && d<108?7.25:jettyEdge(d)-.75;
  if(k.x<lo || k.x>hi) {
    k.x=clamp(k.x,lo,hi);
    if(k.wall<=0 && Math.abs(k.dx)>3.5) {
      k.v*=.73; k.jet=0; k.wall=.46;
      if(k===me) cue('bump');
    }
    k.dx*=-.38;
    if(k.v>18) k.v=Math.max(18,k.v-25*dt);
  }
}
