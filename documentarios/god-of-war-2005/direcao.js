(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
root.classList.remove('no-js');
const sections=$$('main section'), jumps=$$('.rail a,.contents a'), reduce=$('#reduced'),
    motion=matchMedia('(prefers-reduced-motion: reduce)'), previous=$('#previous'),
    audioButton=$('#sound'), theme=$('#bed'), drums=$('#drums'), surf=$('#surf'),
    paint=$('#sparks'), ctx=paint.getContext('2d'), full=$('#full');
const clamp=n=>Math.max(0,Math.min(1,n));
function ease(n){const v=clamp(n);return v*v*(3-2*v)}
const prop=(key,value)=>root.style.setProperty('--'+key,value.toFixed(5));
let points=[],end=0,vh=innerHeight,which=-1,raf=0,previousY=null,skipping=false,jumpTimer=0,
    readPos=0,lastScroll=-20000,lastScene=0,openedBy=null,toastTimer,fxPlayed=false,
    sound=false,ac,gains,choice=0,sourceNodes=[],activeFade=0;
const reduced=()=>reduce.checked;
function notice(msg){
  $('.toast').textContent=msg;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('.toast').textContent='',3600);
}
// All three local tracks share a clock. No Web Audio nodes exist until the first click.
function initMixer(){
  if(ac)return;
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine)return;
  ac=new AudioEngine();
  gains=[theme,drums,surf].map((audio,i)=>{
    const gain=ac.createGain();gain.gain.value=i===2?.47:0;
    const node=ac.createMediaElementSource(audio);
    node.connect(gain);gain.connect(ac.destination);sourceNodes.push(node);return gain;
  });
}
function setLevel(i,value,time){
  if(!gains){[theme,drums,surf][i].volume=value;return}
  const g=gains[i].gain;
  g.cancelScheduledValues(ac.currentTime);
  g.setTargetAtTime(value,ac.currentTime,time);
}
let mixMode='auto';
function reflectMix(){
  const active=!sound?'stop':mixMode;
  $$('[data-mix]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mix===active)));
  $('#mixState').textContent=({thin:'Cordas e harpa em primeiro plano.',full:'O mesmo trecho com percussão e metais.',stop:'Som desligado.',auto:'A música acompanha a leitura.'})[active]+' Composição do Studio Lobo Branco.';
}
function mix(){
  if(!sound||document.hidden)return;
  const amount=performance.now()-lastScroll>5300&&mixMode==='auto'?.56:1;
  const levels={abertura:.39,origem:.18,porta:.12,papel:.018,marca:.04,penhasco:.19,escala:.33,conves:.68,som:.25,teste:.21,hades:.5,estreia:.58,fim:.12};
  const intensity=levels[sections[which]?.id]??.15;
  setLevel(0,(mixMode==='thin'?.82:.62)*amount,.28);
  setLevel(1,(mixMode==='thin'?0:mixMode==='full'?.77:intensity)*amount,.32);
  setLevel(2,.41,.08);
}
function state(on){
  sound=on;reflectMix();
  audioButton.setAttribute('aria-pressed',String(on));
  audioButton.title=$('#soundName').textContent=on?'Silenciar':'Ativar som';
}
function silence(){
  choice++;state(false);audioButton.disabled=false;
  [theme,drums,surf].forEach(audio=>audio.pause());
  if(gains) gains.forEach(g=>{g.gain.cancelScheduledValues(ac.currentTime);g.gain.value=0});
}
async function play(){
  const token=++choice;
  try{
    audioButton.disabled=true;
    initMixer();
    if(ac) void ac.resume().catch(()=>{});
    if(!gains) theme.volume=drums.volume=0;
    if(Math.abs(theme.currentTime-drums.currentTime)>.09)drums.currentTime=theme.currentTime;
    await Promise.all([theme.play(),drums.play()]);
    if(choice!==token||document.hidden){if(!sound){theme.pause();drums.pause()}return}
    state(true);lastScroll=performance.now();mix();
  }catch(e){
    if(choice===token){silence();notice('O som não iniciou. Toque em Ativar som para tentar de novo.')}
  }finally{if(choice===token)audioButton.disabled=false}
}
audioButton.addEventListener('click',()=>sound?silence():play());
setInterval(()=>{
  if(!sound||document.hidden)return;
  if(Math.abs(theme.currentTime-drums.currentTime)>.125 && !theme.seeking && !drums.seeking)drums.currentTime=theme.currentTime;
  mix();
},900);
addEventListener('pagehide',silence);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(sound||audioButton.disabled)silence()}
});
function passageFX(value){
  if(value>.41&&lastScene<=.41&&!fxPlayed){
    if(sound&&!skipping&&!document.hidden&&!$('dialog[open]')){
      fxPlayed=true;
      surf.currentTime=0;void surf.play().catch(()=>{});
    }
  }
  lastScene=value;
}
// The ember draft settles in the opening. The reader alone advances the narrative.
let seed=50871;
const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const dust=Array.from({length:115},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);
const ignition=performance.now();
let flame=0;
function settle(now){
  if(document.hidden||reduced()||scrollY>points[1])return;
  const t=clamp((now-ignition)/4700);
  flame=1-(1-t)**2;
  sparks(scrollY,innerWidth,innerHeight);
  if(t<1)requestAnimationFrame(settle);
}
function sparks(y,w,h){
  ctx.clearRect(0,0,w,h);
  if(reduced()||y>points[1])return;
  const fade=1-ease(y/points[1]);
  for(const [x0,y0,z,b,f] of dust){
    let x=(x0*.89+.08)*w+Math.sin(f*7+y*.003+flame*3.7)*22*z+flame*z*47;
    const yy=(y0*1.45-.1)*h-y*(.1+.59*z)-flame*(z*118+30);
    if(yy<0||yy>h||(yy<h*.65&&x<w*.44))continue;
    const r=.45+1.6*z*z;
    ctx.globalAlpha=(.1+.68*b)*fade*(.8+.2*Math.cos(flame*14+z*12));
    ctx.fillStyle=b>.53?'#ff9e4f':'#ec5624';
    ctx.beginPath();ctx.ellipse(x,yy,r*.56,r*(1.1+f),.32+f*.8,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
}
function resize(){
  const ratio=Math.min(1.75,devicePixelRatio||1);
  vh=innerHeight;
  paint.width=Math.round(innerWidth*ratio);paint.height=Math.round(vh*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  end=Math.max(1,document.documentElement.scrollHeight-vh);
  points=sections.map((s,i)=>Math.min(s.offsetTop,end));
  render();
}
const peak=sections.findIndex(s=>s.id==='conves');
function render(){
  raf=0;
  const y=Math.max(0,scrollY),eye=y+.42*vh;
  readPos=clamp(y/end);
  let page=0;
  points.forEach((p,i)=>{if(eye>=p)page=i});
  if(y>=end-3)page=sections.length-1;
  if(page!==which){
    which=page;
    const s=sections[page],chapter=Number(s.dataset.chap);
    root.dataset.part=String(chapter);
    root.dataset.scene=s.id;
    if(mixMode!=='auto'&&s.id!=='som'){mixMode='auto';reflectMix()}
    jumps.forEach(a=>{
      if(a.hash==='#'+sections.find(el=>Number(el.dataset.chap)===chapter).id)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    mix();
  }
  prop('progress',readPos);prop('bar',ease(y/(vh*.62))*.96);
  const visible=sections[page];
  visible.style.setProperty('--enter',reduced()?'1':ease((y-points[page]+vh*.61)/(vh*.49)).toFixed(4));
  if(peak>0)passageFX(ease((y-points[peak]+.64*vh)/(.55*vh)));
  sparks(y,innerWidth,vh);
}
function request(){if(!raf)raf=requestAnimationFrame(render)}
function endJump(){skipping=false;clearTimeout(jumpTimer);render();mix()}
function moved(){
  lastScroll=performance.now();
  if(skipping){clearTimeout(jumpTimer);jumpTimer=setTimeout(endJump,160)}
  clearTimeout(activeFade);activeFade=setTimeout(mix,5400);
  request();
}
addEventListener('scroll',moved,{passive:true});
addEventListener('resize',resize,{passive:true});
addEventListener('pageshow',resize);
function applyMotion(){
  root.classList.toggle('reduced',reduced());render();
}
reduce.checked=motion.matches;
reduce.addEventListener('change',applyMotion);
motion.addEventListener('change',()=>{reduce.checked=motion.matches;applyMotion()});
function closeSheet(refocus=true){
  const sheet=$('dialog[open]');
  if(sheet)sheet.close();
  if(refocus&&openedBy)openedBy.focus({preventScroll:true});
}
function showSheet(btn){
  if(btn.dataset.open==='colecao'&&/\/documentarios\/god-of-war-2005\/(index\.html)?$/.test(location.pathname)){
    silence();location.assign('../index.html');return
  }
  const sheet=document.getElementById(btn.dataset.open);
  if($('dialog[open]'))closeSheet(false);else openedBy=btn;
  if(sheet.id==='colecao')silence();
  sheet.showModal();sheet.scrollTop=0;
  if(sheet.id==='acervo') selectPlate(Number(btn.dataset.photo));
}
function jumpTo(i,save){
  const saved=scrollY;
  closeSheet(false);
  resize();
  if(save&&Math.abs(saved-points[i])>10){
    previousY={y:saved,idx:which,relative:(saved-points[which])/vh};
    previous.hidden=false;
  }else if(i===0){previousY=null;previous.hidden=true}
  if(i===0){fxPlayed=false;previous.hidden=true;previousY=null}
  moveTo(points[i],i);
}
function moveTo(y,i){
  skipping=true;
  clearTimeout(jumpTimer);
  jumpTimer=setTimeout(endJump,240);
  sections[i].querySelector('h1,h2').focus({preventScroll:true});
  window.scrollTo({top:y,behavior:reduced()?'instant':'smooth'});
}
previous.addEventListener('click',()=>{
  if(!previousY)return;
  const {idx,relative}=previousY;
  previous.hidden=true;previousY=null;
  moveTo(Math.min(end,Math.max(0,points[idx]+vh*relative)),idx);
});
document.addEventListener('click',e=>{
  const button=e.target.closest('button,a');
  if(!button)return;
  if(button.hasAttribute('data-open')){showSheet(button);return}
  if(button.hasAttribute('data-close')){closeSheet();return}
  if(!button.matches('a[href^="#"]'))return;
  const i=sections.findIndex(el=>'#'+el.id===button.hash);
  if(i===-1)return;
  e.preventDefault();
  const save=!!button.closest('.contents,.rail')&&i>0;
  jumpTo(i,save);
});
$$('dialog').forEach(d=>{
  d.addEventListener('click',event=>{if(event.target===d&&event.clientX<d.getBoundingClientRect().left)closeSheet()});
  d.addEventListener('cancel',event=>{event.preventDefault();closeSheet()});
});
function fullscreenState(){
  const name=document.fullscreenElement?'Sair da tela cheia':'Tela cheia';
  full.setAttribute('aria-label',name);full.title=name;
  full.querySelector('use').setAttribute('href',document.fullscreenElement?'#shrink':'#corner');
}
if(document.fullscreenEnabled&&root.requestFullscreen){
  full.hidden=false;
  full.addEventListener('click',async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}
    catch{notice('Tela cheia indisponível nesta janela.')}
  });
  document.addEventListener('fullscreenchange',fullscreenState);
}

// O leitor pode examinar o arquivo sem interferir na posição do artigo.
const gallery=$('#acervo'), viewport=$('.viewport'), zoom=$('#zoom');
const plates=$$('figure .plate');
let selected=0;
function fitPlate(actual){
  viewport.classList.toggle('actual',actual);
  zoom.setAttribute('aria-pressed',String(actual));
  zoom.textContent=actual?'Ajustar à tela':'Ver em 1:1';
  zoom.title=actual?'Ver imagem inteira':'Tamanho original';
  viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;
  viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2;
}
function selectPlate(i){
  selected=(i+plates.length)%plates.length;
  const plate=plates[selected], next=plate.cloneNode(false);
  next.className='';next.removeAttribute('width');next.removeAttribute('height');next.loading='eager';
  viewport.replaceChildren(next);
  $('#count').textContent='Acervo   '+String(selected+1).padStart(2,'0')+' / '+plates.length;
  $('#photoTitle').textContent=plate.dataset.title;
  $('#photoCredit').textContent=plate.dataset.credit+' ↗';
  $('#photoCredit').href=plate.dataset.source;
  function dimensions(){
    if(viewport.firstChild!==next)return;
    $('#size').textContent=next.naturalWidth+' × '+next.naturalHeight+' px';
    fitPlate(false);
  }
  if(next.complete&&next.naturalWidth)dimensions();else next.onload=dimensions;
}
zoom.addEventListener('click',()=>fitPlate(!viewport.classList.contains('actual')));
$('#prevPlate').addEventListener('click',()=>selectPlate(selected-1));
$('#nextPlate').addEventListener('click',()=>selectPlate(selected+1));
gallery.addEventListener('keydown',e=>{
  if(viewport.classList.contains('actual')&&e.target===viewport)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();selectPlate(selected+(e.key==='ArrowLeft'?-1:1));
  }
});
gallery.addEventListener('close',()=>viewport.replaceChildren());

$$('.board').forEach(panel=>{
  const opts=[...panel.querySelectorAll('[data-select]')];
  opts.forEach((btn,i)=>btn.addEventListener('click',()=>{
    opts.forEach((o,j)=>o.setAttribute('aria-pressed',String(i===j)));
    panel.querySelectorAll('figure').forEach((figure,j)=>figure.hidden=j!==i);
    resize();
  }));
});
$$('[data-mix]').forEach(btn=>btn.addEventListener('click',async()=>{
  if(btn.dataset.mix==='stop'){mixMode='auto';silence();return}
  mixMode=btn.dataset.mix;lastScroll=performance.now();
  if(!sound)await play();
  reflectMix();mix();
}));
const themeChoice=$('#paperTheme');
themeChoice.addEventListener('change',()=>root.classList.toggle('paperTheme',themeChoice.checked));
if(typeof ResizeObserver!=='undefined'){
  const sizes=new ResizeObserver(()=>requestAnimationFrame(resize));
  sections.forEach(s=>sizes.observe(s));
}
$$('details').forEach(el=>el.addEventListener('toggle',resize));
const anchor=sections.find(s=>'#'+s.id===location.hash);
if(anchor)document.fonts.ready.then(()=>{resize();window.scrollTo({top:anchor.offsetTop,behavior:'instant'})});
reflectMix();
resize();applyMotion();document.fonts.ready.then(resize);requestAnimationFrame(settle);
})();

