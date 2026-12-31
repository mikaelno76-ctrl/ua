'use strict';
const sound=(()=>{
  let ctx,bus,filter,motor,amp,noise,enabled=false,suspended=false;
  const samples={};
  const files={groan:'groan.mp3',launch:'launch.mp3',boom:'boom.mp3'};
  function open(){
    if(ctx)return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    ctx=new AC();bus=ctx.createGain();bus.gain.value=0;
    const limit=ctx.createDynamicsCompressor();
    bus.connect(limit);limit.connect(ctx.destination);
    for(const [id,file] of Object.entries(files)){
      fetch(file).then(r=>r.arrayBuffer()).then(buf=>ctx.decodeAudioData(buf,b=>samples[id]=b)).catch(()=>{});
    }
    const length=ctx.sampleRate*3;
    noise=ctx.createBuffer(1,length,ctx.sampleRate);const data=noise.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=Math.random()*2-1;
    const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;
    filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=170;
    const water=ctx.createGain();water.gain.value=.18;
    src.connect(filter);filter.connect(water);water.connect(bus);src.start();
    motor=ctx.createOscillator();motor.type='triangle';motor.frequency.value=60;
    amp=ctx.createGain();amp.gain.value=.016;motor.connect(amp);amp.connect(bus);motor.start();
  }
  function toggle(value){
    enabled=value;
    if(value){try{open()}catch{enabled=false}}
    if(!ctx)return false;
    if(value)ctx.resume().catch(()=>{});
    bus.gain.setTargetAtTime(enabled&&!suspended?.78:0,ctx.currentTime,.028);
    return enabled;
  }
  function pause(state){
    suspended=state;if(!ctx)return;
    if(state)ctx.suspend().catch(()=>{});
    else if(enabled){ctx.resume().catch(()=>{});bus.gain.setTargetAtTime(.78,ctx.currentTime,.032)}
  }
  function play(id,gain=1,speed=1,offset=0){
    if(!samples[id])return;
    const src=ctx.createBufferSource(),gainNode=ctx.createGain();
    src.buffer=samples[id];src.playbackRate.value=speed;gainNode.gain.value=gain;
    src.connect(gainNode);gainNode.connect(bus);src.start(0,offset);
  }
  function tone(f,f2,gain,seconds,delay=0,wave='sine',vibration=0){
    const t=ctx.currentTime+delay,src=ctx.createOscillator(),v=ctx.createGain();src.type=wave;
    src.frequency.setValueAtTime(f,t);src.frequency.exponentialRampToValueAtTime(f2,t+seconds);
    if(vibration){
      const shake=ctx.createOscillator(),n=ctx.createGain();shake.frequency.value=19;n.gain.value=vibration;
      shake.connect(n);n.connect(src.frequency);shake.start(t);shake.stop(t+seconds);
    }
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+Math.min(.032,seconds*.3));v.gain.exponentialRampToValueAtTime(.0001,t+seconds);
    src.connect(v);v.connect(bus);src.start(t);src.stop(t+seconds+.01);
  }
  function hiss(low,high,vol,duration,delay=0){
    const t=ctx.currentTime+delay,b=ctx.createBiquadFilter(),v=ctx.createGain(),s=ctx.createBufferSource();s.buffer=noise;
    b.type='bandpass';b.frequency.setValueAtTime(low,t);b.frequency.exponentialRampToValueAtTime(high,t+duration);b.Q.value=1.4;
    v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.04);v.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(b);b.connect(v);v.connect(bus);s.start(t);s.stop(t+duration);
  }
  function event(kind,p=0){
    if(!ctx||!enabled||suspended)return;
    switch(kind){
      case 'ping':case 'friend':case 'start':
        tone(970,930,.087,1.3);tone(966,925,.032,.9,.16);break;
      case 'enemy':tone(480,380,.09,.38);tone(480,380,.05,.33,.15);break;
      case 'ready':tone(1210,1330,.085,.38);break;
      case 'focus':hiss(1800,210,.16,.9);tone(155,57,.16,.95);break;
      case 'detected':tone(682,548,.1,.4);break;
      case 'alarm':for(let i=0;i<3;i++)tone(660,500,.12,.43,.33*i,'triangle');break;
      case 'creak':
        play('groan',.53+.25*p,.86+Math.random()*.35,2.52);
        for(let i=0;i<4;i++){
          const f=138+i*97+Math.random()*22;
          tone(f*1.04,f*.66,.054+p*.04,.75+Math.random()*.9,.13*i,'triangle',f*.025);
          hiss(1820,330,.073,.22,.11*i);
        }break;
      case 'crush':case 'sunk':
        play('groan',1,.89,2.52);hiss(3600,240,.85,1.85,.35);
        tone(211,34,.32,1.4,.15,'triangle',13);play('boom',.72,1.22);break;
      case 'torpedo':
        play('launch',.95,.87);tone(103,45,.29,1.72);hiss(460,1550,.21,2.78,.41);break;
      case 'impact':case 'hit':case 'distant':
        play('boom',kind==='distant'?.31:.98,kind==='hit'?1.26:1);
        hiss(1450,125,kind==='distant'?.12:.56,1.7);
        tone(127,30,.24,1.7);break;
      case 'jas':hiss(250,2200,.7,2.2);hiss(950,240,.51,1.13,1.04);break;
      // Det nya: radio, hemvärnets kulspruta, stridsbåten och förlusterna.
      case 'klick':tone(1500,1250,.045,.06);break;
      case 'rapport':hiss(2600,2300,.13,.1);tone(880,880,.05,.11,.1);tone(1175,1175,.05,.13,.24);hiss(2600,2300,.09,.08,.42);break;
      case 'hv':hiss(2600,2300,.12,.1);tone(880,880,.05,.1,.1);break;
      case 'ksp':hiss(1900,280,.3,.09);tone(190,90,.08,.08);break;
      case 'kj':hiss(160,520,.55,2.7);tone(62,118,.13,2.5,0,'sawtooth');hiss(900,2400,.2,2.4,.3);break;
      case 'bordad':tone(660,880,.09,.24);tone(880,1320,.09,.42,.2);break;
      case 'forlust':play('boom',.85,.82);tone(180,38,.26,1.7);hiss(900,110,.5,1.7);tone(330,165,.1,1.5,.5,'triangle');break;
      case 'hamnd':hiss(250,2000,.4,2);for(let i=0;i<4;i++)hiss(1500,120,.3,.5,1.5+i*.28);break;
      case 'bom':tone(420,170,.08,.55);break;
      case 'framme':tone(300,205,.11,.6,0,'triangle');tone(240,150,.11,.85,.45,'triangle');break;
      case 'felbat':tone(220,104,.15,1.5,0,'triangle');break;
      case 'heli':for(let i=0;i<21;i++)hiss(140,67,.4,.18,.114*i);hiss(1230,170,.43,1,1.64);break;
      case 'visby':hiss(425,130,.4,1.9);break;
      case 'burst':hiss(2260,80,.51,.5);tone(154,64,.1,.29);break;
      case 'win':tone(804,805,.11,1.95);tone(1608,1610,.035,1.44,.05);break;
    }
  }
  function move(p,active){
    if(!ctx||!enabled||suspended)return;
    const speed=active?Math.min(1,Math.hypot(p.vx,p.vy)/42):0;
    motor.frequency.setTargetAtTime(58+speed*37,ctx.currentTime,.13);
    amp.gain.setTargetAtTime(.014+speed*.03,ctx.currentTime,.1);
    filter.frequency.setTargetAtTime(135+speed*312,ctx.currentTime,.21);
  }
  return {toggle,pause,event,move,get enabled(){return enabled}};
})();
