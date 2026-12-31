// Só as matérias de serviço têm atalhos. Os fragmentos antigos de Astro Bot continuam válidos.
const destinosDaNoticia = {
 '04': [['como-baixar','Como baixar'],['ape-escape','Fase de Ape Escape']],
 '03': [['campanha','Novas metas'],['firefight','Jogo em grupo']]
}
function atalhoAtual(){
 const id=direct()?.id
 if(!id || !location.hash)return ''
 const hash=location.hash.slice(1)
 if(id==='04'&&hash==='mapa-astro')return 'atalhos-noticia'
 return destinosDaNoticia[id]?.some(([key])=>key===hash)?hash:''
}
function mostrarTopico(){
 const alvo=document.getElementById(atalhoAtual())
 if(!alvo)return
 alvo.focus({preventScroll:true})
 alvo.scrollIntoView({behavior:'instant',block:'start'})
}
function prepararAtalhos(item){
 const atalhos=destinosDaNoticia[item?.id]
 if(!atalhos)return
 const headings=main.querySelectorAll('.story .prose>h2')
 if(headings.length<atalhos.length)return
 const menu=document.createElement('nav')
 menu.id='atalhos-noticia'
 menu.className='quick-links'
 menu.tabIndex=-1
 menu.setAttribute('aria-label','Atalhos da notícia')
 for(const [index,[id,nome]] of atalhos.entries()){
  const link=document.createElement('a')
  link.href='#'+id
  link.innerHTML=nome+' '+ico('down',16)
  headings[index].id=id
  headings[index].tabIndex=-1
  link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return
   event.preventDefault()
   if(location.hash!==link.hash)history.pushState(null,'',link.hash)
   mostrarTopico()
  })
  menu.append(link)
 }
 main.querySelector('.story header').append(menu)
 if(atalhoAtual()&&!history.state?.retorno)document.fonts.ready.then(mostrarTopico)
}
// A posição visual da recomendação independe da altura das imagens e da fonte no retorno.
document.addEventListener('click',e=>{
 const a=e.target.closest?.('.continue-link')
 if(!a||e.button||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target)return
 history.replaceState({...history.state,retorno:{url:location.href,top:a.getBoundingClientRect().top}},'')
})
window.addEventListener('pageshow',()=>{
 const saved=history.state?.retorno
 if(!saved||saved.url!==location.href)return
 document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  const a=document.querySelector('.continue-link')
  if(a&&location.href===saved.url){
   a.focus({preventScroll:true})
   scrollBy({top:a.getBoundingClientRect().top-saved.top,behavior:'instant'})
   const {retorno,...resto}=history.state||{}
   history.replaceState(resto,'')
  }
 })))
})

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
const studioGames=[
 {id:'noronha',url:'as-aventuras-de-noronha/',title:'As Aventuras de Noronha — O Tesouro Perdido',image:'media/as-aventuras-de-noronha.jpg',
  genre:'Aventura',tag:'pirata Fernando de Noronha mapa tesouro marés plataforma',description:'Salte entre rochas, balance nas cordas e reúna os três pedaços do mapa para encontrar o tesouro.'},
 {id:'coral',url:'cobrinha-coral/',title:'Cobrinha Coral',image:'media/cobrinha-coral.jpg?v=2',
  genre:'Arcade',tag:'cobra snake leão Recife',description:'Uma homenagem aos jogos de celular dos anos 2000. Escolha entre campo aberto e labirinto.'}
].map(game=>({...game,category:'Jogos do Studio',platforms:'PC celular',tag:'jogar '+game.genre+' '+game.tag}))
function playLinks(){
 return studioGames.map(g=>'<a class="play-link" href="'+g.url+'" aria-label="Jogar '+esc(g.title)+'">'+ico('gamepad',19)+esc(g.title)+'</a>').join('')
}

