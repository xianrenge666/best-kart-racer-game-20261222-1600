// Track coordinates are metres along the centre line and metres to its right.
const courses=[
  {name:'BREAKWATER GP',size:460,cut:88,
   pads:[[185,-4],[303,-5],[397,4],[490,-3],[620,4],[745,4],[818,5],[882,-5]],
   rows:[52,116,212,350,512,576,674,792]},
  {name:'LANTERN NARROWS',size:552,cut:180,
   pads:[[72,4],[116,-4],[272,-4],[393,-4],[464,4],[608,4],[683,-4],[796,-4],[923,4],[1022,-4]],
   rows:[33,138,208,351,451,583,718,760,882,978]}
];
const LAPS=3;
let night,course,HALF,LENGTH,FINISH,pads,island,mapScale,mapX,mapZ;
function selectCourse(index) {
  night=index===1;
  course=courses[index];
  HALF=course.size; LENGTH=HALF*2; FINISH=LAPS*LENGTH;
  pads=course.pads;
  island=surveyIsland();
  const xs=island.map(p=>p.x),zs=island.map(p=>p.z);
  mapX=(Math.min(...xs)+Math.max(...xs))/2;
  mapZ=(Math.min(...zs)+Math.max(...zs))/2;
  mapScale=175/(Math.max(...zs)-Math.min(...zs));
  stockCourse(course.rows);
}
const mod = (x,n) => (x%n+n)%n;
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const mix = (a,b,t) => a+(b-a)*t;
const sector = s => mod(s,HALF);
const cutDistance = s => sector(s)-course.cut;
function curvature(s) {
  const p=sector(s);
  if(night) {
    if(p<32) return 0;
    if(p<92) return 1/45;
    if(p<156) return -1/38;
    if(p<192) return 0;
    if(p<324) return 1/47;
    if(p<362) return 0;
    if(p<414) return -1/35;
    if(p<506) return (Math.PI-60/45+64/38-132/47+52/35)/92;
    return 0;
  }
  if (p<100) return 0;
  if (p<244) return 1/56;
  if (p<270) return 0;
  if (p<326) return -1/42;
  if (p<414) return (Math.PI-144/56+56/42)/88;
  return 0;
}
function surveyIsland() {
  let x=0,z=0,a=0;
  const points=[];
  for(let s=0;s<=LENGTH;s++) {
    points.push({x,z,a});
    const k=curvature(s+.5);
    x+=Math.sin(a+k*.5);
    z+=Math.cos(a+k*.5);
    a+=k;
  }
  return points;
}
function trackPoint(s,lane=0) {
  const p=mod(s,LENGTH), i=Math.floor(p), f=p-i;
  const u=island[i],v=island[i+1],a=mix(u.a,v.a,f);
  return {x:mix(u.x,v.x,f)+lane*Math.cos(a),z:mix(u.z,v.z,f)-lane*Math.sin(a),a};
}
function jettyEdge(d) {
  return 8+10*clamp(Math.min(d,148-d)/23,0,1);
}
const padUnder = (s,x) => pads.some(([p,l])=>Math.abs(mod(s,LENGTH)-p)<4 && Math.abs(x-l)<2.6);
// A successful takeoff wakes the three turbines on the longer road.
// Each jumper gives the pack one return shot. Stay on the arc for all three.
const turbines = [[54,0],[81,2.6],[108,4.9]];
function liveWake(s) {
  const w=wakes[Math.floor(mod(s,LENGTH)/HALF)];
  return w && w.until>clock?w:null;
}
function rideWake(k,old,d) {
  if(old<46 && d>=46) k.links=0;
  if(k.cut || k.spin || d<54 || d>110) return;
  const wake=liveWake(k.s);
  if(!wake || wake.lead===k)return;
  turbines.forEach(([p,x],i)=>{
    if(old<p && d>=p && Math.abs(k.x-x)<2.55) {
      boost(k,.83);
      if(k.links===i) k.links++;
      if(k.links===3 && !wake.spent && !wake.lead.done && wake.lead.s>k.s) {
        wake.spent=true;
        fireKoi(k,wake.lead);
        if(k===me) announce('3 / 3   •   KOI AWAY!',ice,1.2);
      }
    }
  });
}
