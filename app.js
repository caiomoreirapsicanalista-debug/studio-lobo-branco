const $=s=>document.querySelector(s), main=$('#conteudo'), topbar=$('#top'), popup=$('#dialog')
const glyphs={
 gamepad:'<path d="M8 5h8c2.5 0 3.8 1.7 4.4 4.4l1.5 7.2c.6 3-2.4 4.2-4.2 2.1L15.3 16H8.7l-2.4 2.7c-1.8 2.1-4.8.9-4.2-2.1l1.5-7.2C4.2 6.7 5.5 5 8 5Z"/><path d="M6.2 10.5h4m-2-2v4m6.1-1.1h.1m2.6-2h.1"/>',
 search:'<circle cx="10.8" cy="10.8" r="7.5"/><path d="m16.5 16.5 5 5"/>',
 mark:'<path d="M6.8 3h10.4a1.8 1.8 0 0 1 1.8 1.8V22l-7-4.8L5 22V4.8A1.8 1.8 0 0 1 6.8 3Z"/>',
 pen:'<path d="M13 4H4v16h16v-9M9 15l1-4L19 2l3 3-9 9z"/>',
 down:'<path d="m6 9 6 6 6-6"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',play:'<path fill="currentColor" stroke-width="1.2" d="m6.8 4 13 8-13 8z"/>',
 gallery:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="M21 15l-5.5-5.5L4 20"/>',
 book:'<path d="M12 6C9 4 5 4 2 4.5V19c3-.7 7-.5 10 1.3 3-1.8 7-2 10-1.3V4.5C19 4 15 4 12 6Zm0 0v14"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 news:'<path d="M7 5H2v14a2 2 0 0 0 2 2h15a3 3 0 0 0 3-3V3H7v15a3 3 0 0 1-3 3M11 8h7M11 12h7M11 16h4"/>',
 check:'<path d="m4 12 5 5L20 6"/>',grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
 link:'<path d="M10 6H4v14h14v-6M13 3h8v8M21 3 10 14"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
 moon:'<path d="M21 14A9.2 9.2 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"/>',
 share:'<path d="M8 9H6a2 2 0 0 0-2 2v9h16v-9a2 2 0 0 0-2-2h-2M12 14V2m-4 4 4-4 4 4"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 exit:'<path d="M9 4H4v16h5m7-14 6 6-6 6m-7-6h12"/>'
}
function ico(name,size=20){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[name]+'</svg>'}
function esc(t){return String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function txt(s){return (s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
function dt(a){return new Date(a.date+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'}).replace(' de ',' ').replace(' de ',' ').replace('.','')}
const exterior=' target="_blank" rel="noopener noreferrer"'
const portalName='Studio Lobo Branco'
const coral={url:'cobrinha-coral/',title:'Cobrinha Coral',category:'Jogo do Studio',platforms:'PC celular',tag:'jogar cobra snake leão Recife',description:'Uma homenagem aos jogos de celular dos anos 2000. Escolha entre campo aberto e labirinto.'}

const coverMark='marcas/intervalo/simbolo-escuro.svg'
function signatureLogo(onLight=false){
 const src='marcas/intervalo/assinatura-'+(onLight?'claro':'escuro')+'.svg'
 return '<a class="logo signature-mark intervalo" href="#inicio" aria-label="'+portalName+', página inicial"><img src="'+src+'" alt="" fetchpriority="high"></a>'
}

const docIssue={"url": "documentarios/god-of-war-2005/index.html", "title": "God of War (2005) · Os bastidores de uma lenda", "category": "Documentário interativo", "description": "Do esboço de Kratos em um guardanapo ao duelo com a Hidra, acompanhe a criação do primeiro God of War para PlayStation 2.", "tag": "documentários god of war 2005 gow kratos ps2 playstation 2 santa monica charlie wen"}
const docShelf=document.documentElement.hasAttribute('data-documentarios')?main.innerHTML:''
const docHome="<section class=\"wrap doc-home\" aria-label=\"Documentários\"><article class=\"doc-card doc-mini\">\n<img src=\"https://staticg.sportskeeda.com/editor/2025/03/2eb86-17426659719672-1920.jpg\" width=\"1920\" height=\"1080\" alt=\"\" loading=\"lazy\">\n<div class=\"doc-info\"><a class=\"doc-label\" href=\"documentarios/index.html\">Documentários <span aria-hidden=\"true\">→</span></a>\n<h2><a href=\"documentarios/god-of-war-2005/index.html\" aria-label=\"God of War (2005) · Os bastidores de uma lenda\" aria-describedby=\"doc-format\">God of War (2005)<span class=\"doc-divider\"> · </span><span class=\"doc-subtitle\">Os bastidores de uma lenda</span></a></h2>\n<small id=\"doc-format\">Documentário interativo</small></div>\n<span class=\"doc-cta\" aria-hidden=\"true\">Ler agora <span>→</span></span></article></section>"
function docNav(mobile=false){
 const state=docShelf?' aria-current="page"':''
 const style=mobile?'doc-link':'navitem doc-link'+(docShelf?' active':'')
 return '<a class="'+style+'"'+state+' href="documentarios/index.html">Documentários</a>'
}
const data=JSON.parse(document.getElementById('edicao').textContent)
const approved=data.articles
const poeCover='media/path-of-exile-2.jpg'
let headline, expiryTimer, filter='Tudo', toastTimer, menuOpen='', currentCover=0
function credits(){
 showModal('Créditos','<div class="help"><p>Studio Lobo Branco · Jornal de games. Edição de Caio Câmara Moreira.</p>'+
 '<p>Path of Exile 2 · Arte de Return of the Ancients, do <a href="https://web.poecdn.com/public/news/PressKit.zip"'+exterior+'>kit de imprensa da Grinding Gear Games (ZIP, 548 MB)</a>.</p>'+
 '<p>The Simpsons: Hit &amp; Run · Imagens de divulgação nos canais da <a href="https://blog.activision.com/hitandrunthegame/2026/12/simpsons-hit-and-run-is-coming-back"'+exterior+'>Activision</a>, da <a href="https://store.steampowered.com/app/4231510/The_Simpsons_Hit_Run/"'+exterior+'>Steam</a> e do <a href="https://news.xbox.com/pt-br/2026/12/11/the-simpsons-hit-run-esta-de-volta-na-metade-de-2027/"'+exterior+'>Xbox Wire</a>.</p>'+
 '<p>As imagens dos destaques externos são exibidas a partir dos canais indicados em cada link.</p>'+
 data.radar.map(r=>'<p><a href="'+esc(r.url)+'"'+exterior+'>'+esc(r.title)+'</a> · '+esc(r.source)+'</p>').join('')+
 '<p>Tipografia · Inter, Barlow Semi Condensed e Archivo Black. Marca · Manrope e Archivo.</p>'+
 '<p>Suas preferências de tema e leitura ficam neste navegador. O portal carrega algumas imagens diretamente dos sites de origem.</p></div>')
}
function closeBox(){popup.close();return true}
const direct=()=>approved.find(a=>location.pathname.endsWith('/'+a.page))
const route=()=>docShelf?'documentarios':(astroHash()?'materia':location.hash.slice(1).split('/')[0])||(direct()?'materia':'inicio')
function arg(){
 if(astroHash())return direct().id;
 try{return location.hash?decodeURIComponent(location.hash.split('/')[1]||''):(direct()?.id||'')}
 catch{return ''}
}
// Este módulo é montado junto ao leitor, que também troca de matéria sem recarregar a janela.
function montarTouchdown(root, item) {
  if (item?.page !== 'halo-campaign-evolved-firefight-atualizacao.html') return;
  const story = root.querySelector('article.story');
  const header = story?.querySelector(':scope > header');
  const title = header?.querySelector('h1');
  const kicker = header?.querySelector('.eyebrow');
  const prose = story?.querySelector('.prose');
  const crumb = story?.querySelector('.crumb');
  const figure = story?.querySelector('figure.story-image');
  const credit = figure?.nextElementSibling;
  const trailer = prose?.querySelector('.trailer');
  if (!title || !kicker || !prose || !crumb) return;

  const sticky = document.createElement('div');
  sticky.className = 'td-sticky';
  sticky.innerHTML = `
    <div class="td-scene">
      <div class="td-beach">
        <picture aria-hidden="true">
          <source media="(max-width: 720px)" srcset="media/halo/praia-vertical.webp">
          <img fetchpriority="high" src="media/halo/praia.webp" alt="">
        </picture>
        <svg class="td-birds" viewBox="0 0 140 38" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <path d="M2 9q6 0 9 6 0-6 8-9M34 22q6-1 8 6 2-6 8-7M69 13q4 0 7 5 1-5 7-6M101 5q4 0 6 4 1-4 5-5M121 26q4 0 6 4 2-4 6-5"/>
        </svg>
        <div class="td-title"></div>
      </div>
      <div class="td-chart">
        <div class="td-surface" aria-hidden="true"><div class="td-terrain"></div></div>
        <div class="td-mission">
          <span class="td-label">Firefight</span>
          <h2>De volta à praia</h2>
          <p>Na campanha, o esquadrão desembarca para explorar a ilha. Em Touchdown, a missão é defender a praia.</p>
        </div>
        <small class="td-note">Mapa ilustrativo do Studio</small>
        <ul class="td-data" aria-label="Destaques da atualização">
          <li><strong>10</strong> <span>mapas do Firefight</span></li>
          <li><strong>13</strong> <span>missões da campanha com metas</span></li>
          <li><strong><em>Até</em> 4</strong> <span>jogadores online</span></li>
        </ul>
      </div>
      <div class="td-ray" aria-hidden="true"></div>
      <div class="td-pin" aria-hidden="true"><span>Touchdown</span></div>
      <div class="td-cue" aria-hidden="true">
        <svg width="15" height="19" viewBox="0 0 15 19" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7.5 1v15M2 11l5.5 5.5L13 11"/></svg>
        Role para explorar
      </div>
    </div>
    <div class="td-info"></div>`;
  const scene = sticky.querySelector('.td-scene');
  const map = scene.querySelector('.td-chart');
  const beach = scene.querySelector('.td-beach');
  const meta = sticky.querySelector('.td-info');
  const index = story.querySelector('.story-index');
  scene.querySelector('.td-title').append(kicker, title);
  scene.prepend(crumb);
  meta.append(...header.children);
  header.replaceChildren(sticky);
  story.classList.add('td-story');

  // Arte e crédito da reportagem continuam juntos. A arte editorial fica estática.
  if (figure && credit?.tagName === 'SMALL' && trailer) {
    figure.classList.add('td-original');
    trailer.before(figure, credit);
  }
  const skip = document.createElement('button');
  skip.className = 'td-skip';
  skip.type = 'button';
  skip.textContent = 'Pular a abertura';
  header.prepend(skip);
  skip.addEventListener('click', () => {
    const destination = index?.querySelector('summary') || prose;
    if (!index) destination.tabIndex = -1;
    destination.focus({preventScroll:true});
    destination.scrollIntoView({block:'start', behavior:'instant'});
  });

  const headings = [...prose.querySelectorAll(':scope > h2')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const signal = events.signal;
  let observer, resize, raf = 0, staticView, last = -1, travel = 0;
  const clamp = v => Math.min(1,Math.max(0,v));
  function ease(a,b,x) {
    const t = clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  }
  function paint() {
    raf = 0;
    if (staticView || !travel) return;
    const progress = clamp(-header.getBoundingClientRect().top/travel);
    if (progress === last) return;
    last = progress;
    const wipe = ease(.04,.78,progress);
    const css = scene.style;
    css.setProperty('--td-edge', (100-100*wipe).toFixed(3)+'%');
    css.setProperty('--td-scan', (Math.sin(wipe*Math.PI)).toFixed(3));
    css.setProperty('--td-zoom', (1+.068*wipe).toFixed(4));
    css.setProperty('--td-drift', (-22*wipe).toFixed(2)+'px');
    css.setProperty('--td-title', (1-ease(.31,.49,progress)).toFixed(3));
    css.setProperty('--td-copy', ease(.50,.72,progress).toFixed(3));
    css.setProperty('--td-data', ease(.61,.82,progress).toFixed(3));
    css.setProperty('--td-pin', wipe.toFixed(3));
    css.setProperty('--td-prompt', (1-ease(.01,.19,progress)).toFixed(3));
  }
  function requestPaint() {
    if (!raf && !staticView) raf = requestAnimationFrame(paint);
  }
  function measure() {
    // É preciso espaço para ler o quadro inteiro, inclusive com texto ampliado.
    const h = beach.offsetHeight;
    const tooTall = h > window.innerHeight - 8;
    const narrow = scene.clientWidth <= 720;
    const labels = map.querySelector('.td-mission').clientHeight;
    const exceeds = labels + map.querySelector('.td-data').offsetHeight +
      (narrow ? 204 : 104) > h ||
      scene.querySelector('.td-title').offsetHeight > h*(narrow ? .5 : .64);
    staticView = motion.matches || tooTall || exceeds;
    story.classList.toggle('td-static', staticView);
    travel = staticView ? 0 : header.offsetHeight - sticky.offsetHeight;
    last = -1;
    paint();
  }
  function observeTopics() {
    observer?.disconnect();
    if (motion.matches || !('IntersectionObserver' in window)) {
      headings.forEach(h => h.classList.add('td-fixed'));
      return;
    }
    observer = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (isIntersecting) {
          target.classList.add('td-arrived');
          observer.unobserve(target);
        }
      }
    }, {rootMargin:'0px 0px -24px 0px'});
    headings.forEach(h=>observer.observe(h));
  }
  window.addEventListener('scroll',requestPaint,{passive:true,signal});
  window.addEventListener('resize',measure,{passive:true,signal});
  window.addEventListener('pageshow',measure,{signal});
  motion.addEventListener('change',()=>{measure();observeTopics()},{signal});
  if ('ResizeObserver' in window) {
    resize = new ResizeObserver(measure);
    for (const node of [sticky,scene.querySelector('.td-title'),map.querySelector('.td-mission')]) resize.observe(node);
  }
  measure();
  observeTopics();
  return () => {
    events.abort();
    cancelAnimationFrame(raf);
    observer?.disconnect();
    resize?.disconnect();
  };
}

let sairDeTouchdown;
// O índice, os planetas e os endereços compartilhados usam os mesmos títulos.
const astroPage = 'astro-bot-ps-plus-extra-deluxe-ps5.html';
const astroTopics = ['como-baixar','ape-escape'];
const astroHash = () => direct()?.page === astroPage &&
  ['mapa-astro',...astroTopics].includes(location.hash.slice(1));

function montarOrbita(root, item) {
  if (item?.page !== astroPage) return;
  const article = root.querySelector('.story');
  const header = article?.querySelector('header');
  const headings = [...article.querySelectorAll('.prose > h2')];
  const photo = article.querySelector('figure.story-image');
  const credit = photo?.nextElementSibling;
  const rescue = headings[1]?.nextElementSibling;
  if (headings.length !== 2 || !headings[0].textContent.includes('Como baixar') ||
      !headings[1].textContent.includes('Ape Escape') || rescue?.tagName !== 'P' ||
      credit?.tagName !== 'SMALL' || !header) return;

  article.classList.add('astro-story');
  headings.forEach((h,i) => {h.id=astroTopics[i]; h.tabIndex=-1});
  const figcaption = document.createElement('figcaption');
  const img = photo.querySelector('img');
  img.width=2048; img.height=1152;
  photo.className='astro-art';
  credit.textContent=item.credit;
  figcaption.append(item.caption,credit);
  photo.append(figcaption);
  rescue.after(photo);
  header.insertAdjacentHTML('afterend', "<div class=\"astro-flight\">\n  <a class=\"astro-skip\" href=\"#mapa-astro\">Ir ao mapa\n    <svg viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M10 3v13m-6-6 6 6 6-6\"/></svg>\n  </a>\n  <nav class=\"astro-map\" id=\"mapa-astro\" aria-label=\"Mapa da matéria\" tabindex=\"-1\">\n    <div class=\"astro-field\" aria-hidden=\"true\">\n      <div class=\"astro-sky\"></div>\n      <div class=\"astro-stars\"></div>\n      <div class=\"astro-horizon\"></div>\n      <svg class=\"astro-course\" viewBox=\"0 0 1000 440\" preserveAspectRatio=\"none\" fill=\"none\">\n        <path d=\"M-40 316 C 130 330 58 114 248 146 S 494 342 718 193 S 911 139 1045 62\" stroke=\"#c0eaff\" stroke-width=\"2.4\" stroke-dasharray=\"2 9\" stroke-linecap=\"round\"/>\n      </svg>\n      <div class=\"astro-world astro-blue\"><i></i><b></b><i></i></div>\n      <div class=\"astro-world astro-gold\"><i></i><b></b><i></i></div>\n      <div class=\"astro-comet\">\n        <svg viewBox=\"0 0 400 160\" fill=\"none\">\n          <defs><linearGradient id=\"astro-tail\"><stop stop-color=\"#4ecaff\" stop-opacity=\"0\"/><stop offset=\"0.84\" stop-color=\"#7ffaff\"/><stop offset=\"1\" stop-color=\"white\"/></linearGradient></defs>\n          <path d=\"M0 163 Q153 16 360 45 Q153 11 0 163\" fill=\"url(#astro-tail)\"/>\n          <path d=\"M45 131 Q165 8 360 45 M85 113 Q208 28 360 45\" stroke=\"url(#astro-tail)\" opacity=\".64\"/>\n        </svg>\n      </div>\n    </div>\n    <span class=\"astro-hint\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><circle cx=\"12\" cy=\"12\" r=\"7.4\"/><ellipse cx=\"12\" cy=\"12\" rx=\"12\" ry=\"3\" transform=\"rotate(-32 12 12)\"/></svg><span>Mapa da matéria</span></span>\n    <a href=\"#como-baixar\" class=\"astro-destination\" aria-label=\"Como baixar Astro Bot no PS5\">\n      <span>Como baixar <svg viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M2 10h15m-6-6 6 6-6 6\"/></svg></span>\n    </a>\n    <a href=\"#ape-escape\" class=\"astro-destination\" aria-label=\"Ape Escape na campanha de Astro Bot\">\n      <span>Ape Escape <svg viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M2 10h15m-6-6 6 6-6 6\"/></svg></span>\n    </a>\n  </nav>\n</div>");
  const flight = article.querySelector('.astro-flight');
  const map = flight.querySelector('.astro-map');
  const skip = flight.querySelector('.astro-skip');
  header.querySelector('.byline .meta')?.append(skip);
  const hint = map.querySelector('.astro-hint span');
  const links = [...map.querySelectorAll('a')];
  const field = map.querySelector('.astro-field');
  const parts = name => field.querySelector('.astro-'+name);
  const [sky,stars,horizon,blue,gold,comet,course] =
    ['sky','stars','horizon','blue','gold','comet','course'].map(parts);
  const rings = [blue,gold].map(planet=>[...planet.querySelectorAll('i')]);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const signal = events.signal;
  let frame=0, observer, zoom, last=-1, origin=0, stop=0;
  const ease = t => t*t*(3-2*t);
  const clamp = t => Math.max(0,Math.min(1,t));
  for(let i=0;i<28;i++) {
    const star = document.createElement('i');
    star.style.cssText='left:'+((7+i*37.31)%100)+'%;top:'+((5+i*i*18.3)%100)+'%;opacity:'+(0.57+.4*Math.sin(i*24));
    stars.append(star);
  }

  // Toda a viagem acompanha a rolagem nativa, inclusive no sentido inverso.
  function paint(){
    frame=0;
    const raw = motion.matches || !origin ? 1 : clamp((origin-map.getBoundingClientRect().top)/(origin-stop));
    if(raw===last) return;
    last=raw;
    const p=ease(raw), away=1-p, arc=Math.sin(p*Math.PI);
    const compact=map.clientWidth<540;
    const arrived = raw>=.99;
    if (map.classList.contains('in-flight')===arrived) {
      map.classList.toggle('in-flight',!arrived);
      hint.textContent=arrived?'Mapa da matéria':'Role para viajar';
    }
    const transform=(node,x,y,scale=1)=>node.style.transform='translate3d('+x+'%,'+y+'%,0) scale('+scale+')';
    transform(sky,4-8*p,2*p-1);
    transform(stars,8-16*p,3*p-1.5);
    transform(horizon,0,p*26);
    horizon.style.opacity=clamp(1-p*1.9);
    comet.style.opacity=clamp(away*3.5);
    transform(comet,116*p,arc*100-47*p,1+arc*.75);
    course.style.opacity=ease(clamp((p-.48)/.52));
    transform(blue,-48*away-79*arc,-21*away-64*arc,1-.59*away+.24*arc);
    transform(gold,-19*away+102*arc,-15*away+48*arc,1+(compact ? .44 : .30)*away+1.22*arc);
    rings.forEach((pair,i)=>pair.forEach(r=>r.style.opacity=i?away:p));
  }
  function schedule(){
    if (!frame && !motion.matches) frame=requestAnimationFrame(paint);
  }
  function measure(){
    const start=map.getBoundingClientRect().top+scrollY;
    stop=Math.min(start*.46,innerHeight*.16);
    origin=Math.min(start,innerHeight*.77);
    last=-1;
    if(frame)cancelAnimationFrame(frame);
    paint();
  }
  function select(id) {
    links.forEach((a,i)=>{
      if(astroTopics[i]===id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function focusOn(node, behavior) {
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'start',behavior});
  }
  function pointTo(id) {
    // O modo file: também permite abrir a edição pelo índice dentro da pasta.
    if(direct()?.page===astroPage && location.hash!=='#'+id)
      history.pushState(null,'','#'+id);
    select(id);
  }
  function internal(event){
    return event.button===0 && !event.altKey && !event.shiftKey && !event.ctrlKey && !event.metaKey;
  }

  skip.addEventListener('click',event=>{
    if (!internal(event))return;
    event.preventDefault();
    pointTo(map.id);
    focusOn(map,'instant');
    measure();
  },{signal});
  links.forEach((link,i)=>link.addEventListener('click',event=>{
    if (!internal(event))return;
    event.preventDefault();
    const dest=headings[i];
    const moving=!motion.matches;
    zoom?.cancel();
    if(moving && field.animate){
      const x=i?74:26, y=i?44:35;
      field.style.transformOrigin=x+'% '+y+'%';
      for (const label of [...links,hint])
        label.animate([{opacity:1},{opacity:0,offset:.22},{opacity:0,offset:.91},{opacity:1}],475);
      zoom=field.animate([
        {transform:'scale(1)',offset:0},
        {transform:'translate('+(50-x)+'%,'+(50-y)+'%) scale(2.9)',offset:.89},
        {transform:'translate('+(50-x)+'%,'+(50-y)+'%) scale(3.15)',offset:1}
      ],{duration:475,easing:'cubic-bezier(.17,.65,.38,1)'});
    }
    pointTo(dest.id);
    focusOn(dest,moving?'smooth':'instant');
  },{signal}));

  const opts={passive:true,signal};
  addEventListener('scroll',schedule,opts);
  addEventListener('resize',measure,opts);
  addEventListener('pageshow',measure,opts);
  motion.addEventListener('change',()=>{zoom?.cancel();measure()},{signal});
  if('ResizeObserver' in window){
    observer=new ResizeObserver(measure);
    for(const el of [document.body,header,map])observer.observe(el);
  }
  const place = () => {
    const hash=location.hash.slice(1);
    select(hash);
    if(astroHash()) {
      focusOn(document.getElementById(hash),'instant');
      measure();
    }
  };
  addEventListener('hashchange',place,{signal});
  measure();
  if (astroHash()) {
    place();
    document.fonts.ready.then(()=>{if(!signal.aborted && astroHash())place()});
  }
  return ()=>{events.abort();cancelAnimationFrame(frame);observer?.disconnect();zoom?.cancel()};
}

let sairDaOrbita;
function render(){
 sairDaOrbita?.();sairDaOrbita=undefined;
 sairDeTouchdown?.();sairDeTouchdown=undefined;
 checkSection()
 const key=route(), item=key==='materia'?approved.find(a=>a.id===arg()):null
 if(location.protocol!=='file:' && location.hash && !astroHash() && (item||direct())){
   const dest=new URL(item?item.page:'./'+location.hash, location.href)
   history.replaceState(null,'',dest)
 }
 menuOpen='';menu()
 const pages={documentarios:()=>docShelf,inicio:home,autor:authorPage,noticias:collection,editoria:collection,salvos:collection,radar:collection,materia:()=>article(item)}
 main.innerHTML=Object.hasOwn(pages,key)?pages[key]():home()
 document.querySelector('meta[name="author"]')?.remove()
 if(main.querySelector('.story,.author-header')){
  const m=document.createElement('meta');m.name='author';m.content=authorInfo.name;document.head.append(m)
  articleIndex()
  sairDaOrbita=montarOrbita(main, item);
  sairDeTouchdown=montarTouchdown(main, item);
 }
 document.title=key==='inicio'?portalName+' · Jornal de games':(main.querySelector('h1,h2')?.textContent||'Notícias')+' · '+portalName
 const canonical=document.querySelector('link[rel=canonical]')
 if(canonical&&!docShelf)canonical.href=new URL(item?item.page:'./',location.href)
}
function refresh(){
 clearTimeout(expiryTimer)
 const remaining=data.expires-Date.now()
 headline=remaining>0?approved.find(a=>a.id===data.headline):null
 if(headline)expiryTimer=setTimeout(()=>{headline=null;if(route()==='inicio')render()},Math.min(remaining,86400000))
 render()
}
document.addEventListener('error',e=>{
 const img=e.target
 if(img instanceof HTMLImageElement && img.src.startsWith('https://') && img.dataset.fallback!=='true'){
  img.dataset.fallback='true'
  img.src=coverMark
  img.style.objectFit='contain'
  img.style.padding='12%'
  img.alt='Studio Lobo Branco'
 }
},true)

const saved=new Set(JSON.parse(localStorage.getItem('replay:salvos')||'[]'))
document.documentElement.dataset.theme=localStorage.getItem('replay:tema')||'escuro'

function tell(m){$('#toast').textContent=m;$('#toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('on'),3000)}
function btn(a,label,sym,cls=''){return '<button type="button" class="ico '+cls+'" data-action="'+a+'" aria-label="'+label+'" title="'+label+'">'+ico(sym)+'</button>'}
function saveBtn(id,cls=''){return btn('salvar:'+id,saved.has(id)?'Remover dos salvos':'Salvar para ler','mark',cls+(saved.has(id)?' saved':''))}
function title(text,end=''){return '<div class="sectiontop"><h2>'+esc(text)+'</h2>'+end+'</div>'}
function meta(a){return '<div class="meta">'+ico('calendar',16)+dt(a)+(a.platforms?'<span class="platforms">'+esc(a.platforms)+'</span>':'')+'</div>'}

function categories(){return data.categories.map(c=>'<a href="#editoria/'+encodeURIComponent(c)+'">'+esc(c)+'</a>').join('')}
function checkSection(){
 if(route()==='editoria'&&!data.categories.includes(arg())){
  history.replaceState(null,'','#noticias')
 }
}
function menu(){
  const current=route()
  const nav=(url,t)=>'<a class="navitem '+(current===url?'active':'')+'" '+(current===url?'aria-current="page" ':'')+'href="#'+url+'">'+t+'</a>'
  const light=document.documentElement.dataset.theme==='claro'
  topbar.innerHTML='<div class="wrap bar">'+signatureLogo()+'<nav aria-label="Navegação">'+nav('inicio','Início')+nav('noticias','Notícias')+
  '<button class="navitem '+(current==='editoria'?'active':'')+'" aria-expanded="false" data-action="editorias">Editorias '+ico('down',15)+'</button>'+
  docNav()+nav('radar','No radar')+'<a class="navitem play-link" href="'+coral.url+'" aria-label="Jogar Cobrinha Coral" title="Jogar Cobrinha Coral">'+ico('gamepad',20)+'Jogar</a></nav><div class="tools">'+btn('buscar','Buscar','search')+
  '<a class="ico marked '+(current==='salvos'?'active':'')+'" href="#salvos" title="Salvos" aria-label="Salvos">'+ico('mark')+(saved.size?'<b></b>':'')+'</a>'+
  btn('tema',light?'Usar tema escuro':'Usar tema claro',light?'moon':'sun','theme')+
  btn('menu','Abrir menu','menu','hamb')+'</div><div id="drop" hidden></div></div>'
  $('#footer').innerHTML='<div class="wrap foot">'+signatureLogo(light)+'<div class="footer-links"><a href="'+authorInfo.link+'">O editor</a><button data-action="creditos">Créditos</button></div></div>'
}
function drop(kind){
 const el=$('#drop')
 if(menuOpen===kind||!kind){el.hidden=true;menuOpen='';topbar.querySelectorAll('[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'));return}
 menuOpen=kind;el.hidden=false;el.className=kind
 const trigger=topbar.querySelector('[data-action="'+kind+'"]')
 trigger.setAttribute('aria-expanded','true')
 el.innerHTML=kind==='menu'?'<div class="mobnav"><a href="#inicio">Início</a><a href="#noticias">Notícias</a>'+docNav(true)+'<a href="#radar">No radar</a><a href="#salvos">Salvos</a><button data-action="tema">Trocar tema</button><a class="play-link" href="'+coral.url+'">'+ico('gamepad',18)+' Jogar Cobrinha Coral</a></div><strong>Editorias</strong><div>'+categories()+'</div>':'<div>'+categories()+'</div>'
 el.style.left=kind==='editorias'?trigger.offsetLeft-10+'px':''
}
const shots=[
 ['https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4231510/9d5ec72ea8f8c422c6bb0b5c4d748355d171ebb9/page_bg_raw.jpg','Homer comemora de braços erguidos'],
 ['https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-001.webp','Homer e o carro da família em frente à garagem'],
 ['https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-002.webp','A casa dos Simpsons na Evergreen Terrace'],
 ['https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-003.webp','A sala de estar da família Simpson'],
 ['https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-004.webp','Homer se prepara para sair de carro']]
const catLink=a=>'<a href="#editoria/'+encodeURIComponent(a.category)+'" class="cat">'+esc(a.category)+'</a>'
const pic=a=>a.cover?'<img src="'+esc(a.cover)+'" alt="" loading="lazy">':'<div class="pattern"><span>'+esc(a.category)+'</span></div>'
function storyCard(a){
 return '<article class="storycard"><a class="thumb" href="#materia/'+a.id+'">'+pic(a)+'</a><div>'+catLink(a)+'<strong class="cardkicker">'+esc(a.kicker)+'</strong><h3><a href="#materia/'+a.id+'">'+esc(a.title)+'</a></h3><p>'+esc(a.deck)+'</p>'+meta(a)+'</div>'+saveBtn(a.id)+'</article>'
}
// The first four links keep their existing keys, even after a change of order.
const radarKey=r=>r.saveKey || 'url-'+encodeURIComponent(r.url)
function radarCard(r){
 const id=radarKey(r)
 return '<article class="radarcard"><a href="'+esc(r.url)+'"'+exterior+'><div class="shot"><img src="'+esc(r.image)+'" alt=""><div class="tag">'+esc(r.tag)+'</div></div><h3>'+esc(r.title)+'</h3><p>'+esc(r.description)+'</p><span class="origin">'+esc(r.source)+' '+ico('link',14)+'</span></a>'+saveBtn(id,'radar-save')+'</article>'
}
function radar(list=data.radar){return '<div class="cards">'+list.map(radarCard).join('')+'</div>'}
function hero(a){
 if(!a)return ''
 const isSim=a.id==='00'&&a.cover===shots[0][0]
 const heroImg=isSim?shots[currentCover]:[a.cover,a.caption||a.title]
 return '<article class="hero '+(isSim&&!currentCover?'keyart':a.cover===poeCover?'poe-cover':'')+'">'+(heroImg[0]?'<div class="heroimg"><img fetchpriority="high" src="'+esc(heroImg[0])+'" alt="'+esc(heroImg[1])+'"></div>':'<div class="herobg"><img alt="" src="'+coverMark+'"></div>')+
 '<div class="veil"></div><div class="dots"></div><div class="wrap hero-layout"><div class="hero-copy">'+
 '<div class="brow">'+catLink(a)+'<span>'+esc(a.kicker)+'</span></div>'+
 '<h1><a href="#materia/'+a.id+'">'+esc(a.title).replace('Hit &amp; Run','<span class="game-name">Hit &amp; Run</span>')+'</a></h1>'+
 '<p>'+esc(a.deck)+'</p>'+
 '<div class="ctas"><a class="action primary" href="#materia/'+a.id+'">'+ico('book',18)+'Ler notícia</a>'+
 (a.video?'<a class="action ghost" href="'+esc(a.video)+'"'+exterior+'>'+ico('play',17)+'Ver trailer</a>':'')+'</div></div>'+
 (isSim?'<div class="gallerybar">'+btn('prev','Imagem anterior','left')+'<button class="pages" data-action="fotos" aria-label="Abrir galeria de imagens">'+shots.map((x,i)=>'<i class="'+(i===currentCover?'now':'')+'"></i>').join('')+'</button>'+btn('next','Próxima imagem','right')+'</div>':'')+'</div></article>'
}
function studioGame(){
 return '<section class="wrap studio-game" aria-labelledby="coral-title"><a href="'+coral.url+'" aria-label="Jogar Cobrinha Coral" aria-describedby="coral-desc">'+
 '<img src="media/cobrinha-coral.jpg?v=2" alt="" width="1080" height="600" loading="lazy">'+
 '<div><span class="game-label">'+ico('gamepad',19)+coral.category+'</span><h2 id="coral-title">'+coral.title+'</h2><p id="coral-desc">'+coral.description+'</p></div>'+
 '<span class="action primary">'+ico('play',17)+'Jogar agora</span></a></section>'
}
function home(){
 const list=approved.filter(x=>x!==headline)
 const updates=list.length?'<section class="wrap section">'+title('Últimas notícias')+list.map(storyCard).join('')+'</section>':''
 const links='<section class="wrap section">'+title('No radar','<a class="more" href="#radar">'+ico('grid',16)+'Ver todos</a>')+radar()+'</section>'
 return (headline?hero(headline):approved.length?'':hero(null))+updates+studioGame()+docHome+links
}
function empty(t,d,url,button){
 return '<div class="empty"><h2>'+esc(t)+'</h2><p>'+esc(d)+'</p>'+(url?'<a class="action primary" href="#'+url+'">'+esc(button)+'</a>':'')+'</div>'
}
function collection(){
 const r=route(),isR=r==='radar',isS=r==='salvos',isE=r==='editoria'
 const t=isR?'No radar':isS?'Salvos':isE?arg():'Notícias'
 const results=approved.filter(a=>isS?saved.has(a.id):isE?a.category===arg():true)
 const rs=data.radar.filter(a=>isS?saved.has(radarKey(a)):isR&&(filter==='Tudo'||filter===a.tag))
 const opts=(isR?['Tudo',...data.radar.map(r=>r.tag)]:['Notícias',...data.categories]).map((label,i)=>isR?'<button data-action="filtro:'+i+'" class="'+(label===filter?'active':'')+'">'+label+'</button>':'<a class="'+(label===t?'active':'')+'" href="#'+(i===0?'noticias':'editoria/'+encodeURIComponent(label))+'">'+label+'</a>').join('')
 return '<section class="wrap inner"><div class="crumb"><a href="#inicio">Início</a>'+ico('right',14)+esc(t)+'</div><h1>'+esc(t)+'</h1>'+
 (isR?'<p class="intro">Seleção de links externos das editoras e dos estúdios.</p>':'')+
 (!isS?'<div class="filters">'+opts+'</div>':'')+
 (isR?radar(rs):results.map(storyCard).join('')+(isS&&rs.length?radar(rs):'')+
 (!results.length&&(!isS||!rs.length)?(isS?empty('Sua lista está vazia','Use o marcador para guardar uma notícia ou um link neste navegador.','inicio','Explorar a capa'):empty('Nenhuma notícia nesta editoria ainda.','Acompanhe as novidades já disponíveis.','noticias','Ver notícias')):''))+'</section>'
}

function inline(s){
 return esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,(_,name,url)=>'<a href="'+url+'"'+exterior+'>'+name+'</a>')
}
function reading(a){
 const blocks=a.body.split(/\n\s*\n/)
 if(a.video&&!a.body.includes('('+a.video+')'))blocks.push('[Assistir ao trailer]('+a.video+')')
 return blocks.map(block=>{
  if(block.startsWith('## '))return '<h2>'+inline(block.slice(3))+'</h2>'
  if(block.startsWith('- '))return '<ul>'+block.split('\n').map(l=>'<li>'+inline(l.replace(/^- /,''))+'</li>').join('')+'</ul>'
  if(a.video&&block.startsWith('[')&&block.endsWith('('+a.video+')')&&block.indexOf('](')===block.length-a.video.length-3)return '<a class="trailer" href="'+esc(a.video)+'"'+exterior+'><span>'+ico('play',24)+'</span><strong>'+esc(block.split(']')[0].slice(1))+'</strong>'+ico('link',18)+'</a>'
  return '<p>'+inline(block).replaceAll('\n','<br>')+'</p>'
 }).join('')
}
function comparison(){
 return '<section class="comparison"><h2>Springfield, antes e depois</h2><div class="filters">'+['A casa','O carro','Homer'].map((n,i)=>'<button data-action="comparar:'+i+'" class="'+(!i?'active':'')+'">'+n+'</button>').join('')+'</div>'+
 '<div class="compare"><img alt="Remasterização" id="after" src="https://xboxwire.thesourcemediaassets.com/sites/8/2026/12/Simpsons_HitRun_House_2_After_16x9_FINAL-f00020b91b8ac9513ae2-dca8191d58170599e2f9.jpg"><img id="before" alt="Original" src="https://xboxwire.thesourcemediaassets.com/sites/8/2026/12/Simpsons_HitRun_House_2_Before_16x9_FINAL-da0602c36813e0aa5495-977557e407520922b8f1.jpg"><i><b>'+ico('left',16)+ico('right',16)+'</b></i><span>2003</span><span>2027</span><input aria-label="Proporção da imagem original" type="range" value="50" min="0" max="100"></div><small>Arraste para comparar. Imagens de divulgação da Activision via Xbox Wire.</small></section>'
}
// Assinatura das matérias próprias. Links de terceiros conservam o crédito de origem.
const authorInfo=Object.freeze({
 name:'Caio Câmara Moreira',
 role:'Editor do '+portalName,
 image:'media/caio-camara-moreira.png',
 bio:'Sou psicólogo apaixonado por games, cinema e artes em todas as formas.',
 link:'#autor/caio-camara-moreira'
})
function portrait(size){
 return '<img class="portrait" src="'+authorInfo.image+'" width="'+size+'" height="'+size+'" alt="">'
}
function authorLine(a,reviewing=false){
 return '<div class="byline"><a class="signature" href="'+authorInfo.link+'" rel="author">'+portrait(48)+
 '<span><span>Por <strong>'+esc(authorInfo.name)+'</strong></span><small>'+esc(authorInfo.role)+'</small></span></a>'+
 meta(a)+(reviewing?'':saveBtn(a.id,'story-save'))+'</div>'
}
function authorEnd(){
 return '<section class="author-end" aria-label="Sobre o autor">'+portrait(80)+'<div>'+
 '<a class="author-name" href="'+authorInfo.link+'">'+esc(authorInfo.name)+'</a>'+
 '<small>'+esc(authorInfo.role)+'</small><p>'+esc(authorInfo.bio)+'</p>'+
 '<a class="author-more" href="'+authorInfo.link+'">Ver perfil e matérias '+ico('right',15)+'</a></div></section>'
}
function authorPage(){
 if(arg()!=='caio-camara-moreira')return empty('Perfil não encontrado','Conheça o editor do portal.','autor/caio-camara-moreira','Ver perfil')
 return '<section class="wrap inner author-page"><div class="crumb"><a href="#inicio">Início</a>'+ico('right',14)+'Autor</div>'+
 '<header class="author-header"><div class="portrait-frame">'+portrait(174)+'</div><div><span class="eyebrow">'+esc(authorInfo.role)+'</span>'+
 '<h1>'+esc(authorInfo.name)+'</h1><p>'+esc(authorInfo.bio)+'</p></div></header>'+
 '<section class="by-author">'+title('Matérias de Caio')+
 (approved.length?approved.map(storyCard).join(''):'<p>As próximas matérias aparecerão aqui.</p>')+'</section></section>'
}
function articleIndex(){
 const headings=Array.from(main.querySelectorAll('.story .prose > h2,.story .comparison > h2'))
 if(headings.length<2)return
 const index=document.createElement('details')
 index.className='story-index'
 index.innerHTML='<summary>Nesta matéria '+ico('down',16)+'</summary><nav aria-label="Nesta matéria">'+
 headings.map((h,i)=>'<button data-action="topico:'+i+'">'+esc(h.textContent)+'</button>').join('')+'</nav>'
 main.querySelector('.article-grid').before(index)
}
function jumpToTopic(i){
 const title=main.querySelectorAll('.story .prose > h2,.story .comparison > h2')[i]
 if(!title)return
 title.tabIndex=-1
 title.focus({preventScroll:true})
 title.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})
}
function article(a){
 if(!a)return empty('Edição não disponível','Acesse as notícias disponíveis na capa.','inicio','Ir para a capa')
 const isSim=a.id==='00'
 return '<article class="wrap story"><div class="crumb"><a href="#inicio">Início</a>'+ico('right',14)+'<a href="#noticias">Notícias</a>'+ico('right',14)+esc(a.category)+'</div>'+
 '<header><span class="eyebrow">'+esc(a.kicker)+'</span><h1>'+esc(a.title)+'</h1><p>'+esc(a.deck)+'</p>'+
 authorLine(a)+'</header>'+
 (a.cover?'<figure class="story-image'+(a.cover===poeCover?' poe-cover':'')+'"><img src="'+esc(isSim&&a.cover===shots[0][0]?'https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-001.webp':a.cover)+'" alt="'+esc(a.caption||a.title)+'">'+(isSim?'<button data-action="fotos" class="action ghost">'+ico('gallery',17)+'Galeria</button>':'')+'</figure><small>'+(a.caption?esc(a.caption)+' · ':'')+esc(a.credit)+'</small>':'')+
 '<div class="article-grid"><div class="prose">'+reading(a)+(isSim?comparison():'')+
 '<div class="article-bottom">'+catLink(a)+'<button class="action outline" data-action="salvar:'+a.id+'">'+ico('mark',17)+(saved.has(a.id)?'Remover dos salvos':'Salvar matéria')+'</button></div>'+authorEnd()+'</div>'+
 '<aside>'+title('No radar')+data.radar.slice(0,3).map(r=>'<a class="side" href="'+esc(r.url)+'"'+exterior+'><img alt="" src="'+esc(r.image)+'"><span>'+esc(r.title)+'<small>'+esc(r.source)+' '+ico('link',12)+'</small></span></a>').join('')+'</aside></div></article>'
}
function showModal(name,html,cls=''){
 popup.className=cls
 popup.innerHTML='<div class="modalhead"><h2>'+esc(name)+'</h2>'+btn('fechar','Fechar janela','close')+'</div>'+html
 if(!popup.open)popup.showModal()
}
function photos(){
 showModal('The Simpsons: Hit & Run','<div class="photobox"><img src="'+shots[currentCover][0]+'" alt="'+esc(shots[currentCover][1])+'">'+btn('prev','Imagem anterior','left')+btn('next','Próxima imagem','right')+'</div><div class="legend"><span>'+esc(shots[currentCover][1])+'</span><span>'+(currentCover+1)+' / '+shots.length+'</span></div><small>Divulgação / Activision</small>','photos')
}
function searchPage(){
 showModal('Buscar no '+portalName,'<label class="searchbox">'+ico('search')+'<input autofocus type="search" placeholder="Jogo, plataforma ou assunto" aria-label="Palavras da busca"></label><div class="matches"></div>','search')
 const f=$('.searchbox input')
 function change(){
 const t=txt(f.value)
 const items=[...approved,coral,docIssue,...data.radar].filter(a=>txt([a.title,a.description,a.tag,a.category,a.platforms,a.deck,a.body].join(' ')).includes(t))
 $('.matches').innerHTML=(items.length?items.map(a=>{
   if(a===docIssue)return '<a href="'+a.url+'"><span>'+esc(a.category)+'</span>'+esc(a.title)+'</a>'
   if(a===coral)return '<a href="'+coral.url+'"><span>'+ico('gamepad',16)+' Jogar</span>'+coral.title+'</a>'
   return '<a '+(a.id?'href="#materia/'+a.id+'"':'href="'+esc(a.url)+'"'+exterior)+'><span>'+(a.id?esc(a.category):a.source+' '+ico('link',12))+'</span>'+esc(a.title)+'</a>'
 }).join(''):'<p>Nenhum resultado. Tente outro título ou plataforma.</p>')
 }
 f.oninput=change;change();f.focus()
}

function move(step){
 currentCover=(currentCover+step+shots.length)%shots.length
 if($('.hero'))$('.hero').outerHTML=hero(headline)
 if(popup.open)photos()
}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]')
 if(e.target.closest('.skip')){e.preventDefault();main.focus();return}
 if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeBox();return}
 const [key,val]=(b?.dataset.action||'').split(':')
 if(menuOpen&&key!=='menu'&&key!=='editorias')drop('')
 if(e.target.closest('a[href^="#"]')&&popup.open)closeBox()
 if(!key)return
 switch(key){
 case 'buscar':searchPage();break
 case 'fechar':closeBox();break
 case 'tema':{
 const t=document.documentElement.dataset.theme==='escuro'?'claro':'escuro'
 localStorage.setItem('replay:tema',t);document.documentElement.dataset.theme=t;menu();break}
 case 'menu':case 'editorias':drop(key);break
 case 'salvar':{
 const add=!saved.has(val)
 if(add)saved.add(val);else saved.delete(val)
 localStorage.setItem('replay:salvos',JSON.stringify([...saved]))
 if(route()==='salvos')render()
 else{
 menu()
 document.querySelectorAll('[data-action="salvar:'+val+'"]').forEach(el=>{
 if(el.classList.contains('ico'))el.outerHTML=saveBtn(val,el.className.replace(/\b(ico|saved)\b/g,'').trim())
 else el.innerHTML=ico('mark',17)+(add?'Remover dos salvos':'Salvar matéria')
 })
 }
 tell(add?'Adicionado aos salvos':'Removido dos salvos');break}
 case 'prev':case 'next':move(key==='prev'?-1:1);break
 case 'fotos':photos();break
 case 'creditos':credits();break
 case 'topico':jumpToTopic(Number(val));break
 case 'filtro':filter=['Tudo',...data.radar.map(x=>x.tag)][+val];render();break
 case 'comparar':{
 const pair=[["https://xboxwire.thesourcemediaassets.com/sites/8/2026/12/Simpsons_HitRun_House_2_After_16x9_FINAL-f00020b91b8ac9513ae2-dca8191d58170599e2f9.jpg", "https://xboxwire.thesourcemediaassets.com/sites/8/2026/12/Simpsons_HitRun_House_2_Before_16x9_FINAL-da0602c36813e0aa5495-977557e407520922b8f1.jpg"], ["https://xboxwire.thesourcemediaassets.com/sites/8/2026/12/Simpsons_HitRun_Car_After_16x9_FINAL-486478ca7c002b5a5dad-88b1680b93cb2544e1cb.jpg", "https://xboxwire.thesourcemediaassets.com/sites/8/2026/12/Simpsons_HitRun_Car_Before_16x9_FINAL-21f928c78563f29e0d01-7cd8dae1ba9b8d527ab4.jpg"], ["https://xboxwire.thesourcemediaassets.com/sites/8/2026/12/Simpsons_HitRun_Homer_Sitting_After_16x9_FINAL-93f035ed887104006d56-28790cce6f02c055b1c2.jpg", "https://i0.wp.com/xboxwire.thesourcemediaassets.com/sites/8/2026/12/Simpsons_HitRun_Homer_Sitting_Before_16x9_FINAL-2e7b64849cbf4e99dc45-29e3f167b39cab8f2f33.jpg"]][+val]
 $('#after').src=pair[0];$('#before').src=pair[1]
 document.querySelectorAll('.comparison button').forEach(x=>x.classList.toggle('active',x===b));break}

 }
})
document.addEventListener('input',e=>{if(e.target.matches('.compare input'))$('.compare').style.setProperty('--pos',e.target.value+'%')})
popup.addEventListener('cancel',e=>{e.preventDefault();closeBox()})
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return
 if(e.key==='Escape'&&menuOpen)drop('')
 if(e.key==='/'&&!popup.open&&data){e.preventDefault();searchPage()}
 if((popup.open?popup.className==='photos':!!$('.gallerybar'))&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)
})
window.addEventListener('hashchange',e=>{
 if(astroHash() && main.querySelector('.astro-story'))return;
 if(popup.open&&!closeBox()){history.replaceState(null,'',e.oldURL);return}
 window.scrollTo(0,0);filter='Tudo';currentCover=0;refresh()
})

window.addEventListener('popstate',()=>{if(!location.hash){filter='Tudo';currentCover=0;refresh()}})
refresh()