const coverMark='marcas/intervalo/simbolo-escuro.svg'
// Os encontros mudam diariamente. O portal aponta para o calendário vivo, sem copiar datas.
const recife=(()=>{
 const base='ia-no-recife/'
 const href=path=>base+path+(location.protocol==='file:' && (!path||path.endsWith('/'))?'index.html':'')
 const places=[
  ['INIA','inia','Instituto Nacional de Inteligência Artificial'],
  ['Porto Digital','porto-digital','Parque tecnológico'],
  ['CESAR','cesar','Centro de Estudos e Sistemas Avançados do Recife'],
  ['CIn-UFPE','cin-ufpe','Centro de Informática da Universidade Federal de Pernambuco'],
  ['CESAR School','cesar-school','Ensino e formação'],
  ['Neurotech','neurotech','Análise de dados']
 ]
 const entries=[
  {title:'Guia de instituições',category:'IA no Recife',tag:'guia de IA no Recife organizações pesquisa tecnologia inteligência artificial Pernambuco',url:href('')},
  {title:'Agenda de encontros',category:'IA no Recife',tag:'agenda de IA no Recife encontros eventos oficinas cursos congressos inscrições calendário inteligência artificial Pernambuco',url:href('agenda/')},
  ...places.map(([title,slug,tag])=>({title,category:'IA no Recife · Verbete',tag,url:href(slug+'.html')}))
 ]
 const [guide,agenda]=entries
 const link=(a,icon)=>'<a href="'+a.url+'">'+ico(icon,21)+'<span>'+a.title+'</span>'+ico('right',16)+'</a>'
 const links='<div class="rec-links">'+link(guide,'book')+link(agenda,'calendar')+'</div>'
 const panel='<section class="rec-panel" aria-labelledby="local-title"><img src="'+base+'recursos/recife.svg" alt="" width="1600" height="1000">'+
  '<div class="rec-copy"><h2 id="local-title">IA no Recife</h2><p>Conheça quem faz inteligência artificial na cidade e onde participar dos próximos encontros.</p></div>'+links+'</section>'
 const footer='<a href="'+guide.url+'">Guia IA no Recife</a><a href="'+agenda.url+'">Agenda de IA</a>'
 function search(term){
  const words=term.split(/[^a-z0-9]+/).filter(x=>x.length>1&&!['de','da','do','no','na','em'].includes(x))
  return words.length?entries.filter(a=>{
   const keys=txt(a.title+' '+a.category+' '+a.tag).split(/[^a-z0-9]+/)
   return words.every(w=>keys.some(s=>s.startsWith(w)))
  }):[]
 }
 // A rotina diária já publica esta lista. O navegador só lê a página da agenda ao abrir a busca.
 async function encontros(){
  let section
  if(location.protocol==='file:'){
   section=document.getElementById('agenda-local')?.content
  }else{
   const timeout=new AbortController()
   const until=setTimeout(()=>timeout.abort(),6000)
   try{
    const r=await fetch(agenda.url,{cache:'no-store',signal:timeout.signal,redirect:'error'})
    if(!r.ok)throw Error('Agenda indisponível')
    const fragment=document.createElement('template')
    fragment.innerHTML=await r.text()
    section=fragment.content
   }finally{clearTimeout(until)}
  }
  const list=section?.querySelector('#list')
  if(!list)throw Error('Agenda indisponível')
  const now=Date.now()
  const meses=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
  const labels={cancelado:'Cancelado',adiado:'Adiado',esgotado:'Vagas esgotadas',divergencia:'Dados em conferência',indisponivel:'A confirmar'}
  return Array.from(list.querySelectorAll('li[data-fim]')).flatMap(li=>{
    const {inicio,fim,local,organizador,situacao}=li.dataset
    const title=li.querySelector('h2')?.textContent
    if(!title||!inicio||!local||!/^[a-z0-9-]+$/.test(li.id)||!(Date.parse(fim)>now))return []
    const turnos=Array.from(li.querySelectorAll('.turmas time')).filter(t=>!t.dataset.ate || Date.parse(t.dataset.ate)>now)
    const mesmaTurma=turnos.length && !turnos[0].dataset.ate
    const mes=inicio.slice(0,7),nomeMes=meses[Number(mes.slice(5))-1]
    const dia=d=>d.slice(8,10)
    const dias=turnos.length ? turnos.map(t=>dia(t.dateTime)).join(mesmaTurma?' e ':' / ') :
      inicio.slice(0,10)===fim.slice(0,10) ? dia(inicio) :
      dia(inicio)+(mes===fim.slice(0,7)?'–'+dia(fim):'/'+inicio.slice(5,7)+' a '+dia(fim)+'/'+fim.slice(5,7))
    const data=dias+(mes===fim.slice(0,7)?' '+nomeMes.slice(0,3):'')+' '+mes.slice(0,4)
    const line=li.querySelector('.line')
    const classes=turnos.map(t=>t.querySelector('.sr')?.textContent).join(' ')
    const tag=['IA Recife',organizador,local,nomeMes,data,li.querySelector('.tag')?.textContent,
       li.querySelector('.note')?.textContent,turnos.length?classes:line?.textContent].join(' ')
    return [{title,tag,encontro:true,data,local:[local,labels[situacao]].filter(Boolean).join(' · '),
      fim:Date.parse(fim),url:agenda.url+'?mes='+mes+'#'+li.id}]
  })
 }
 return {links,footer,entries,search,panel,encontros}
})()
function signatureLogo(onLight=false){
 const src='marcas/intervalo/assinatura-'+(onLight?'claro':'escuro')+'.svg'
 return '<a class="logo signature-mark intervalo" href="#inicio" aria-label="'+portalName+', página inicial"><img src="'+src+'" alt="" fetchpriority="high"></a>'
}

