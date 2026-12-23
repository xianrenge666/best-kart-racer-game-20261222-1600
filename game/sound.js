let audio,motor,volume,mute=false,lastBeat=-1;
function initAudio() {
  if(!window.AudioContext || mute) return;
  if(!audio) {
    audio=new AudioContext();
    motor=audio.createOscillator();
    motor.type='triangle';
    volume=audio.createGain();
    volume.gain.value=0;
    motor.connect(volume).connect(audio.destination);
    motor.start();
  }
  if(audio.state==='suspended') audio.resume();
}
const tones={
  tick:[460],go:[922,1380],boost:[180,410,605],spin:[480,356,243,154,90],get:[766,1012],
  charge:[659],alarm:[680,360,680,360],shot:[225,444],bell:[622,830,1244],jump:[448,554,711,1024],
  bump:[73,54],splash:[417,238,127,89],win:[523,659,784,1047,784,1047,1319]
};
function cue(name) {
  if(!audio||mute)return;
  tones[name].forEach((f,i)=>{
    const o=audio.createOscillator(),v=audio.createGain();
    const start=audio.currentTime+i*(name==='win'?.135:.062);
    o.type=name==='alarm'||name==='bump'?'sawtooth':'sine';
    o.frequency.value=f;
    v.gain.setValueAtTime(.062,start);
    v.gain.exponentialRampToValueAtTime(.001,start+.24);
    o.connect(v).connect(audio.destination);o.start(start);o.stop(start+.25);
  });
}
const riffs=[
  [12,null,7,9,14,null,12,7,9,4,2,null,4,null,7,null,
   12,14,16,null,19,16,14,9,7,null,9,4,2,null,0,null],
  [7,5,2,null,10,7,5,2,0,null,5,7,12,null,14,17,
   19,null,17,14,12,10,7,null,5,null,2,7,5,2,0,null]
];
function scoreBeat() {
  // Eighth notes follow race time so pausing doesn't let the music run ahead.
  if(mute||state!=='race'){lastBeat=-1;return;}
  const beat=Math.floor(clock*(night?4.75:4.25));
  if(beat===lastBeat)return;
  lastBeat=beat;
  function pluck(freq,level,length,type='sine',kick=false) {
    const at=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();
    o.type=type;
    o.frequency.value=freq;
    if(kick)o.frequency.exponentialRampToValueAtTime(46,at+.07);
    v.gain.setValueAtTime(0,at);
    v.gain.linearRampToValueAtTime(level,at+.006);
    v.gain.exponentialRampToValueAtTime(.0001,at+length);
    o.connect(v).connect(audio.destination);
    o.start(at);o.stop(at+length+.01);
  }
  const riff=riffs[+night],note=riff[beat%32];
  const base=night?293.66:261.63;
  if(beat%2===0) {
    pluck(162,.068,.23,'sine',true);
    const bass=(night?[0,-2,-5,-7]:[0,-3,-5,-7])[Math.floor(beat/8)%4];
    pluck(base*.25*2**(bass/12),.045,.42,'triangle');
  }
  if(note!==null && (beat%64<32 || me.laps.length===2)) {
    const f=base*2**(note/12);
    pluck(f,.029,.4,'triangle');
    pluck(f*2,.012,.18);
  }
  if(me.jet && beat%2)pluck(base*3,.014,.09);
}
function engine() {
  if(!audio)return;
  scoreBeat();
  const active=!mute && state==='race';
  volume.gain.setTargetAtTime(active?.036:0,audio.currentTime,.035);
  motor.frequency.setTargetAtTime(54+me.v*2.8+(me.slide?36:0)+Math.sin(clock*30)*4,audio.currentTime,.024);
}
