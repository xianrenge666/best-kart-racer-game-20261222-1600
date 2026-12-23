const held=new Set();
let mouse=false,steer=0,right=false;
function clearKeys(){held.clear();mouse=false;right=false;}
function pauseRace() {
  if(state==='race'||state==='grid') {
    pausedFrom=state; state='pause'; clearKeys();
  }
}
function command(key) {
  initAudio();
  if(state==='title' && ['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(key)) {
    selectCourse(night?0:1);
    reset();
    cue('get');
    return;
  }
  if(key==='KeyM') {mute=!mute;initAudio();return;}
  if(key==='KeyR') {reset('grid');cue('tick');return;}
  if(state==='title' && key==='KeyH') {state='help';return;}
  if(['Escape','KeyP','KeyH'].includes(key)) {
    if(state==='pause')state=pausedFrom;
    else if(state==='help')state='title';
    else pauseRace();
  } else if(key==='Enter'||(key==='Space' && state==='title')) {
    if(state==='pause')state=pausedFrom;
    else if(state==='title') {reset('grid'); cue('tick');}
    else if(state==='finish'||state==='help') reset();
  } else if(key==='KeyE' && state==='race') useItem(me);
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
  if(!e.repeat)command(e.code);
  held.add(e.code);
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{clearKeys();pauseRace();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearKeys();pauseRace();}});
canvas.oncontextmenu=e=>e.preventDefault();
function pointer(e) {
  const b=canvas.getBoundingClientRect();
  steer=clamp(((e.clientX-b.left)/b.width-.5)*3,-1,1);
}
canvas.onpointerdown=e=>{
  pointer(e);canvas.setPointerCapture(e.pointerId);
  if(state==='title' && e.offsetY/canvas.clientHeight>.91)command(e.offsetX/canvas.clientWidth>.5?'KeyM':'KeyH');
  else if(state==='title' && e.offsetY/canvas.clientHeight<.39)command('ArrowRight');
  else if(!['grid','race'].includes(state))command('Enter');
  else if(e.button===2)right=true;
  else if(e.button===1||e.offsetY/canvas.clientHeight<.2 && e.offsetX/canvas.clientWidth>.77)command('KeyE');
  else mouse=true;
};
canvas.onpointermove=e=>{pointer(e);right=!!(e.buttons&2);if(!e.buttons)mouse=false;};
canvas.onpointerup=canvas.onpointercancel=()=>{mouse=right=false;};
function readInput() {
  const down=(a,b)=>held.has(a)||held.has(b);
  return {
    gas:mouse||down('ArrowUp','KeyW'), brake:down('ArrowDown','KeyS'),
    turn:mouse?steer:Number(down('ArrowRight','KeyD'))-Number(down('ArrowLeft','KeyA')),
    drift:right||down('Space','ShiftLeft')
  };
}
let lastFrame=0,residue=0;
function frame(now) {
  residue+=Math.min(.1,(now-lastFrame)/1000);lastFrame=now;
  const input=readInput();
  while(residue>=1/120){advance(1/120,input);residue-=1/120;}
  g.lineJoin=g.lineCap='round';
  paintRace(now/1000);
  drawHUD();
  engine();
  requestAnimationFrame(frame);
}
selectCourse(0);
reset();
requestAnimationFrame(frame);