const docIssue={"url": "documentarios/god-of-war-2005/index.html", "title": "God of War (2005) · Os bastidores de uma lenda", "category": "Documentário interativo", "description": "Do esboço de Kratos em um guardanapo ao duelo com a Hidra, acompanhe a criação do primeiro God of War para PlayStation 2.", "tag": "documentários god of war 2005 gow kratos ps2 playstation 2 santa monica charlie wen"}
const docShelf=document.documentElement.hasAttribute('data-documentarios')?main.innerHTML:''
const docHome="<section class=\"wrap doc-home\" aria-label=\"Documentários\"><article class=\"doc-card doc-mini\">\n<img src=\"https://staticg.sportskeeda.com/editor/2025/03/2eb86-17426659719672-1920.jpg\" width=\"1920\" height=\"1080\" alt=\"\" loading=\"eager\">\n<div class=\"doc-info\"><a class=\"doc-label\" href=\"documentarios/index.html\">Documentários <span aria-hidden=\"true\">→</span></a>\n<h2><a href=\"documentarios/god-of-war-2005/index.html\" aria-label=\"God of War (2005) · Os bastidores de uma lenda\" aria-describedby=\"doc-format\">God of War (2005)<span class=\"doc-divider\"> · </span><span class=\"doc-subtitle\">Os bastidores de uma lenda</span></a></h2>\n<small id=\"doc-format\">Documentário interativo</small></div>\n<span class=\"doc-cta\" aria-hidden=\"true\">Ler especial <span>→</span></span></article></section>"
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
 showModal('Créditos','<div class="help"><p>Studio Lobo Branco · Tecnologia e jogos. Edição de Caio Câmara Moreira.</p>'+
 '<p>Path of Exile 2 · Arte de Return of the Ancients, do <a href="https://web.poecdn.com/public/news/PressKit.zip"'+exterior+'>kit de imprensa da Grinding Gear Games (ZIP, 548 MB)</a>.</p>'+
 '<p>The Simpsons: Hit &amp; Run · Imagens de divulgação nos canais da <a href="https://blog.activision.com/hitandrunthegame/2026/12/simpsons-hit-and-run-is-coming-back"'+exterior+'>Activision</a>, da <a href="https://store.steampowered.com/app/4231510/The_Simpsons_Hit_Run/"'+exterior+'>Steam</a> e do <a href="https://news.xbox.com/pt-br/2026/12/11/the-simpsons-hit-run-esta-de-volta-na-metade-de-2027/"'+exterior+'>Xbox Wire</a>.</p>'+
 '<p>As imagens dos destaques externos são exibidas a partir dos canais indicados em cada link.</p>'+
 data.radar.map(r=>'<p><a href="'+esc(r.url)+'"'+exterior+'>'+esc(r.title)+'</a> · '+esc(r.source)+'</p>').join('')+
 '<p>Tipografia · Inter, Barlow Semi Condensed e Archivo Black. Marca · Manrope e Archivo.</p>'+
 '<p>Suas preferências de tema e leitura ficam neste navegador. O portal carrega algumas imagens diretamente dos sites de origem.</p></div>')
}
function closeBox(){popup.close();return true}
const schemaNoticia=document.querySelector('script[type="application/ld+json"]')
const enderecoOriginal=document.querySelector('link[rel=canonical]')?.href
const direct=()=>approved.find(a=>location.pathname.endsWith('/'+a.page))
const route=()=>docShelf?'documentarios':atalhoAtual()?'materia':location.hash.slice(1).split('/')[0]||(direct()?'materia':'inicio')
function arg(){
 if(atalhoAtual())return direct().id;
 try{return location.hash?decodeURIComponent(location.hash.split('/')[1]||''):(direct()?.id||'')}
 catch{return ''}
}
function temaDaJogada(){
 const claro = document.documentElement.dataset.theme === 'claro'
 for (const link of main.querySelectorAll('.slb-jogada a')) {
  link.hash = link.classList.contains('jogada-atalho')
   ? (claro ? 'cenas-claro' : 'cenas') : (claro ? 'abertura-clara' : '')
 }
}
function render(){
 checkSection()
 const key=route(), item=key==='materia'?approved.find(a=>a.id===arg()):null
 if(location.protocol!=='file:' && location.hash && !atalhoAtual() && (item||direct())){
   const dest=new URL(item?item.page:'./'+location.hash, location.href)
   history.replaceState(null,'',dest)
 }
 menuOpen='';menu()
 const pages={documentarios:()=>docShelf,inicio:home,autor:authorPage,noticias:collection,editoria:collection,salvos:collection,radar:collection,materia:()=>article(item)}
 main.innerHTML=Object.hasOwn(pages,key)?pages[key]():home()
 if(key==='inicio')main.querySelector('.front-lead')?.insertAdjacentHTML('afterend','<div class="wrap">'+"<section class=\"slb-jogada\" aria-labelledby=\"titulo-jogada\">\n  <img src=\"por-dentro-da-jogada/media/curva.svg\" alt=\"\" width=\"560\" height=\"420\">\n  <div>\n    <h2 id=\"titulo-jogada\"><a href=\"por-dentro-da-jogada/\">Por dentro da jogada</a></h2>\n    <p>O controle da Cobrinha Coral, a câmera de God of War e a perseguição em Astro Bot.</p>\n  </div>\n  <a class=\"jogada-atalho\" href=\"por-dentro-da-jogada/#cenas\">Ver as três cenas <span aria-hidden=\"true\">→</span></a>\n</section>"+recife.panel+'</div>')
 if(key==='inicio')temaDaJogada()
 if(key==='editoria'&&txt(arg())==='inteligencia artificial')main.querySelector('.filters')?.insertAdjacentHTML('afterend',recife.panel)
 document.querySelector('meta[name="author"]')?.remove()
 if(main.querySelector('.story,.author-header')){
  const m=document.createElement('meta');m.name='author';m.content=authorInfo.name;document.head.append(m)
  articleIndex(); prepararAtalhos(item)
 }
 document.title=key==='inicio'?portalName+' · Tecnologia e jogos':(main.querySelector('h1,h2')?.textContent||'Notícias')+' · '+portalName
 const canonical=document.querySelector('link[rel=canonical]')
 if(canonical&&!docShelf)canonical.href=new URL(item?item.page:'./',enderecoOriginal||location.href)
 if(schemaNoticia){
  if(!item || JSON.parse(schemaNoticia.textContent).url!==canonical?.href)schemaNoticia.remove()
  else if(!schemaNoticia.isConnected)document.head.append(schemaNoticia)
 }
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

function visibleCategories(){return data.categories.filter(c=>approved.some(a=>a.category===c))}
function categories(){return visibleCategories().map(c=>'<a href="#editoria/'+encodeURIComponent(c)+'">'+esc(c)+'</a>').join('')}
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
  '<button class="navitem '+(current==='editoria'?'active':'')+'" aria-controls="drop" aria-expanded="false" data-action="editorias">Editorias '+ico('down',15)+'</button>'+
  (recife?'<button class="navitem" aria-expanded="false" aria-controls="drop" data-action="recife">IA no Recife '+ico('down',15)+'</button>':'')+
  docNav()+nav('radar','No radar')+'<button class="navitem play-link" data-action="jogar" aria-expanded="false" aria-controls="drop">'+ico('gamepad',20)+'Jogar '+ico('down',15)+'</button></nav><div class="tools">'+btn('buscar','Buscar','search')+
  '<a class="ico marked '+(current==='salvos'?'active':'')+'" href="#salvos" title="Salvos" aria-label="Salvos">'+ico('mark')+(saved.size?'<b></b>':'')+'</a>'+
  btn('tema',light?'Usar tema escuro':'Usar tema claro',light?'moon':'sun','theme')+
  btn('menu','Abrir menu','menu','hamb')+'</div><div id="drop" hidden></div></div>'
  const mobile=topbar.querySelector('.hamb')
  mobile.setAttribute('aria-controls','drop')
  mobile.setAttribute('aria-expanded','false')
  $('#footer').innerHTML='<div class="wrap foot">'+signatureLogo(light)+'<div class="footer-links">'+(recife?.footer||'')+'<a href="'+authorInfo.link+'">O editor</a><button data-action="creditos">Créditos</button></div></div>'
}
function drop(kind){
 const el=$('#drop')
 if(menuOpen===kind||!kind){el.hidden=true;menuOpen='';topbar.querySelectorAll('[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'));return}
 topbar.querySelectorAll('[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'))
 menuOpen=kind;el.hidden=false;el.className=kind
 const trigger=topbar.querySelector('[data-action="'+kind+'"]')
 trigger.setAttribute('aria-expanded','true')
 const games='<strong>Jogar</strong><div class="play-options">'+playLinks()+'</div>'
 const local=recife?'<strong>IA no Recife</strong>'+recife.links:''
 if(kind==='menu'){
  el.innerHTML='<div class="mobnav"><a href="#inicio">Início</a><a href="#noticias">Notícias</a>'+docNav(true)+'<a href="#radar">No radar</a><a href="#salvos">Salvos</a><button data-action="tema">Trocar tema</button></div>'+local+games+'<strong>Editorias</strong><div>'+categories()+'</div>'
 }else if(kind==='recife')el.innerHTML=recife.links
 else if(kind==='jogar')el.innerHTML='<div class="play-options">'+playLinks()+'</div>'
 else el.innerHTML='<div>'+categories()+'</div>'
 el.style.left=kind==='menu'?'':Math.max(0,Math.min(trigger.offsetLeft-10,topbar.querySelector('.bar').clientWidth-el.offsetWidth))+'px'
 el.scrollTop=0
 el.querySelector('a')?.focus({preventScroll:true})
}
const shots=[
 ['https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4231510/9d5ec72ea8f8c422c6bb0b5c4d748355d171ebb9/page_bg_raw.jpg','Homer comemora de braços erguidos'],
 ['https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-001.webp','Homer e o carro da família em frente à garagem'],
 ['https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-002.webp','A casa dos Simpsons na Evergreen Terrace'],
 ['https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-003.webp','A sala de estar da família Simpson'],
 ['https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-004.webp','Homer se prepara para sair de carro']]
