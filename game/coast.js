function windsock(x,y,size,dir,body,shade,t) {
  transform(x,y,size*dir,size,.09*dir);
  // Each band follows the gust with a little more delay towards the tail.
  const wave=u=>Math.sin(t*3+u*.038)*u*.075;
  transform(152,wave(152),1,1,Math.cos(t*3+5.8)*.24);
  path('M-13 -11 Q18 -17 53 -34 L29 0 L53 30 Q11 12 -12 10Z',body,shade,2);
  line(cream,3,4,-4,32,-20);
  line(cream,3,4,4,32,19);
  end();
  path('M49 -21 L84 -50 L85 -39 L104 -46 L96 -20Z',body,shade,2);
  for(let i=15;i>=0;i--) {
    const u=i*10,r=28+Math.sin(i*.285)*7-i;
    transform(u,wave(u),1,1);
    oval(0,0,14,r,i%3===0?cream:body,shade,1.7);
    if(i>4) {
      for(let j=-1;j<=1;j++) oval(3,j*r*.54,5,r*.23,i%3?shade:body);
    }
    end();
  }
  path('M-4 -28 Q44 -36 50 -26 Q39 -3 54 25 Q25 34 -4 28Z',body);
  oval(-4,0,10,30,shade,cream,4);
  oval(22,-6,16,17,cream,shade,2);
  oval(19,-6,10,12,ink);
  oval(16,-10,4,4,cream);
  path('M40 5 L70 8 L83 27 L62 23Z',body,shade,2);
  line(cream,3,43,0,74,6);
  end();
}
function pagoda(x,y,size) {
  transform(x,y,size);
  line('#283651',4,0,-105,0,-160);
  oval(0,-150,4,4,gold);
  for(let i=3;i>=0;i--) {
    const r=46-i*6, h=-i*30;
    box(-r*.65,h-26,r*1.3,29,'#d74730');
    box(0,h-26,r*.65,29,'#a5333e');
    for(let j=-2;j<=2;j++) box(r*j*.23-2,h-22,5,15,'#ffe990');
    shape('#203557',[-r-6,h-31,-r*.64,h-31,0,h-60,r*.64,h-31,r+6,h-31,r-5,h-20,-r+5,h-20]);
    line('#388099',3,-r,h-30,0,h-40,r,h-30);
    line('#ffac3e',3,-r+5,h-19,r-5,h-19);
  }
  end();
}
function stack(x,y,size,seed,building) {
  transform(x,y,size);
  shape(night?'#402e67':'#345375',[-84,0,-76,-51,-55,-83,-50,-139,34,-148,64,-81,68,-32,98,0]);
  shape(night?'#915581':'#678297',[-84,0,-76,-51,-55,-83,-50,-139,-3,-141,-29,-70,-17,-83,-42,-4]);
  shape('#283c60',[-20,0,5,-74,34,-148,41,-64,30,-44,51,-53,67,0]);
  for(let i=0;i<12;i++) {
    const a=noise(seed+i)*125-60,b=-noise(i)*96-22;
    shape('#afcada66',[a,b,a+noise(i+2)*10,b-2,a-8,b+28]);
  }
  if(building) pagoda(0,-138,.83);
  for(let i=0;i<28;i++) {
    const x=noise(seed*20+i)*142-71,h=-135+(Math.abs(x)-38)*.42+noise(i+7)*25;
    const c=noise(i+seed)<.32;
    oval(x,h,22,17,night?'#8e2c62':c?'#db5937':'#118068');
    oval(x-3,h-8,18,13,night?c?'#e54a84':'#fb808f':c?'#ff9643':'#7bce50');
    oval(x-7,h-14,11,6,night?'#ffd7c3':c?'#ffcd54':'#c7e948');
  }
  line(night?'#ff907e':'#fffdda',6,-101,-2,89,-2);
  end();
}
function cloud(x,y,w) {
  transform(x,y,w);
  for(let i=0;i<9;i++) {
    const h=(.2+noise(i))*Math.sin(i*.37)*50;
    oval(i*32,-h,37,h+16,'#ffffed');
    oval(i*32+4,6-h*.6,33,h*.64+12,'#ccf5ff');
  }
  box(-36,12,330,12,'#ccf5ff',6);
  end();
}
function lantern(x,y,w) {
  transform(x,y,w);
  oval(0,0,1.24,1.24,'#ff814822');
  oval(0,0,.84,.98,'#ff88422a');
  box(-.54,-.72,1.08,1.42,'#f64e50',.38,ink,.07);
  box(-.43,-.61,.86,1.22,'#ffae44',.3);
  oval(0,0,.35,.56,'#fff098');
  for(let i=-2;i<=2;i++)line('#f5464238',.034,-.52,i*.23,.52,i*.23);
  for(let j of [-1,1])box(-.32,j*.69-.09,.64,.18,ink,.05);
  line(gold,.08,0,.76,0,1.07);
  end();
}
function festivalSky(slide,t) {
  box(0,0,1200,213,gradient(0,212,'#292469','#a85396','#ff8774','#ffce74'));
  const sun=mod(990-slide,705*tau)-80;
  oval(sun,128,77,77,'#ffd17955');
  oval(sun,128,63,63,'#fff1b2');
  for(let i=0;i<25;i++){
    const x=mod(i*191-slide,705*tau);
    const y=mod(161*noise(i)-t*(3+noise(i)*9),205);
    lantern(x,y,3+noise(i+43)*8);
  }
  for(let i=0;i<6;i++){
    const x=mod(i*814+331-slide,705*tau);
    if(x>1300) continue;
    const age=mod(t*.52+i*.63,1),y=38+i*11;
    g.globalAlpha=1-age;
    for(let j=0;j<22;j++) {
      const r=Math.sqrt(age)*(j%2?58:95);
      const dx=r*Math.cos(j*tau/22),dy=r*Math.sin(j*tau/22);
      line(i%2?gold:ice,3,x+dx,y+dy+age*age*42,x+dx*.76,y+dy*.76+age*age*28);
      star(x+dx,y+dy+age*age*42,6,cream);
    }
    g.globalAlpha=1;
  }
}
function seascape(a,t) {
  const slide=a*705;
  if(night) festivalSky(slide,t);
  else box(0,0,1200,214,gradient(0,212,'#1485e4','#53cdff','#fffee2'));
  box(0,212,1200,538,night?gradient(212,670,'#ff8978','#895498','#182b65'):gradient(212,670,'#0fa8d6','#0fe4ce','#0078c5'));
  if(!night)for(let i=0;i<10;i++) {
    const x=mod(i*453-slide+t*2,705*tau)-360;
    if(x<1280) cloud(x,106+noise(i)*60,.6+noise(i+15));
  }
  for(let i=0;i<38;i++) {
    const x=mod(i*118-slide,705*tau)-126;
    if(x<1350) {
      const h=30+noise(i+13)*78;
      shape(night?(i%2?'#a85381':'#763972'):(i%2?'#66b6ce':'#87cbd1'),[x-115,212,x-44,218-h*.72,x-19,206-h,x,214-h,x+50,194,x+110,212]);
    }
  }
  for(let i=0;i<185;i++) {
    const x=noise(i*3)*1250-50,y=noise(i+4)**2*510;
    box(x,215+y,8+noise(i+47)*y*.5,1+y*.018,night?'#ffc29683':i%3?'#cffff477':'#0888bf72',4);
    if(i%10===0)star(x,y+213,Math.sin(t*3+i)*9,'#fffdd8');
  }
  for(let i=0;i<14;i++) {
    const x=mod(25+i*325-slide,705*tau)-160;
    if(x<1400) stack(x,225+noise(i)*35,.4+noise(i+11)*.64,i,i%3===0 || night && i%2);
  }
  for(let i=0;i<6;i++) {
    const x=mod(i*(705*tau/6)+260-slide+t*6,705*tau)-280;
    if(x>1480) continue;
    windsock(x,85+Math.sin(t+i)*14,.64+noise(i+22)*.42,i%2?-1:1,i%2?'#1d9dcd':'#fa5035',i%2?'#244889':'#992d41',t);
  }
}
