// Raised hubs, seat, axle and pipes are positioned in kart space. One unit = 1 cm.
function kartBody(k,yaw,t) {
  const c=Math.cos(yaw),s=Math.sin(yaw),side=Math.abs(s),tone=k.color;
  const X=(x,z)=>x*c+z*s, Y=(x,z,h)=>-h-43+.33*(x*s-z*c);
  function hull(x,z,w,l,h,depth,col) {
    const points=[[x-w,z-l],[x+w,z-l],[x+w,z+l],[x-w,z+l]];
    const rim=points.map(([a,b])=>[X(a,b),Y(a,b,h)]);
    const bottom=rim.map(([a,b])=>[a,b+depth]);
    for(let i=0;i<4;i++){
      let j=(i+1)%4;
      if(rim[i][0]<rim[j][0]) {
        const face=[...rim[i],...rim[j],...bottom[j],...bottom[i]];
        shape(col,face,ink,4);shape(i===0?'#5b112945':'#140c3c66',face);
      }
    }
    shape(col,rim.flat(),ink,4);
    line('#ffffff99',3,...rim[0],...rim[1]);
  }
  function wheel(a,b) {
    const r=b<0?30:25;
    const w=21+side*6;
    transform(X(a,b),Y(a,b,r),r/30);
    box(-w,-29,2*w,58,'#182237',13,ink,4);
    box(-w+3,-25,w*2-6,25,'#38455b',9);
    for(let i=0;i<5;i++){
      const y=-22+mod(i*10+t*k.v*9,50);
      line('#11192d',4,-w+3,y-4,0,y+1,w-3,y-4);
    }
    if(side>.09) {
      const a=Math.sign(s)*(w-side*19);
      oval(a,0,side*26,27,'#171932',ink,3);
      oval(a,0,side*19,20,tone,ink,3);
      oval(a,0,side*11,12,'#38405c',ink,3);
      oval(a,0,side*5,6,cream);
    }
    end();
  }
  const wheels=[[-83,-66],[83,-66],[-79,65],[79,65]].sort(([x,z],[a,b])=>Y(x,z,0)-Y(a,b,0));
  for(const [a,b] of wheels) if(Y(a,b,0)<-43) wheel(a,b);
  hull(0,0,70,111,40,24,tone);
  hull(0,0,65,103,23,14,'#3c455b');
  hull(0,76,56,33,60,21,tone);
  hull(0,76,18,33,62,2,cream);
  hull(0,0,48,50,59,20,'#292642');
  for(const [a,b] of wheels) if(Y(a,b,0)>=-43) wheel(a,b);
  if(c<0) {
    hull(0,107,70,9,37,14,tone);
    box(X(0,117)-22,Y(0,117,33)-10,44,21,ink,4);
    label('0'+(k.id+1),X(0,117),Y(0,117,33)+2,19,cream,'center',0,true);
    for(let j of [-1,1]) oval(X(36*j,110),Y(36*j,110,46),12,7,cream,ink,4);
  }
  transform(X(0,9),Y(0,9,82),1,1,-k.slide*.1);
  oval(0,1,43,42,tone,ink,5);
  for(const j of [-1,1]) {
    oval(j*38*c+s*21,4,13,21,tone,ink,4,-j*.4);
    oval(j*34*c+s*30,14,12,10,'#382442',ink,4);
  }
  driver(k,c,s,t);
  end();
  if(c>0) {
    hull(0,-80,51,21,56,24,tone);
    hull(0,-108,69,9,28,13,'#485375');
    transform(X(0,-102),Y(0,-102,45),Math.max(.36,c),1,s*.32);
    box(-27,-13,54,25,ink,6);
    label('0'+(k.id+1),0,1,21,cream,'center',0,true);
    for(let j of [-1,1]) {
      box(j*39-9,-11,18,9,'#ff3737',3,ink,2);
      box(j*39-6,-10,12,3,'#ffeb63');
    }
    end();
    for(let j of [-1,1]) {
      const x=X(j*42,-99),y=Y(j*42,-99,22);
      oval(x,y,15,14,'#97aec3',ink,4);
      oval(x,y,10,10,k.jet>0?cream:'#091832',ink,2);
    }
  }
}
function driver(k,c,s,t) {
  const red=!k.id,fur=red?'#ef5427':k.color, ear=red?'#752733':ink;
  if(red) {
    const wind=9*Math.sin(t*20)+k.slide*14;
    transform(-12,-14,1,1,wind*.012);
    path('M-6 0 Q-49 -19 -80 -9 L-123 -29 L-101 -1 L-123 8 Q -99 21 -78 13 Q-37 7 -6 24 Z','#fd3344',ink,4);
    line('#ffbd43',5,-91,-11,-83,11);
    end();
  }
  const tilt=k.slide*.14+Math.sin(t*9)*.013;
  transform(0,-49,1,1,tilt);
  if(k.kind==='bunny') for(let j of [-1,1]) {
    oval(25*j,-50,14,46,fur,ink,4,j*.22);
    oval(25*j,-57,7,31,cream,null,0,j*.22);
  }
  if(k.kind==='chick') path('M -20 -37 L-34 -69 Q -17 -66 -8 -55 Q-6 -78 10 -73 L 7 -42Z',fur,ink,4);
  if(k.kind==='penguin') box(-10,-73,20,36,'#ff4d49',7,ink,4);
  if(k.kind==='bear'||k.kind==='frog') for(let j of [-1,1]) oval(j*36,-37,20,20,fur,ink,4);
  if(['panda','cat','fox'].includes(k.kind)) for(let j of [-1,1]) {
    transform(j*29,-26,j,1);
    path('M-19 -7 Q-2 -32 23 -40 Q35 -35 22 17 Z',red?cream:fur,ink,5);
    path('M-8 -3 Q0 -18 19 -29 L15 6 Z',ear);
    end();
  }
  path('M-54 -3 Q-55 -46 0 -46 Q52 -46 54 -4 L61 14 L50 14 L53 24 Q24 42 0 40 Q-31 42 -53 24 L-50 14 L-61 14Z',fur,ink,5);
  path('M-49 -12 Q-42 -48 8 -41 Q-33 -37 -49 -12','#ffeba592');
  path('M-50 17 Q-26 27 -23 9 Q0 34 23 9 Q26 27 50 17 Q39 37 0 38 Q-39 37 -50 17',red?'#983539':'#15234144');
  if(red) {
    path('M-54 -12 Q-12 -4 54 -12 L55 2 Q0 11 -55 1Z','#442946',ink,3);
    box(-14*c,-7,23,13,'#ffc64d',4,ink,3);
    path('M -39 33 Q0 43 39 33 L38 45 Q1 57 -41 45Z','#ff3441',ink,3);
  } else {
    line(ink,9,-53,-4,0,2,53,-4);
    line(cream,4,-52,-5,0,1,52,-5);
    label(k.name[0],0,15,18,cream,'center',4);
  }
  if(c<.74) {
    transform(s*42,3,Math.min(1,1.35-c),1);
    oval(0,12,34,19,cream);
    oval(0,16,8,5,ink);
    path('M-10 23 Q 0 34 11 21 Q 1 42 -10 23','#e9543b',ink,2);
    box(-42,-20,84,30,'#1c5777',13,ink,5);
    line(ice,5,-27,-12,-35,0);
    line(ice,6,-12,-13,-22,1);
    end();
  }
  end();
  if(red && c>0) {
    transform(21,12,1,1,Math.sin(t*12)*.12-k.slide*.34);
    path('M-3 6 Q41 19 46 -1 Q46 -29 64 -29 Q87 -29 80 3 Q68 48 7 36Z','#fa702e',ink,5);
    path('M20 12 Q29 13 34 10 L44 32 L27 36Z M46 -4 L79 7 L70 21 L40 3Z M48 -17 Q53 -29 67 -26 Q79 -25 81 -10Z',cream);
    end();
  }
}
function drawKart(k,x,y,scale,yaw) {
  transform(x,y,scale/100);
  const t=clock+Math.max(0,3-count);
  if(k.spin>0 && state!=='finish') yaw+=tau*(1-k.spin/.72);
  if(k.ring>0) {
    oval(0,-100,148,134,'#6fffff3b',ice,6);
    oval(0,-56,167,42,null,cream,3);
  }
  if(k.safe>0 && !k.spin && Math.sin(t*38)>0 && state!=='finish') g.globalAlpha=.84;
  if(k.slide && state!=='finish') for(let j of [-1,1]) {
    const sx=j*76-65*Math.sin(yaw),sy=-5+j*23*Math.sin(yaw);
    for(let n=0;n<11;n++){
      const u=mod(n/11+t*2.1,1),r=9+20*u;
      const a=sx-k.slide*u*153+noise(n)*27,b=sy+u*45-noise(n+3)*34;
      g.globalAlpha=.42*(1-u);
      oval(a,b,r*1.4,r,cream);
    }
    g.globalAlpha=1;
  }
  kartBody(k,yaw,t);
  if(k.jet>0 && Math.cos(yaw)>.2) for(let j of [-1,1]) {
    transform(j*42*Math.cos(yaw)-99*Math.sin(yaw),-32+j*13*Math.sin(yaw),1,1.2+noise(j+~~(t*37))*.8,yaw*.8);
    shape('#00cfffaf',[-16,0,-22,41,-11,32,2,97,19,27,12,29,15,0]);
    shape(ice,[-13,0,-6,47,0,39,6,72,13,0]);
    shape('#fffcdc',[-9,0,0,44,9,0]);
    end();
  }
  if(k.slide && state!=='finish') for(let i=0;i<36;i++) {
    const j=i%2?1:-1,u=mod(noise(i)+t*4,1);
    const sx=j*76-65*Math.sin(yaw), sy=-5+j*23*Math.sin(yaw);
    const dir=noise(i+32)*130*j-k.slide*149;
    const rise=noise(i+16)*140-54;
    line(k.charge>1.22?gold:k.charge>.45?ice:cream,7-5*u,sx+dir*u,sy+rise*u,sx+dir*u*.61,sy+rise*u*.61);
    if(i%4===0) star(sx+dir*u,sy+rise*u,11*(1-u),cream);
  }
  end();
}