const headlineText=text=>esc(text).replace(/PS Plus|Digital Deluxe|Hit &amp; Run/g,part=>'<span class="game-name">'+part+'</span>')
const storyURL=a=>a.page||'#materia/'+a.id
const catLink=a=>'<a href="#editoria/'+encodeURIComponent(a.category)+'" class="cat">'+esc(a.category)+'</a>'
const pic=a=>a.cover?'<img src="'+esc(a.cover)+'" alt="" loading="lazy">':'<div class="pattern"><span>'+esc(a.category)+'</span></div>'
function storyCard(a){
 return '<article class="storycard"><a class="thumb" aria-label="'+esc(a.title)+'" href="'+esc(storyURL(a))+'">'+pic(a)+'</a><div>'+catLink(a)+'<strong class="cardkicker">'+esc(a.kicker)+'</strong><h3><a href="'+esc(storyURL(a))+'">'+headlineText(a.title)+'</a></h3><p>'+esc(a.deck)+'</p>'+meta(a)+'</div>'+saveBtn(a.id)+'</article>'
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
 '<h1><a href="'+esc(storyURL(a))+'">'+headlineText(a.title)+'</a></h1>'+
 '<p>'+headlineText(a.deck)+'</p>'+
 '<div class="ctas"><a class="action primary" href="'+esc(storyURL(a))+'">'+ico('book',18)+'Ler notícia</a>'+
 (a.video?'<a class="action ghost" href="'+esc(a.video)+'"'+exterior+'>'+ico('play',17)+'Ver trailer</a>':'')+'</div></div>'+
 (isSim?'<div class="gallerybar">'+btn('prev','Imagem anterior','left')+'<button class="pages" data-action="fotos" aria-label="Abrir galeria de imagens">'+shots.map((x,i)=>'<i class="'+(i===currentCover?'now':'')+'"></i>').join('')+'</button>'+btn('next','Próxima imagem','right')+'</div>':'')+'</div></article>'
}
const curvaCoral={title:'Do link à primeira curva',url:'do-link-a-primeira-curva/',category:'Por dentro do jogo',tag:'Cobrinha Coral HTML CSS JavaScript celular navegador deslize placar'}
function studioGame(){
 return '<section class="wrap section studio-game" aria-label="Jogos do Studio">'+title('Jogos do Studio')+
 '<div class="game-grid">'+studioGames.map(g=>
  '<a href="'+g.url+'" aria-label="Jogar '+esc(g.title)+'" aria-describedby="'+g.id+'-desc">'+
  '<img src="'+g.image+'" alt="" width="1080" height="600" loading="lazy">'+
  '<div><span class="game-label">'+ico('gamepad',18)+esc(g.genre)+'</span><h3>'+esc(g.title)+'</h3>'+
  '<p id="'+g.id+'-desc">'+esc(g.description)+'</p><span class="action primary">'+ico('play',17)+'Jogar agora</span></div></a>'
 ).join('')+'</div><a class="ler-curva" href="'+curvaCoral.url+'">'+ico('book',20)+'<span>Por dentro da Cobrinha Coral <b>'+esc(curvaCoral.title)+'</b></span>'+ico('right',18)+'</a></section>'
}
function home(){
 const list=approved.filter(x=>x!==(headline||approved[0]))
 const updates=list.length?'<section class="wrap section latest">'+title('Últimas notícias','<a class="more" href="#noticias" aria-label="Ver todas as notícias">Ver todas '+ico('right',17)+'</a>')+
  '<div class="news-grid">'+list.map(storyCard).join('')+'</div></section>':''
 const links='<section class="wrap section">'+title('No radar · links externos','<a class="more" href="#radar" aria-label="Ver todos os links externos">'+ico('grid',16)+'Ver todos</a>')+radar()+'</section>'
 return '<div class="wrap front-lead">'+hero(headline||approved[0])+docHome+'</div>'+updates+studioGame()+links
}
function empty(t,d,url,button){
 return '<div class="empty"><h2>'+esc(t)+'</h2><p>'+esc(d)+'</p>'+(url?'<a class="action primary" href="#'+url+'">'+esc(button)+'</a>':'')+'</div>'
}
function collection(){
 const r=route(),isR=r==='radar',isS=r==='salvos',isE=r==='editoria'
 const t=isR?'No radar':isS?'Salvos':isE?arg():'Notícias'
 const results=approved.filter(a=>isS?saved.has(a.id):isE?a.category===arg():true)
 const rs=data.radar.filter(a=>isS?saved.has(radarKey(a)):isR&&(filter==='Tudo'||filter===a.tag))
 const opts=(isR?['Tudo',...data.radar.map(r=>r.tag)]:['Todas',...visibleCategories()]).map((label,i)=>isR?'<button data-action="filtro:'+i+'" class="'+(label===filter?'active':'')+'">'+label+'</button>':'<a '+((isE?label===t:i===0)?'class="active" aria-current="page"':'')+' href="#'+(i===0?'noticias':'editoria/'+encodeURIComponent(label))+'">'+label+'</a>').join('')
 return '<section class="wrap inner"><div class="crumb"><a href="#inicio">Início</a>'+ico('right',14)+esc(t)+'</div><h1>'+esc(t)+'</h1>'+
 (isR?'<p class="intro">Seleção de links externos das editoras e dos estúdios.</p>':'')+
 (!isS?'<div class="filters">'+opts+'</div>':'')+
 (isR?radar(rs):results.map(storyCard).join('')+(isS&&rs.length?radar(rs):'')+
 (!results.length&&(!isS||!rs.length)?(isS?empty('Sua lista está vazia','Use o marcador de uma notícia ou de um link para salvá-lo neste navegador.','inicio','Explorar a capa'):empty('Ainda não há notícias nesta seção.','Confira as últimas publicações do Studio.','noticias','Ver todas as notícias')):''))+'</section>'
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
 const grid=main.querySelector('.article-grid')
 index.open=matchMedia('(min-width: 941px)').matches
 grid.prepend(index)
}
function jumpToTopic(i){
 const title=main.querySelectorAll('.story .prose > h2,.story .comparison > h2')[i]
 if(!title)return
 title.tabIndex=-1
 title.focus({preventScroll:true})
 title.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})
}
function continueReading(a){
 const next=a.nextPage&&approved.find(x=>x.page===a.nextPage&&x.id!==a.id)
 const choice=next&&a.connection
   ? '<a class="continue-link" href="'+esc(storyURL(next))+'">'+pic(next)+
     '<span><strong>'+headlineText(next.title)+'</strong><span class="connection">'+esc(a.connection)+'</span></span>'+ico('right',23)+'</a>'
   : '<a class="all-news" href="#noticias" aria-label="Ver todas as notícias">Ver todas as notícias '+ico('right',17)+'</a>'
 return '<section class="continue-studio">'+title('Continue no Studio')+choice+'</section>'
}
function article(a){
 if(!a)return empty('Edição não disponível','Acesse as notícias disponíveis na capa.','inicio','Ir para a capa')
 const isSim=a.id==='00'
 return '<article class="wrap story"><div class="crumb"><a href="#inicio">Início</a>'+ico('right',14)+'<a href="#noticias">Notícias</a>'+ico('right',14)+esc(a.category)+'</div>'+
 '<header><span class="eyebrow">'+esc(a.kicker)+'</span><h1>'+headlineText(a.title)+'</h1><p>'+headlineText(a.deck)+'</p>'+
 authorLine(a)+'</header>'+
 (a.cover?'<figure class="story-image'+(a.cover===poeCover?' poe-cover':'')+'"><img src="'+esc(isSim&&a.cover===shots[0][0]?'https://blog.activision.com/content/dam/atvi/activision/atvi-touchui/blog/simpsons/hitandrun/simpsons-hit-and-run-announce/SIMPSONSHR-ANNOUNCE-001.webp':a.cover)+'" alt="'+esc(a.caption||a.title)+'">'+(isSim?'<button data-action="fotos" class="action ghost">'+ico('gallery',17)+'Galeria</button>':'')+'</figure><small>'+(a.caption?esc(a.caption)+' · ':'')+esc(a.credit)+'</small>':'')+
 '<div class="article-grid"><div class="prose">'+reading(a)+(isSim?comparison():'')+
 '<div class="article-bottom">'+catLink(a)+'<button class="action outline" data-action="salvar:'+a.id+'">'+ico('mark',17)+(saved.has(a.id)?'Remover dos salvos':'Salvar matéria')+'</button></div>'+continueReading(a)+authorEnd()+'</div></div>'+
 '<aside class="news-sources">'+title('No radar · links externos')+'<div class="sources-list">'+data.radar.slice(0,3).map(r=>'<a class="side" href="'+esc(r.url)+'"'+exterior+'><img alt="" src="'+esc(r.image)+'"><span>'+esc(r.title)+'<small>'+esc(r.source)+' '+ico('link',12)+'</small></span></a>').join('')+'</div></aside></article>'
}
function showModal(name,html,cls=''){
 popup.className=cls
 popup.innerHTML='<div class="modalhead"><h2>'+esc(name)+'</h2>'+btn('fechar','Fechar janela','close')+'</div>'+html
 if(!popup.open)popup.showModal()
}
function photos(){
 showModal('The Simpsons: Hit & Run','<div class="photobox"><img src="'+shots[currentCover][0]+'" alt="'+esc(shots[currentCover][1])+'">'+btn('prev','Imagem anterior','left')+btn('next','Próxima imagem','right')+'</div><div class="legend"><span>'+esc(shots[currentCover][1])+'</span><span>'+(currentCover+1)+' / '+shots.length+'</span></div><small>Divulgação / Activision</small>','photos')
}
// Tokens inteiros para termos curtos (IA, PS), prefixos para digitação progressiva.
function palavrasBusca(value){
 const parts=txt(value).replace(/\b(demonstracoes|demonstracao|demos)\b/g,'demo').match(/[a-z0-9]+/g)||[]
 const palavras=parts.filter(w=>!['o','a','as','os','um','uma','da','das','de','do','dos','em','no','na','nos','nas','e','para','por'].includes(w))
 return [...new Set(palavras.length?palavras:parts)]
}
function encontrar(itens,term){
 if(!term)return itens
 const q=palavrasBusca(term)
 if(!q.length)return []
 const hits=(k,w)=>w.length>2?k.startsWith(w):k===w
 const found=[]
 for(const item of itens){
  const head=palavrasBusca(item.title)
  const extra=palavrasBusca([item.description,item.tag,item.category,item.platforms,item.deck,item.body].join(' '))
  if(!q.every(w=>head.some(k=>hits(k,w))||extra.some(k=>hits(k,w))))continue
  let score=q.reduce((n,w)=>n+(head.includes(w)?10:head.some(k=>hits(k,w))?6:0),0)
  if(txt(item.title)===term)score+=30
  if(item.encontro)score+=2
  const completa=q.every(w=>head.includes(w)||extra.includes(w))
  found.push({item,score,completa})
 }
 // Se o nome foi digitado por inteiro, “Ace Combat” não deve casar com “acesso” e “combate”.
 const precisos=q.length>1 && found.some(hit=>hit.completa)
 return found.filter(hit=>!precisos||hit.completa).sort((a,b)=>b.score-a.score).map(hit=>hit.item)
}

