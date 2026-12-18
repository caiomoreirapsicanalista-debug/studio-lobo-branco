// Música da capa · canção de mar em 6/8. O contexto de som é o mesmo da partida.
(function(){
 'use strict';
 function startMusic(ctx){
   const bus=ctx.createGain();
   bus.gain.value=.68;bus.connect(ctx.destination);
   // Dois compassos por acorde. Intervalos em semitons a partir de ré.
   const chords=[[0,7,16,19],[7,14,17,21],[9,16,19,24],[5,12,21,24],
                 [0,7,16,19],[5,12,17,21],[7,14,17,21],[0,7,16,19]];
   const melody=[[19,21,24,28],[26,24,21,19],[21,24,28,31],[29,28,24,21],
                 [19,24,26,28],[29,33,28,24],[26,29,24,21],[24,19,24,null]];
   const beat=.275;
   let step=0,next=ctx.currentTime+.025;
   function pluck(pitch,at,volume,duration,attack=.009){
     const f=146.8324*2**(pitch/12);
     for(const harmonic of [1,2.002,3.01]){
       const osc=ctx.createOscillator(),env=ctx.createGain();
       const end=at+duration/Math.sqrt(harmonic);
       osc.frequency.value=f*harmonic;
       env.gain.setValueAtTime(0,at);
       env.gain.linearRampToValueAtTime(volume/(harmonic*harmonic),at+attack);
       env.gain.exponentialRampToValueAtTime(.00005,end);
       osc.connect(env).connect(bus);osc.start(at);osc.stop(end+.01)
     }
   }
   function bars(){
     while(next<ctx.currentTime+.21){
       const i=Math.floor(step/12)%chords.length,b=step%12;
       const chord=chords[i],path=[0,2,1,3,2,1,0,2,3,1,2,3];
       pluck(chord[path[b]],next,b%6===0?.097:.047,1.24);
       const line=[0,4,6,9].indexOf(b);
       if(line>=0&&melody[i][line]!=null)pluck(melody[i][line],next+.018,.088,1.86,.043);
       step++;next+=beat;
     }
   }
   bars();
   const timer=setInterval(bars,95);
   return ()=>{
     clearInterval(timer);
     bus.gain.setTargetAtTime(0,ctx.currentTime,.044);
     setTimeout(()=>bus.disconnect(),300)
   }
 }
 function open({sky,label,description,play,toggleSound,audio}){
   const el=document.getElementById('cover'),stage=document.getElementById('stage');
   const island=document.getElementById('island'),logo=document.getElementById('coverLogo');
   const button=document.getElementById('startGame'),sound=document.getElementById('coverSound');
   const motion=matchMedia('(prefers-reduced-motion: reduce)');
   const scene=NoronhaView.islandScene(island,logo,sky);
   const listeners=new AbortController(),options={signal:listeners.signal};
   let request=0,time=0,last=0,stopMusic=null;
   function music(){
     const context=audio();
     if(!context||document.hidden){stopMusic?.();stopMusic=null}
     else if(!stopMusic)stopMusic=startMusic(context)
   }
   function animate(now){
     if(now-last>=32){
       if(last)time+=Math.min(.09,(now-last)/1000);
       last=now;scene.paint(time)
     }
     request=requestAnimationFrame(animate)
   }
   function redraw(){
     cancelAnimationFrame(request);last=0;
     if(document.hidden)return;
     scene.resize();scene.paint(motion.matches?0:time);
     if(!motion.matches)request=requestAnimationFrame(animate)
   }
   function start(){
     listeners.abort();cancelAnimationFrame(request);
     stopMusic?.();stopMusic=null;
     el.hidden=true;stage.hidden=false;
     // Soltar as superfícies da abertura antes de desenhar a fase.
     island.width=logo.width=1;
     play()
   }
   stage.hidden=true;el.hidden=false;
   button.querySelector('span').textContent=label;
   document.getElementById('coverStatus').textContent=description;
   sound.addEventListener('click',()=>{toggleSound();music()},options);
   button.addEventListener('click',start,options);
   // Enter também funciona após tocar no cenário e perder o foco do botão.
   document.addEventListener('keydown',e=>{
     if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
     if((e.key==='Enter'||e.code==='Space')&&!el.contains(e.target)){e.preventDefault();start()}
   },options);
   window.addEventListener('resize',redraw,options);
   // A faixa de privacidade pode sair da capa sem redimensionar a janela.
   const observer=new ResizeObserver(redraw);
   observer.observe(island);
   listeners.signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
   for(const canvas of [island,logo])canvas.addEventListener('contextrestored',redraw,options);
   motion.addEventListener('change',redraw,options);
   document.addEventListener('visibilitychange',()=>{redraw();music()},options);
   redraw();music()
 }
 window.NoronhaCover={open}
})();
