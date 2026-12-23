const canvas=document.querySelector('canvas');
const g=canvas.getContext('2d',{alpha:false});
const ink='#11203a', cream='#fff8dc', gold='#ffdb32', ice='#62fff8';
const tau=Math.PI*2;
function transform(x,y,w=1,h=w,r=0) {
  g.save();g.translate(x,y);g.rotate(r);g.scale(w,h);
}
function end(){g.restore();}
function paint(fill,stroke,width) {
  if(fill) {g.fillStyle=fill;g.fill();}
  if(stroke) {g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function box(x,y,w,h,fill,rad=0,stroke=null,width=2) {
  if(!rad&&!stroke) {g.fillStyle=fill;g.fillRect(x,y,w,h);return;}
  g.beginPath();g.roundRect(x,y,w,h,rad);paint(fill,stroke,width);
}
function oval(x,y,rx,ry,fill,stroke,width=2,angle=0) {
  g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);paint(fill,stroke,width);
}
function shape(fill,pts,stroke,width=2,close=true) {
  g.beginPath();g.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  if(close)g.closePath();
  paint(fill,stroke,width);
}
function line(color,w,...pts){shape(null,pts,color,w,false);}
function path(d,fill,stroke,width=2) {
  const p=new Path2D(d);
  if(fill) {g.fillStyle=fill;g.fill(p);}
  if(stroke) {g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p);}
}
function gradient(y1,y2,...colors) {
  const gr=g.createLinearGradient(0,y1,0,y2);
  colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));
  return gr;
}
function label(s,x,y,size,c=cream,align='center',edge=0,slant=false) {
  g.font=`${slant?'italic ':''}1000 ${size}px "Arial Black",Arial,sans-serif`;
  g.textAlign=align;g.textBaseline='middle';
  if(edge){g.strokeStyle=ink;g.lineWidth=edge;g.strokeText(s,x,y);}
  g.fillStyle=c;g.fillText(s,x,y);
}
function star(x,y,r,c) {
  transform(x,y,r);
  shape(c,[0,-1,.21,-.2,.81,0,.21,.21,0,1,-.21,.21,-.81,0,-.21,-.21]);
  end();
}
function noise(n) { return mod(Math.sin(n*133.134+3.33)*1283.743,1); }
function itemArt(kind,x,y,scale,angle=0) {
  transform(x,y,scale,scale,angle);
  if(kind==='jet') {
    path('M 0 -29 L -23 5 L -6 5 L -13 28 L 24 -9 L 7 -9 L 17 -29 Z','#ffbe13',ink,5);
    shape('#ffff94',[0,-26,-18,2,-2,2,-7,17,7,-4,-7,-4,11,-26]);
  } else if(kind==='koi') {
    path('M-11 -6 Q-18 -20 -31 -19 L-26 -2 L-33 15 Q-18 15 -9 8 Q18 25 29 3 Q27 -17 3 -16 L-10 -24Z','#ff4b2b',ink,4);
    path('M-10 7 Q15 23 27 4 Q20 11 14 -2 Q8 -12 0 -13 Q6 -2 -10 7','#ffefc8');
    oval(16,-3,5,6,ink);
    line(ink,3,10,-11,22,-6);
    line(cream,2,-24,-12,-17,-7);
    shape('#be2636',[-1,-1,-14,2,-6,11],ink,2);
  } else {
    oval(0,-19,7,7,gold,ink,4);
    oval(0,19,7,7,'#ff5951',ink,4);
    path('M -24 16 Q -15 5 -16 -5 C -16 -25 16 -25 16 -5 Q 16 5 24 16 Z','#48f3d4',ink,5);
    line('#fffeae',5,-8,-6,-10,3);
    line(ink,3,-18,8,18,8);
    line(cream,3,-26,-13,-31,-18);
    line(cream,3,26,-13,31,-18);
  }
  end();
}