function searchPage(){
 showModal('Buscar no portal',
  '<div class="searchbox">'+ico('search')+
  '<button type="button" class="limpar" hidden aria-label="Limpar busca">'+ico('close',17)+'</button>'+
  '<input autofocus type="search" maxlength="120" autocomplete="off" placeholder="Buscar" aria-label="Palavras da busca" aria-controls="resultados"></div>'+
  '<div class="resumo-busca" aria-live="polite" aria-atomic="true"></div><div id="resultados" class="matches"></div>','search')
 const f=$('.searchbox input'),clear=$('.limpar'),results=$('.matches'),summary=$('.resumo-busca')
 const catalog=[...approved,...studioGames,curvaCoral,docIssue,...data.radar]
 let events=[],loading=!!recife,failed=false
 const row=a=>{
   if(a.encontro)return '<a class="evento-busca" href="'+esc(a.url)+'"><span>'+ico('calendar',16)+'Agenda · '+esc(a.data)+'</span>'+esc(a.title)+'<small>'+esc(a.local)+'</small></a>'
   if(recife?.entries.includes(a))return '<a href="'+esc(a.url)+'"><span>'+esc(a.category)+'</span>'+esc(a.title)+'</a>'
   if(a===docIssue||a===curvaCoral)return '<a href="'+a.url+'"><span>'+esc(a.category)+'</span>'+esc(a.title)+'</a>'
   if(studioGames.includes(a))return '<a href="'+a.url+'"><span>'+ico('gamepad',16)+' Jogar</span>'+esc(a.title)+'</a>'
   return '<a '+(a.id?'href="'+esc(storyURL(a))+'"':'href="'+esc(a.url)+'"'+exterior)+'><span>'+(a.id?esc(a.category):esc(a.source)+' '+ico('link',12))+'</span>'+esc(a.title)+'</a>'
 }
 function change(){
  const t=txt(f.value)
  const items=t?encontrar(events.filter(a=>a.fim>Date.now()).concat(catalog),t):catalog
  if(recife && t)items.unshift(...recife.search(t))
  clear.hidden=!f.value
  const n=items.length, count=n===1?'1 resultado':n+' resultados'
  summary.textContent=!t?'Notícias, jogos, instituições e encontros':loading?'Consultando a agenda…':failed?count+' · Agenda indisponível no momento':n?count:'Nenhum resultado'
  const active=results.contains(document.activeElement)?document.activeElement.getAttribute('href'):null
  if(!active)results.scrollTop=0
  if(n)results.innerHTML=items.map(row).join('')
  else if(loading)results.replaceChildren()
  else {
   const terms=palavrasBusca(t)
   const shorter=terms.filter(w=>w!=='demo')
   const short=(shorter.length<terms.length?shorter:terms.slice(0,-1)).join(' ')
   const suggestion=short && short!==t && encontrar(catalog,short).length
   results.innerHTML='<p>Tente usar menos palavras ou confira a grafia.</p>'+
     (suggestion?'<button class="action outline sugestao" type="button">Buscar “'+esc(short)+'”</button>':'')+
     (recife?recife.links:'')
   const suggest=results.querySelector('.sugestao')
   if(suggest)suggest.onclick=()=>{f.value=short;f.focus();change()}
  }
  if(active)Array.from(results.querySelectorAll('a')).find(a=>a.getAttribute('href')===active)?.focus({preventScroll:true})
 }
 f.oninput=change
 clear.onclick=()=>{f.value='';f.focus();change()}
 change();f.focus()
 if(recife)recife.encontros().then(list=>{events=list}).catch(()=>{failed=true}).finally(()=>{
   loading=false
   if(popup.open && f.isConnected && f.value)change()
 })
}

