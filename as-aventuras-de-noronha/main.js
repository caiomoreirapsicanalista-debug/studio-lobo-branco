(async function(){
 'use strict';
 const $=s=>document.querySelector(s);
 const touchMedia=matchMedia('(any-pointer: coarse)');
 const device=()=>document.body.classList.toggle('touch',touchMedia.matches||navigator.maxTouchPoints>0);
 device();touchMedia.addEventListener('change',device);
 const loading=$('#loading'),panel=$('#overlay'),hint=$('#hint');
 const edition=document.documentElement.dataset.edicao;
 const request=new URLSearchParams(location.search).get('desafio');
 const lab=edition==='aventura'&&/^[123]$/.test(request)?Number(request):0;
 const practice=edition==='sino',trial=edition!=='aventura'||!!lab,finalTest=edition==='salto';
 const stations=[null,{safe:3,tide:2},{safe:3,bell:true},{safe:2,magic:true}];
 const KEY='noronha.'+edition+'.8';
 const gameTitle=$('#coverLogo').getAttribute('aria-label');
 const [seriesName,episodeName]=gameTitle.split(' — ');
 const names=['','Marés encantadas','Por um fio','Salto de fé'];
 const chapters=['','I','II','III'], engines=[null,Crossing,Ventos,Salto];
 const choices=[$('#first'),$('#second'),$('#third')];
 const previewFirst={safe:3,tide:2,fragment:true,done:true};
 const ending=$('#ending'),skip=$('#skip'),replay=$('#replay');
 let cinema=-1,backToMap=false;
 let durable=true;
 function read(key){
   try{const data=JSON.parse(localStorage.getItem(key));return data&&typeof data==='object'?data:null}
   catch(e){if(e.name!=='SyntaxError')durable=false;return null}
 }
 // Abrir a capa não grava. Os registros antigos continuam disponíveis no endereço original.
 const current=practice||lab?null:read(KEY);
 const modern=current||(!practice&&!lab&&(read('noronha.'+edition+'.7')||read('noronha.'+edition+'.6')));
 const previous=modern||(!practice&&!lab&&read('noronha.'+edition+'.5'))||(!trial&&read('noronha.aventura.4'));
 const legacy=trial?previewFirst:!previous&&read('noronha.mares.3');
 const first=previous?.stages?.[1]||legacy||{};
 const second=practice?{safe:2}:first.fragment===true?previous?.stages?.[2]||
    (finalTest?{safe:3,bell:true,fragment:true,done:true}:{}):{};
 const stages={1:first,2:second,3:second.fragment===true?previous?.stages?.[3]||{}:{}};
 if(lab){
   for(let i=1;i<=3;i++)stages[i]=i<lab?{...stations[i],done:true,fragment:true}:i===lab?{...stations[i]}:{}
 }
 // A antiga travessia completa já passou pelo ponto da nova máquina.
 if(!modern){
   for(const [i,data] of Object.entries(stages)){
     if(data.done===true&&data.fragment===true){
       data.skill=data.solved=true;
       if(i==='1')data.aligned=true;
     }
   }
 }
 const unlocked=i=>i===1||stages[1].fragment===true&&(i===2||i===3&&stages[2].fragment===true);
 const start=lab||previous?.active||(finalTest?3:trial?2:1);
 let stage=unlocked(start)?start:1;
 const count=()=>Object.values(stages).filter(s=>s.fragment===true).length;
 function save(state){
   const retained=stages[stage].fragment===true;
   stages[stage]={...state,fragment:retained||state.fragment===true};
   if(practice||lab)return; // Treino isolado, sem ler nem gravar partidas.
   try{
     localStorage.setItem(KEY,JSON.stringify({version:8,active:stage,stages}))
   }catch{
     if(durable)message('O progresso só dura enquanto a aba estiver aberta.',4500);
     durable=false
   }
 }
 const img=url=>new Promise((resolve,reject)=>{
   const item=new Image();item.onload=()=>resolve(item);item.onerror=reject;item.src=url;
 });
 let view,world,muted=true,ctx;
 const tones={click:[186,72,.062],scrape:[94,58,.12],knot:[342,177,.15],hook:[815,483,.17],haul:[240,730,.42],edge:[371,506,.085],jump:[250,475,.11],land:[154,76,.095],grip:[322,203,.066],drop:[222,158,.07],
 swing:[460,780,.16],splash:[201,44,.31],letgo:[650,427,.09],safe:[494,660,.18],return:[285,386,.1]};
 function tone(f,end,len,delay=0){
   if(muted||!ctx)return;
   const start=ctx.currentTime+delay,o=ctx.createOscillator(),v=ctx.createGain();
   o.type='sine';o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(end,start+len);
   v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(.082,start+.012);
   v.gain.exponentialRampToValueAtTime(.0001,start+len);
   o.connect(v).connect(ctx.destination);o.start(start);o.stop(start+len+.02)
 }
 function breeze(){
   if(muted||!ctx)return;
   const len=.78, n=Math.round(ctx.sampleRate*len),buf=ctx.createBuffer(1,n,ctx.sampleRate);
   const data=buf.getChannelData(0);
   for(let i=0;i<n;i++)data[i]=Math.random()*2-1;
   const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), v=ctx.createGain(), t=ctx.currentTime;
   src.buffer=buf;filter.type='bandpass';filter.Q.value=1.35;
   filter.frequency.setValueAtTime(390,t);filter.frequency.exponentialRampToValueAtTime(1150,t+.21);
   filter.frequency.exponentialRampToValueAtTime(330,t+len);
   v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.14,t+.18);v.gain.linearRampToValueAtTime(0,t+len);
   src.connect(filter).connect(v).connect(ctx.destination);src.start(t)
 }
 function sound(){
   if(muted){
     try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch{return}
   }
   muted=!muted;
   if(muted)ctx?.suspend();
   const s=muted?'Ativar som':'Silenciar';
   for(const el of [$('#sound'),$('#coverSound')]){
     el.setAttribute('aria-label',s);el.setAttribute('aria-pressed',String(!muted));
     el.title=s;el.querySelector('use').setAttribute('href',muted?'#ico-mute':'#ico-sound')
   }
   if(screen!=='cover')tone(460,615,.14)
 }
 const pointers=new Map(),pressed=new Set();
 const bindings={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',ArrowDown:'drop'};
 const pad=[...document.querySelectorAll('[data-action]')],caps=[...document.querySelectorAll('kbd')];
 const control=a=>pad.find(e=>e.dataset.action===a);
 const isDown=act=>[...pointers.values()].includes(act)||[...pressed].some(k=>bindings[k]===act);
 const labels=document.querySelectorAll('.actionLabel');
 function highlight(){
   for(const [i,k] of ['left','right','jump','drop'].entries()){
     const down=isDown(k);control(k).classList.toggle('down',down);caps[i].classList.toggle('on',down)
   }
 }
 function clear(){pointers.clear();pressed.clear();highlight()}
 function act(name){
   if(world.mode!=='playing')return;
   if(name==='drop')world.drop();
   if(name==='jump')world.jump()
 }
 let began=false,auxUntil=0,aux='',wonTime=0;
 function message(text,ms=1350){aux=text;auxUntil=performance.now()+ms}
 function onEvent(type){
   view.effects(type,world);
   if(['grip','swing','jump','letgo','splash','edge','drop'].includes(type))auxUntil=0;
   if(tones[type])tone(...tones[type]);
   if(type==='skill'){
     message(world.plan.name+'!',760);
     [392,523,659,784].forEach((n,i)=>tone(n,n*1.05,.32,i*.083))
   }
   if(type==='aligned'){message('Lastro encaixado!',600);tone(175,80,.13);tone(640,670,.25,.06)}
   if(type==='locked'||type==='stuck'){
     const fail=type==='stuck';
     message(fail?'A jangada bateu na rocha!':['','Comporta aberta!','Corda alinhada!','Ponte erguida!'][stage],810);
     for(let i=0;i<7;i++)tone(186-i*7,60,.08,i*.068);
     tone(93,42,.4,.47);tone(fail?172:740,fail?66:883,.43,.54);
   }
   if(type==='ebb'||type==='flood'){
     const up=type==='flood';
     message(up?'Maré alta! Procure a luva.':'Maré baixando! Veja as rochas.',1300);
     const notes=up?[330,415,494,659]:[784,659,523,392];
     notes.forEach((hz,i)=>tone(hz,hz*.994,.52,i*.14))
   }
   if(type==='magic'){
     message('A marca acendeu! A pedra está subindo.',1000);
     [294,440,587,880].forEach((n,i)=>tone(n,n*1.02,.55,i*.12))
   }
   if(type==='gust')breeze();
   if(type==='bell'){
     [523.25,1047,1564,2098].forEach((n,i)=>tone(n,n*.997,1.85-i*.38,i*.006));
   }
   if(type==='win'){
     [392,493.88,587,784].forEach((a,i)=>tone(a,a,.36,i*.095));
     wonTime=0;clear();$('#loot span').textContent=count()+' / 3'
   }
   if(type==='return'){clear();message('Tente outra vez!',620)}
   if(type==='safe')message('Ponto seguro!',900)
 }
 let screen='',mapFromCover=false;
 const resume=$('#resume'),again=$('#again'),mapButton=$('#mapButton');
 function chart(){
   const n=count();
   TreasureMap.draw($('#chart'),screen==='won'?wonTime:5,n,stage);
 }
 function overlay(next){
   clear();screen=next;panel.hidden=false;
   const won=next==='won',map=next==='map',n=count();
   $('#chapter').classList.remove('arrive');
   panel.classList.toggle('victory',won||map);
   panel.classList.toggle('selecting',map);
   const lastWin=won&&stage===3;
   panel.classList.toggle('complete',lastWin);
   const byline=$('#edition');
   if(map){
     const dash=document.createElement('span'),episode=document.createElement('span');
     dash.className='separator';dash.textContent=' — ';
     episode.className='episode';episode.textContent=episodeName;
     byline.replaceChildren(seriesName,dash,episode);
   }else byline.textContent=chapters[stage]+' · '+names[stage];
   $('#dialogTitle').textContent=map?'Mapa da aventura':won?['','O primeiro fragmento','O segundo fragmento',wonTime<4?'O último fragmento':'Tesouro encontrado!'][stage]:'Jogo pausado';
   const score=n+' de 3 fragmentos do mapa';
   $('#description').textContent=map?(n?score:'Conquiste a primeira peça para liberar Por um fio.'):won?score:stage===1?
     'Ative as duas marcas. Abra a caixa verde, empurre o lastro e puxe a alavanca no sentido contrário. ↓ solta.':stage===2?
     'Chute o sino e solte na seta dourada. Abra a caixa vermelha, suba pelo nó e puxe a alavanca. Troque de corda na ida.':
     'Erga a pedra. Abra a caixa azul, salte para a argola e segure ↑. Puxe a alavanca para erguer a ponte. Solte a corda na seta dourada.';
   $('#chart').setAttribute('aria-label',score);
   $('#choices').hidden=!map;
   choices.forEach((button,i)=>{
     button.setAttribute('aria-current',String(stage===i+1));
     button.disabled=!unlocked(i+1)
   });
   $('#resume span').textContent=map?(world.mode==='won'?'Voltar':'Voltar à pausa'):won?(lastWin?'Rever final':names[stage+1]):'Continuar';
   again.textContent=won?'Jogar de novo':'Recomeçar';
   mapButton.hidden=(won&&!lastWin)||map;again.hidden=map;
   replay.hidden=!map||n!==3;
   for(const el of [$('nav'),$('#touch')])el.inert=true;
   resume.disabled=won&&wonTime<(lastWin?4:2.35);again.disabled=mapButton.disabled=resume.disabled;
   if(won||map)chart();
   if(!resume.disabled)(map?choices[stage-1]:resume).focus({preventScroll:true})
 }
 function hide(){
   screen='';panel.hidden=true;panel.classList.remove('victory','selecting');resume.disabled=again.disabled=false;
   for(const el of [$('nav'),$('#touch')])el.inert=false;
   document.activeElement?.blur();
   clear();last=performance.now();carry=0;
 }
 function pause(){
   if(!ending.hidden)return endScene();
   if(screen==='map'&&mapFromCover)return openCover();
   if(screen==='map'&&world.mode==='won')return overlay('won');
   if(world.mode==='playing'){world.mode='paused';overlay('pause')}
   else if(world.mode==='paused'){
     if(screen==='map'){overlay('pause');return}
     world.mode='playing';hide()
   }
 }
 function enter(index,{reset=false,boot=false}={}){
   if(!unlocked(index))return;
   hide();stage=index;mapFromCover=false;
   const data=stages[stage];
   const restore=reset||(!boot&&data.done)?{fragment:data.fragment}:data;
   if(lab===index&&(reset||data.done))Object.assign(restore,stations[lab]);
   if(practice&&index===2&&(reset||data.done))restore.safe=2;
   world=new engines[stage](onEvent,save,restore);
   world.record();
   began=false;auxUntil=0;wonTime=0;
   view.particles.length=0;view.cam=NaN;view.rise=0;
   $('#game').setAttribute('aria-label',stage===1?'Use as marés para encontrar o fragmento preso ao mastro.':stage===3?'Erga a pedra, balance na corda e pouse na ilha para completar o mapa.':'Siga a bandeirola, chute o sino e alcance o pergaminho nas cordas.');
   view.frame(world,0,true);sync();
   const chapter=$('#chapter');chapter.classList.remove('arrive');
   chapter.textContent=chapters[stage]+' · '+names[stage];
   if(world.mode==='won'){wonTime=5;overlay('won')}
   else if((stage===2&&world.safe===1)||(stage===3&&world.safe===0)){
     void chapter.offsetWidth;chapter.classList.add('arrive')
   }
 }
 function restart(){enter(stage,{reset:true})}
 function selectPhase(index){
   if(index===stage&&world.mode==='paused'){world.mode='playing';hide()}
   else enter(index)
 }
 function sync(){
   $('#loot').hidden=world.hold==='rope';
   const score=count()+' / 3';
   if($('#loot span').textContent!==score)$('#loot span').textContent=score;
   const verb=world.interaction==='lever'?'Puxar':world.interaction==='open'?'Abrir':world.hold==='rope'?'Balançar':'Andar';
   if($('#movement').textContent!==verb)$('#movement').textContent=verb;
   const action=world.grasp||world.hold==='edge'||world.hold==='rope'?'Subir':'Pular';
   labels.forEach(e=>{if(e.textContent!==action)e.textContent=action});
   const b=control('jump');
   if(b.getAttribute('aria-label')!==action)b.setAttribute('aria-label',action);
   const signal=stage===2?sinalSino(world):stage===3?world.cue:'';
   const stageEl=$('#stage');
   if(stageEl.dataset.sinal!==signal)stageEl.dataset.sinal=signal;
   control('drop').classList.toggle('near',!!(world.hold||world.interaction||world.grasp)&&!signal);
   const textoTemporario=performance.now()<auxUntil&&(!world.grounded||world.surface!=='box'||world.level>0&&world.level<1);
   let text;
   if(world.mode==='won')text='';
   else if(signal)text=instrucoes[signal];
   else if(world.interaction||world.grasp)text=world.advice();
   else if(textoTemporario)text=aux;
   else if(stage===2&&world.grounded&&world.surface==='ledge'&&world.x>=world.islands[1].r-80)
      text='Segure → e dê um toque em ↑';
   else text=world.advice();
   if(hint.textContent!==text)hint.textContent=text
 }
 const instrucoes={
   direita:'Mantenha → pressionada',
   esperar:'Segure → e espere a seta dourada',
   preparar:'Segure → e espere a seta dourada',
   soltar:'↓ Solte agora! Mantenha →'
 };
 function showScene(fromMap=false){
   if(count()!==3)return;
   backToMap=fromMap;
   clear();panel.hidden=true;ending.hidden=false;
   screen='ending';cinema=0;skip.focus({preventScroll:true});
   view.finale($('#scene'),cinema)
 }
 function endScene(){
   cinema=-1;ending.hidden=true;wonTime=5;
   overlay(backToMap?'map':'won')
 }
 function updateScene(dt){
   const before=cinema;cinema+=dt;
   if(before<1.97&&cinema>=1.97){tone(144,53,.27);tone(228,755,.47,.03)}
   if(before<3.35&&cinema>=3.35){
     for(let i=0;i<11;i++)tone(780+i*71,870+i*74,.24,i*.065)
   }
   if(before<5.12&&cinema>=5.12)[392,587,784,988].forEach((n,i)=>tone(n,n,.95,i*.17));
   if(cinema>=8.25)return endScene();
   view.finale($('#scene'),cinema)
 }
 let last=0,carry=0;
 function frame(now){
   const dt=Math.min(.08,Math.max(0,(now-last)/1000));last=now;
   if(cinema>=0)updateScene(dt);
   else if(world.mode==='playing'){
     carry+=dt;
     const a=Number(isDown('right'))-Number(isDown('left'));
     let snap=false;
     while(carry>=1/60&&world.mode==='playing'){if(world.wait===1)snap=true;world.step(a,isDown('jump'));carry-=1/60}
     view.frame(world,dt,snap);sync()
   }else if(world.mode==='won'&&wonTime<4.5){
     wonTime+=dt;
     if(panel.hidden){
       view.frame(world,dt);
       if(wonTime>.42){
         if(matchMedia('(prefers-reduced-motion: reduce)').matches)wonTime=5;
         overlay("won")
       }
     }else{
       chart();
       if(stage===3&&wonTime>=3.75)showScene();
       else if(stage!==3&&wonTime>=2.35&&resume.disabled){
         resume.disabled=again.disabled=mapButton.disabled=false;resume.focus({preventScroll:true})
       }
     }
   }
   animation=requestAnimationFrame(frame)
 }
 let sky,coast,animation;
 function openCover(){
   cancelAnimationFrame(animation);hide();screen='cover';mapFromCover=false;
   const record=stages[stage],done=record.fragment===true&&record.done===true;
   const saved=Number.isInteger(record.safe)||record.fragment===true||stage>1;
   const label=done?'Ver mapa':saved?'Continuar':'Jogar';
   const progress=count()+' de 3 fragmentos';
   const description=done?(count()===3?'Mapa completo':progress):saved?names[stage]+'  ·  '+progress:'Studio Lobo Branco';
   NoronhaCover.open({sky,label,description,play:begin,toggleSound:sound,audio:()=>muted?null:ctx})
 }
 function begin(){
   if(!view)view=new NoronhaView($('#game'),sky,coast);
   else view.resize();
   enter(stage,{boot:true});
   if(!trial&&world.mode==='playing')document.dispatchEvent(new Event('slb:partida'));
   if(!trial&&world.mode==='won'){
     mapFromCover=true;overlay('map')
   }
   if(lab)message('Treino · '+names[lab],1400);
   else if(!durable)message('O progresso só dura enquanto esta aba estiver aberta.',4200);
   else if((previous||legacy)&&world.mode==='playing'&&world.safe>1)message('De volta ao ponto seguro!',1400);
   last=performance.now();animation=requestAnimationFrame(frame)
 }
 try{
   [sky,coast]=await Promise.all([img('assets/noronha.png'),img('assets/costa.png'),document.fonts.load('400 42px Lilita'),document.fonts.load('800 16px Nunito')]);
   if(trial)begin();else openCover()
 }catch(e){loading.textContent='Não foi possível abrir o cenário. Recarregue o jogo.';throw e}
 function redraw(){
   if(screen==='cover')return;
   view.resize();view.frame(world,0,true);
   if(cinema>=0)view.finale($('#scene'),cinema);
   if(screen==='map'||screen==='won')chart()
 }
 window.addEventListener('resize',redraw);
 // Recriar a paisagem também se o navegador perder os recursos gráficos em pausa.
 $('#game').addEventListener('contextrestored',redraw);
 $('#chart').addEventListener('contextrestored',()=>{if(screen==='won'||screen==='map')chart()});
 $('#scene').addEventListener('contextrestored',()=>{if(cinema>=0)view.finale($('#scene'),cinema)});
 document.addEventListener('keydown',e=>{
   if(screen==='cover')return;
   if(e.ctrlKey||e.altKey||e.metaKey)return;
   const k=e.code,action=bindings[k];
   if(cinema>=0&&k==='Tab'){e.preventDefault();skip.focus();return}
   if(!panel.hidden&&k==='Tab'){
     const opts=[...panel.querySelectorAll('button:not(:disabled),a[href]')].filter(b=>b.offsetWidth>0);
     if(opts.length){
       const i=opts.indexOf(document.activeElement);
       opts[(i+(e.shiftKey?-1:1)+opts.length)%opts.length].focus()
     }
     e.preventDefault();return;
   }
   if((k==='Space'||k==='Enter')&&e.target.matches('button:focus-visible'))return;
   if(action||k==='Escape')e.preventDefault();else return;
   if(e.repeat||pressed.has(k))return;
   if(k==='Escape')return pause();
   if(world.mode!=='playing')return;
   began=true;pressed.add(k);highlight();act(action)
 });
 document.addEventListener('keyup',e=>{pressed.delete(e.code);highlight()});
 for(const b of pad){
   b.addEventListener('pointerdown',e=>{
     e.preventDefault();if(world.mode!=='playing'||pointers.has(e.pointerId))return;
     began=true;b.setPointerCapture(e.pointerId);
     const name=b.dataset.action;
     const held=isDown(name);pointers.set(e.pointerId,name);highlight();if(!held)act(name)
   });
   for(const type of ['pointerup','pointercancel','lostpointercapture']){
     b.addEventListener(type,e=>{pointers.delete(e.pointerId);highlight()})
   }
   b.addEventListener('click',e=>{if(e.detail===0)act(b.dataset.action)})
 }
 $('#stage').addEventListener('contextmenu',e=>e.preventDefault());
 $('#sound').onclick=e=>{sound();e.currentTarget.blur()};
 $('#pause').onclick=pause;$('#restart').onclick=restart;
 mapButton.onclick=()=>overlay('map');
 choices.forEach((button,i)=>button.onclick=()=>selectPhase(i+1));
 again.onclick=restart;
 resume.onclick=()=>screen==='won'?(stage===3?showScene():enter(stage+1)):pause();
 replay.onclick=()=>showScene(true);
 skip.onclick=endScene;
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{
   clear();if(screen!=='cover'&&document.hidden&&began&&world.mode==='playing')pause()
 });
 if(new URLSearchParams(location.search).has('qa'))window.readCrossing=()=>screen==='cover'?{mode:'cover',screen,stage,count:count(),frame:0}:({
   stage,screen,cinema,skill:world.skill,solved:world.solved,aligned:world.aligned,interaction:world.interaction,grasp:world.grasp,raised:world.raised,jammed:world.jammed,weight:world.weight,magic:world.magic,lift:world.lift,cue:world.cue,bell:world.bell,wind:world.wind,windReady:world.windReady,windCycle:world.windCycle,gust:world.gust,gustReady:world.gustReady,kick:world.kick,ropeIndex:world.ropeIndex,count:count(),
   x:world.x,y:world.y,bx:world.bx,hold:world.hold,tide:world.tide,sea:world.sea,fragment:world.fragment,grounded:world.grounded,safe:world.safe,surface:world.surface,
   fall:world.fall,angle:world.angle,mode:world.mode,frame:world.f,dir:world.dir,target:world.target,
   climbing:world.climbing,ropeLength:world.ropeLength,minRope:engines[stage].constants.minRope,omega:world.omega,
   edge:world.edge?.surface||'',vx:world.p.velocity.x,vy:world.p.velocity.y,wait:world.wait
 });
 loading.hidden=true;
})();
