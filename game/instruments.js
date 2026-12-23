const ordinal=n=>n+(['','st','nd','rd'][n]||'th');
function timeText(t) {
  const hundredths=Math.round(t*100);
  return Math.floor(hundredths/6000)+':'+(hundredths%6000/100).toFixed(2).padStart(5,'0');
}
function banner(x,y,w,h,col,stroke=ink,width=4) {
  shape(col,[x+12,y,x+w,y,x+w-12,y+h,x,y+h],stroke,width);
}
function standings() {
  const rank=place(me);
  banner(18,21,245,70,ink);
  banner(25,86,207,32,'#1c415e');
  label(rank,68,60,80,gold,'center',7,true);
  label(ordinal(rank).slice(1).toUpperCase(),102,44,22,gold,'left',0,true);
  label('/8',106,73,22,cream,'left');
  label('LAP',160,42,19,ice,'left',0,true);
  label(Math.min(3,me.laps.length+1)+' / 3',155,71,33,cream,'left',0,true);
  label(timeText(me.done||clock),128,103,22,cream);
}
function courseMap() {
  transform(120,635,mapScale);
  const coords=island.filter((p,i)=>i%4===0).flatMap(p=>[p.x-mapX,mapZ-p.z]);
  line('#0b173cc9',24,...coords);
  line('#fff6da',10,...coords);
  for(let i=0;i<2;i++) {
    const track=[];
    for(let j=0;j<=148;j+=4) {
      const p=trackPoint(i*HALF+course.cut+j,15*clamp(Math.min(j,148-j)/38,0,1));
      track.push(p.x-mapX,mapZ-p.z);
    }
    line(gold,6,...track);
  }
  for(let i=0;i<6;i++)box(-mapX-21+7*i,mapZ-4,7,9,i%2?ink:cream);
  for(const k of [...pack].reverse()) {
    const p=trackPoint(k.s,k.x);
    if(k!==me) oval(p.x-mapX,mapZ-p.z,9,9,k.color,ink,4);
    else {
      transform(p.x-mapX,mapZ-p.z,1,1,p.a);
      shape(gold,[0,-24,17,17,0,10,-17,17],ink,6);
      end();
    }
  }
  end();
}
function itemSlot() {
  const item=me.item, back=place(me)>4;
  banner(959,30,221,67,ink);
  const title=({jet:'JET',koi:'KOI',bell:'BELL'})[item]||'ITEM';
  const info=({jet:'TURBO',koi:back?'LEADER':place(me)===1?'GUARD':'RIVAL',bell:'BLAST'})[item]||'EMPTY';
  label(title+(me.ammo>1?' ×2':''),1055,52,26,item?gold:cream,'left',0,true);
  label(info,1056,80,18,'#b6e6ef','left');
  transform(997,61,1,1,.785);
  box(-36,-36,72,72,'#1e3a55',11,ink,6);
  box(-31,-31,62,62,null,8,item?gold:cream,3);
  end();
  if(item) itemArt(item,997,61,1.09);
  else label('?',997,64,44,cream,'center',3,true);
  if(item) {
    banner(1034,94,118,29,gold);
    label('E   USE',1093,110,18,ink);
  }
}
function speedometer() {
  const km=Math.round(me.v*3.6);
  banner(931,620,255,83,ink);
  label(km,1100,666,76,me.jet?ice:cream,'right',0,true);
  label('KM/H',1104,681,21,cream,'left',0,true);
  const charge=me.charge;
  banner(908,697,259,31,'#263f59');
  const name=charge>=1.22?'SUPER':charge>=.45?'RELEASE':me.jet?'BOOST':'DRIFT';
  const c=charge>=1.22?gold:ice;
  label(name,969,714,18,c,'center',0,true);
  box(1020,706,125,13,'#0c1a30',3);
  box(1020,706,125*clamp(charge?charge/1.22:me.jet/1.8,0,1),13,c,3);
  box(1065,703,3,19,cream);
}
function actionHints() {
  const hit=fish.filter(f=>f.target===me).sort((a,b)=>a.time-b.time)[0];
  const d=cutDistance(me.s);
  if(hit) {
    const ready=me.charge>=.45, red=hit.time<.52;
    banner(409,24,382,57,red?'#d32b27':ink);
    itemArt('koi',456,51,1.05);
    label(`INCOMING   ${hit.time.toFixed(1)}s`,620,54,28,cream,'center',0,true);
    banner(451,80,301,33,ready?ice:gold);
    let response=ready?(red?'RELEASE TO RETURN':'HOLD • RETURN AT 0.5'):'DRIFT TO RETURN';
    if(me.flight)response='AIRBORNE';
    if(Math.max(me.safe,me.ring)>hit.time)response='PROTECTED';
    if(me.parry>hit.time)response='RETURN READY';
    label(response,600,98,20,ink);
  } else if(pack.some(k=>k.fuse>0 && inBellRange(k,me))) {
    banner(403,32,394,48,'#d32b27');
    itemArt('bell',448,56,.85);
    label('BELL  •  GET CLEAR!',628,58,24,cream,'center',0,true);
  } else if(message) {
    banner(418,36,364,47,ink);
    label(message.text,600,62,24,message.color,'center',0,true);
  }
  const wake=liveWake(me.s);
  if(wake && wake.lead!==me && d>-12 && d<108 && !me.cut && !wake.spent && me.x<9) {
    banner(383,660,434,51,ink);
    label('WAKE   '+me.links+'/3   ➜   RIVAL',583,688,24,ice,'center',0,true);
    itemArt('koi',770,686,.82);
  } else if(d>-31 && d<46 && me.x>1 && (d<36 || me.cut)) {
    const fast=me.v>=37.5;
    banner(422,664,361,47,fast?'#38f3cb':gold);
    label(fast?'CUT READY  ➜':'BOOST  ➜  135 KM/H',600,690,25,ink,'center',0,true);
  }
  if(me.jet) {
    for(let i=0;i<28;i++){
      const j=i%2?1:-1,u=mod(clock*2+noise(i+11),1),x=j*(455+u*364),y=noise(i)*777-245;
      line('#fffbd286',2+u*3,600+x,260+y,600+x*1.25,260+y*1.28);
    }
  }
}
function titleScreen() {
  box(0,0,1200,750,gradient(0,750,'#13335426','#10234300','#0b1832ad'));
  transform(592,138,1,1,-.065);
  label('KOI',-119,2,135,'#f04831','right',24,true);
  label('KOI',-120,-6,135,cream,'right',10,true);
  label('RUSH',-108,5,135,'#f04831','left',24,true);
  label('RUSH',-109,-4,135,gold,'left',10,true);
  itemArt('koi',-427,-32,1.65,-.4);
  banner(-249,61,498,48,ink);
  label(course.name,0,88,30,cream,'center',0,true);
  label('◀',-205,86,24,gold);
  label('▶',205,86,24,gold);
  banner(-170,107,340,32,night?'#fc6241':ice);
  label(night?'2 / 2   •   EXPERT   •   1.10 KM':'1 / 2   •   OPEN   •   0.92 KM',0,124,18,ink,'center',0,true);
  end();
  banner(399,603,402,72,gold,ink,6);
  label('ENTER   •   RACE',600,643,37,ink,'center',0,true);
  label('H   HOW TO PLAY      /      M   SOUND '+(mute?'OFF':'ON'),600,710,21,cream,'center',6);
  if(record) label('BEST  '+timeText(record),600,576,23,gold,'center',6);
}
function helpScreen() {
  box(0,0,1200,750,'#07132cbf');
  banner(233,58,734,638,'#12243e',cream);
  label(state==='pause'?'PAUSED':course.name,600,121,48,gold,'center',0,true);
  const rows=[
    ['WASD  /  ARROWS','Throttle, brake and steer'],
    ['SPACE + TURN','Drift • release for a jet'],
    ['E  /  CLICK','Use the item you picked up'],
    ['MOUSE','Drag to drive • right to drift'],
  ];
  rows.forEach(([key,desc],i)=>{
    label(key,291,191+i*41,22,ice,'left');
    label(desc,563,191+i*41,22,cream,'left');
  });
  for(const [i,kind] of ['jet','bell','koi'].entries()){
    itemArt(kind,319,387+51*i,.83);
    label(['Turbo • two charges in 5th–8th','Blast nearby karts & shield for 1s','Guard in 1st • hunt next or leader (5th+)'][i],369,388+51*i,22,cream,'left');
  }
  label('Release a charged drift at 0.5s or less to return a koi.',600,541,21,gold);
  label('Jump the wooden cut at 135 km/h. Rivals can hit all',600,574,21,gold);
  label('three teal pads in your wake to fire a koi back at you.',600,601,21,gold);
  label('ENTER   CONTINUE       R   RESTART       M   AUDIO',600,650,22,ice);
}
function finishScreen() {
  const win=place(me)===1;
  if(win) for(let i=0;i<110;i++) {
    transform(noise(i)*1200,noise(i+37)*740,1,1,i);
    box(-5,-9,8,16,[ice,gold,'#ff5344',cream][i%4]);end();
  }
  banner(257,572,686,103,ink,cream);
  label(win?'1st  •  VICTORY':ordinal(place(me))+'  •  +'+(me.done-order[0].done).toFixed(2)+'s',600,613,54,gold,'center',0,true);
  label(timeText(me.done)+'   /   '+me.clears+' CUTS   /   '+me.returns+' RETURNS   /   '+(previous && previous<=me.done?'BEST '+timeText(previous):'NEW BEST'),600,657,21,cream);
  banner(368,676,464,49,gold);
  label('R   REMATCH      •      ENTER   HOME',600,702,22,ink);
}
function drawHUD() {
  if(state==='title') return titleScreen();
  if(state==='help'||state==='pause') return helpScreen();
  standings();courseMap();
  if(state==='finish') return finishScreen();
  itemSlot();speedometer();
  if(state==='grid'||clock<.62) {
    label(state==='grid'?Math.ceil(count):'GO!',600,273,97,gold,'center',13,true);
  }
  if(state==='grid'||clock<2) {
    label('W  GAS    A D  STEER    SPACE  DRIFT    E  ITEM    P  PAUSE',574,708,19,cream,'center',7);
  } else actionHints();
}