function move(step){
 currentCover=(currentCover+step+shots.length)%shots.length
 if($('.hero'))$('.hero').outerHTML=hero(headline||approved[0])
 if(popup.open)photos()
}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]')
 if(e.target.closest('.skip')){e.preventDefault();main.focus();return}
 if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeBox();return}
 const [key,val]=(b?.dataset.action||'').split(':')
 if(menuOpen&&!['menu','editorias','jogar','recife'].includes(key))drop('')
 if(e.target.closest('a[href^="#"]')&&popup.open)closeBox()
 if(!key)return
 switch(key){
 case 'buscar':searchPage();break
 case 'fechar':closeBox();break
 case 'tema':{
 const t=document.documentElement.dataset.theme==='escuro'?'claro':'escuro'
 localStorage.setItem('replay:tema',t);document.documentElement.dataset.theme=t;temaDaJogada();menu();break}
 case 'jogar':case 'menu':case 'editorias':case 'recife':drop(key);break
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
document.addEventListener('focusin',e=>{
 if(menuOpen&&!e.target.closest('#drop,[data-action="'+menuOpen+'"]'))drop('')
})
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return
 if(e.key==='Escape'&&menuOpen){const trigger=topbar.querySelector('[data-action="'+menuOpen+'"]');drop('');trigger?.focus()}
 if(e.key==='/'&&!popup.open&&data){e.preventDefault();searchPage()}
 if((popup.open?popup.className==='photos':!!$('.gallerybar'))&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)
})
window.addEventListener('hashchange',e=>{
 if(atalhoAtual()&&main.querySelector('.story')){mostrarTopico();return}
 if(popup.open&&!closeBox()){history.replaceState(null,'',e.oldURL);return}
 window.scrollTo(0,0);filter='Tudo';currentCover=0;refresh()
})

window.addEventListener('popstate',()=>{if(!location.hash){filter='Tudo';currentCover=0;refresh()}})
refresh()