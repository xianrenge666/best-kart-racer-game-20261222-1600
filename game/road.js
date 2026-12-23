const horizon=202;
let focal,camX,camZ,cosA,sinA;
function chaseCamera() {
  const p=trackPoint(me.s,me.x);
  const aim=trackPoint(me.s+17,me.x*.77);
  const yaw=state==='finish'?Math.PI+me.x*.038:Math.atan2(aim.x-p.x,aim.z-p.z);
  cosA=Math.cos(yaw); sinA=Math.sin(yaw);
  const back=state==='grid'?10.6:state==='finish'?13.8:9.2;
  camX=p.x-back*sinA;
  camZ=p.z-back*cosA;
  focal=state==='finish'?920:820-Math.min(1,me.jet*4)*66;
  return yaw;
}
function screen(point,h=0) {
  const x=point.x-camX,z=point.z-camZ;
  const depth=x*sinA+z*cosA;
  const scale=focal/Math.max(.2,depth);
  return {x:600+(x*cosA-z*sinA)*scale,y:horizon+(4.85+me.air*.64-h)*scale,scale,depth};
}
function crossSection(s) {
  const p=trackPoint(s),dx=Math.cos(p.a),dz=-Math.sin(p.a);
  return (lane,h=0)=>screen({x:p.x+lane*dx,z:p.z+lane*dz},h);
}
function roadMetre(s,near,far) {
  const m=mod(s,LENGTH), d=cutDistance(s+.5),split=d>=36 && d<108;
  const edge=jettyEdge(d-.5),next=jettyEdge(d+.5);
  function strip(l,r,color,u=l,v=r,h=0,b=0) {
    const a=near(l,h),c=near(r,h),e=far(v,b),f=far(u,b);
    if(Math.max(a.x,c.x,e.x,f.x)<-10||Math.min(a.x,c.x,e.x,f.x)>1210) return;
    const bleed=state==='finish'?-.86:.86;
    shape(color,[a.x,a.y+bleed,c.x,c.y+bleed,e.x,e.y-bleed,f.x,f.y-bleed]);
  }
  function rail(x,z,j) {
    const col=m%6<3?'#f14236':night?'#ffcc64':'#fff4da';
    strip(x,x-.68*j,col,z,z-.68*j);
    strip(x-j*.68,x-j*.82,'#162b47',z-.68*j,z-.82*j);
    strip(x-j*.82,x-j*.96,night?'#ffeb8a':cream,z-.82*j,z-.96*j);
    if(night)strip(x-j*.96,x-j*1.42,'#ff785333',z-.96*j,z-1.42*j);
    const a=near(x),b=far(z),h=near(x,.48),k=far(z,.48);
    shape(m%6<3?'#991f32':'#a7bacc',[a.x,a.y+1,b.x,b.y+1,k.x,k.y,h.x,h.y]);
    strip(x,x+j*.32,col,z,z+j*.32,.48,.48);
  }
  strip(-8,8,night?(m%6<3?'#373355':'#393758'):(m%6<3?'#535b72':'#50586f'));
  strip(-7,-6.5,'#22284234');
  strip(6.5,7,'#22284234');
  if(m%7<3) for(let x of [-3.5,3.5]) strip(x-.09,x+.09,'#fff9d978');
  for(let i=0;i<4;i++) {
    const l=noise(m*6+i)*13-6.5;
    strip(l,l+.04,i%2?'#dae2ff1a':'#22253f24');
  }
  if(m<2) {
    for(let i=-9;i<9;i++) strip(i*.8,(i+1)*.8,(m+i)%2?cream:ink);
  }
  if(m>LENGTH-21) for(let [x,p] of grid) {
    if(m-LENGTH===p+1) strip(x-1.37,x+1.37,'#fffada');
    if(m-LENGTH===p || m-LENGTH===p-1) {
      for(let u of [-1.3,1.3]) strip(x+u-.07,x+u+.07,'#fffada');
    }
  }
  function arrows(x,phase,wake) {
    strip(x-2.6,x+2.6,'#f77b20');
    strip(x-2.4,x+2.4,wake?'#04c6ca':m%2?'#ffbd14':'#ffc81c');
    const a=phase%4,b=a+1;
    if(a<3) {
      const l=x-2.3,r=x+2.3;
      strip(l+.7*a,l+.7*a+.83,cream,l+.7*b,l+.7*b+.83);
      strip(r-.7*a-.83,r-.7*a,cream,r-.7*b-.83,r-.7*b);
    }
  }
  for(const [p,x] of pads) if(m>=p-4 && m<p+4) arrows(x,m-p+4,false);
  if(d>45 && d<115 && liveWake(s)) for(const [p,x] of turbines) {
    if(d>=p-4 && d<p+4)arrows(x,Math.floor(d)-p+4,true);
  }
  rail(-8,-8,-1);
  if(d>=0 && d<148) {
    if(d<46 || d>=76) {
      const l=split?11.5:7.9;
      strip(l,edge,m%2?'#d17c42':'#eba35a',l,next);
      strip(l,l+.24,gold);
      if(split) rail(11.5,11.5,-1);
      if(d>16 && d<46) {
        const l=14.75-(Math.floor(46-d)%6)*.39;
        strip(l-.57,l+.35,cream,l-.18,l+.74);
        strip(29.5-l-.35,29.5-l+.57,cream,29.5-l-.74,29.5-l+.18);
      }
      rail(edge,next,1);
    }
    if(split) rail(8,8,1);
  } else rail(8,8,1);
}
function gantry(q) {
  for(let j of [-1,1]) {
    box(j*8-.32,-7,.64,7,'#db3029',.08,ink,.09);
    for(let y of [-6,-4.9,-.7])box(j*8-.43,y,.86,.31,gold);
    for(let y=0;y<4;y++)oval(j*7.4,-4.8+y*.65,.24,.3,y%2?cream:'#ff4133',ink,.04);
  }
  box(-9,-5.92,18,.33,'#ff4329',0,ink,.06);
  path('M-9.7 -7.9 Q-8 -7.3 0 -7.6 Q8 -7.3 9.7 -7.9 L9 -7.1 L-9 -7.1Z',ink);
  box(-9,-7.15,18,.35,'#ff4329');
  box(-5,-7.45,10,2.04,ink,.18,cream,.08);
  label(q?'FINISH':'KOI RUSH',0,-6.36,1.56,q?gold:cream,'center',0,true);
  for(let j of [-1,1])for(let i=0;i<6;i++)for(let n=0;n<3;n++){
    box(j*(5.25+i*.46),-7+n*.46,j*.47,.47,(i+n)%2?cream:ink);
  }
}
function scenery(s,at,t) {
  const p=mod(s,LENGTH), d=cutDistance(s);
  function sprite(x,h,fn) {
    const a=at(x,h);
    if(a.depth<1 || a.x<-360 || a.x>1560)return;
    transform(a.x,a.y,a.scale);fn();end();
  }
  if(!p) sprite(0,0,()=>gantry(me.laps.length>=2));
  if(night && [42,72,102,132].includes(sector(p))) sprite(0,0,()=>{
    box(-9,-6.5,18,.46,'#e33339',.05,ink,.1);
    box(-10,-7.1,20,.63,ink,.13);
    box(-9,-5.51,18,.24,'#dc353f',.04,ink,.06);
    for(let j of [-1,1]){
      box(j*8.1-.27,-7,.54,7,'#c53342',.05,ink,.07);
      for(let i=0;i<3;i++)lantern(j*(6.9-i*1.39),-4.8,.81);
    }
  });
  if(d===35) sprite(14.75,0,()=>{
    for(let j of [-1,1]) box(3.35*j-.12,-5.65,.24,5.65,'#fc432a',.05,ink,.05);
    box(-3.75,-6.15,7.5,1.52,ink,.18,gold,.09);
    label('KOI CUT',0,-5.33,1.12,gold,'center',0,true);
    box(-2.2,-4.66,4.4,1,'#ff5438',.09,ink,.06);
    label('135+',0,-4.1,.88,cream);
  });
  if(d===77) sprite(14.75,0,()=>{
    for(let j of [-1,1]){
      box(j*3.25-.1,-3,.2,3,ink);
      shape(gold,[j*3.25,-3.2,j*5.6,-2.6,j*3.25,-2],ink,.06);
    }
  });
  if(liveWake(s)) turbines.forEach(([m,x],i)=>{
    if(m===d && !liveWake(s).spent) sprite(x,1.38,()=>{
      oval(0,0,.88,.88,ink,ice,.12);
      if(i===2)itemArt('koi',0,0,.024);
      else label(i+1,0,.05,1.32,ice,'center',0,true);
    });
  });
  if(d===61) sprite(14.8,2.7,()=>{
    oval(0,0,3,3,null,'#f96c1b',.52);
    oval(0,0,3,3,null,gold,.28);
    oval(0,0,2.82,2.82,null,cream,.06);
    for(let i=0;i<8;i++) star(3*Math.cos(i*tau/8),3*Math.sin(i*tau/8),.36,cream);
  });
  if(p%12===0) {
    const bend=curvature(p+5);
    for(let j of [-1,1]) {
      if(j>0 && d>-5 && d<153) continue;
      if(bend*j<0) sprite(j*8.35,0,()=>{
        box(-.11,-2,.22,2,ink);
        box(-1.18,-2.42,2.36,1.83,ink,.12,cream,.07);
        transform(0,-1.5,-j,1);
        for(const x of [-.94,.05]) shape(gold,[x,-.7,x+.49,-.7,x+1,0,x+.49,.7,x,.7,x+.52,0]);
        end();
      });
      else sprite(j*8.34,0,()=>{
        box(-.08,-3.9,.16,4,ink);
        if(night) {lantern(0,-3.2,1.14);return;}
        shape(p%24? '#fc432a':'#0eadab',[-.55,-3.9,.55,-3.9,.55,-1.5,0,-1.94,-.55,-1.5],ink,.035);
        oval(0,-3.05,.36,.36,cream);
        oval(.09,-3.05,.22,.22,p%24?'#fc432a':'#0eadab');
      });
    }
  }
  if(p%48===12 && !night) {
    const j=curvature(p)<0?1:-1;
    sprite(j*11,0,()=>{
      box(-.12,-7,.24,7,'#631f33');
      windsock(0,-6.8,.033,j,'#ff5134','#af2932',t);
      windsock(0,-4.5,.021,j,'#16cdbb','#155d84',t+.4);
    });
  }
  if(p%52===0 && Math.abs(p-LENGTH)>18 && p>18 && Math.abs(s-me.s)<46) {
    for(let j of [-1,1]) {
      if(j>0 && (d>-24 && d<170 || curvature(p)>0) || j<0 && curvature(p)<0)continue;
      sprite(j*(16+noise(p)*5),2,()=>{
        stack(0,3,.055+noise(p+1)*.024,p,p%78===0);
      });
    }
  }
}
function floatingItem(b,a,t) {
  transform(a.x,a.y,a.scale);
  oval(0,0,1,.28,'#17183070');
  const hue=b.kind==='koi'?'#ff6351':b.kind==='jet'?gold:'#49ffdb';
  transform(0,-1.5+Math.sin(t*4+b.x)*.13,.033);
  transform(0,0,1,1,Math.PI/4);
  box(-29,-29,58,58,hue,9,ink,4);
  box(-25,-25,50,50,ink,6,cream,2);
  end();
  itemArt(b.kind,0,0,.93);
  star(25,-21,8,cream);
  end();end();
}
function rubberTracks(k) {
  if(k.tracks.length<2 || Math.abs(k.s-me.s)>55)return;
  let last;
  for(const m of k.tracks) {
    const p=screen(trackPoint(m.s,m.x));
    if(p.depth<3)continue;
    if(last && m.s-last.s<1.4) {
      g.globalAlpha=.38*(1-(clock-m.time)/.57);
      for(const sign of [-1,1]) {
        const ax=last.x+sign*last.scale*.77,bx=p.x+sign*p.scale*.77;
        shape('#0b1226',[ax-last.scale*.17,last.y+1,ax+last.scale*.17,last.y+1,bx+p.scale*.17,p.y-1,bx-p.scale*.17,p.y-1]);
      }
    }
    p.s=m.s;last=p;
  }
  g.globalAlpha=1;
}
function paintRace(t) {
  const yaw=chaseCamera();
  seascape(yaw,t);
  const finish=state==='finish';
  const first=Math.floor(me.s-(finish?90:8)),last=first+(finish?99:107);
  let far=crossSection(last+1);
  const objects=[];
  for(const k of pack) {
    if(k.done && k!==me && !finish)continue;
    let ahead=finish?k.s-me.s:mod(k.s-me.s+8,LENGTH)-8;
    if(ahead>103 || ahead<first-me.s) continue;
    const a=screen(trackPoint(k.s,k.x));
    if(a.depth<4.5 || (k!==me && a.depth<8.8 && Math.abs(a.x-600)<148)) continue;
    objects.push({s:me.s+ahead,draw:()=>{
      oval(a.x,a.y-a.scale*.33,a.scale*1.34,a.scale*.48,'#14112783');
      if(k.fuse) itemArt('bell',a.x,a.y-3.15*a.scale,a.scale*.022);
      drawKart(k,a.x,a.y-k.air*a.scale,a.scale,(finish?0:k.yaw)+trackPoint(k.s).a-yaw);
    }});
  }
  for(const b of buoys) {
    if(me.stock>0 && b.s===me.lastPickup) continue;
    const s=first+mod(b.s-first,LENGTH);
    if(s>last)continue;
    const a=screen(trackPoint(s,b.x));
    if(a.depth>7.5)objects.push({s,draw:()=>{
      g.globalAlpha=clamp((a.depth-7.5)/4,0,1);
      floatingItem(b,a,t);
      g.globalAlpha=1;
    }});
  }
  for(const f of fish) {
    const s=first+mod(f.s-first,LENGTH);
    if(s>last)continue;
    const a=screen(trackPoint(s,f.x),1.6+Math.sin(t*11)*.33);
    if(a.depth>7 && !finish) objects.push({s,draw:()=>{
      const prev=screen(trackPoint(s-3,f.x),1.2);
      const angle=Math.atan2(a.y-prev.y,a.x-prev.x);
      transform(a.x,a.y,a.scale,a.scale,angle);
      shape('#ff5c367d',[.41,0,-.52,-.62,-2.92,-.25,-1.78,-.11,-3.6,.16,-.7,.52]);
      line('#ffc03d',.11,-2.7,.12,-1,0);
      oval(0,0,1.05,.88,'#ff492758','#ffde5c',.05);
      itemArt('koi',0,0,.032);
      end();
    }});
  }
  objects.sort((a,b)=>finish?b.s-a.s:a.s-b.s);
  if(finish) {
    let near=crossSection(first);
    for(let i=first;i<last;i++) {
      far=crossSection(i+1);
      roadMetre(i,near,far);
      near=far;
    }
    for(let i=first;i<=last;i++) {
      scenery(i,crossSection(i),t);
      while(objects.length && objects.at(-1).s<=i+1) objects.pop().draw();
    }
    return;
  }
  for(let i=last;i>=first;i--) {
    const near=crossSection(i);
    roadMetre(i,near,far);
    far=near;
  }
  for(const k of pack) if(!k.done)rubberTracks(k);
  for(let i=last;i>=Math.ceil(me.s);i--) {
    scenery(i,crossSection(i),t);
    while(objects.length && objects.at(-1).s>=i)objects.pop().draw();
  }
  while(objects.length)objects.pop().draw();
}