// A página continua legível mesmo que uma das fontes externas saia do ar.
;(() => {
 const viewport=document.querySelector('.viewport')
 const zoom=document.querySelector('#zoom')
 const size=document.querySelector('#size')
 function fallback(img){
    if(!img.matches('img.plate, .viewport img') || img.classList.contains('unavailable-img'))return
    const box=document.createElement('div')
    box.className='unavailable'
    const desc=document.createElement('p')
    desc.textContent=img.alt
    const source=document.createElement('a')
    source.href=img.dataset.source
    source.target='_blank'
    source.rel='noopener noreferrer'
    source.textContent='Consultar na fonte ↗'
    box.append(desc,source)
    img.classList.add('unavailable-img')
    if(viewport.contains(img)){
        viewport.classList.remove('actual')
        size.textContent='Imagem externa indisponível'
        zoom.disabled=true
    }
    img.after(box)
 }
 document.addEventListener('error',e=>{
    if(e.target instanceof HTMLImageElement)fallback(e.target)
 },true)
 new MutationObserver(changes=>{
    for(const change of changes)for(const node of change.addedNodes){
        if(node instanceof HTMLImageElement){
            zoom.disabled=node.classList.contains('unavailable-img')
            if(!node.complete)size.textContent='Carregando imagem…'
            if(node.complete && !node.naturalWidth)fallback(node)
        }
    }
 }).observe(viewport,{childList:true})
 document.querySelectorAll('img.plate').forEach(img=>{
   if(img.complete && !img.naturalWidth)fallback(img)
 })
})()
