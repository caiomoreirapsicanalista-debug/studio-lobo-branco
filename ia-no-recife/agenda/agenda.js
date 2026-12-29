(() => {
  'use strict'
  const el = id => document.getElementById(id)
  const file = location.protocol === 'file:'
  const guideLink = el('ag-link')
  const currentMonth = () => new URL(location.href).searchParams.get('mes') || ''
  const currentDay = () => new URL(location.href).searchParams.get('dia') || ''
  const validDay = d => /^[1-7]$/.test(d) ? d : ''
  function filteredPath(path,month,day) {
    const params = new URLSearchParams()
    if (month) params.set('mes', month)
    if (day) params.set('dia', day)
    return path + (params.size ? '?' + params : '')
  }
  const root = document.documentElement

  // Ao voltar pelo guia, o atalho reabre o mesmo mês, sem gravar o histórico de navegação.
  if (guideLink) {
    const month = currentMonth()
    if (file) guideLink.href = 'agenda/index.html'
    const day = validDay(currentDay())
    const validMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(month)
    if (validMonth || day) {
      for (const link of document.querySelectorAll('li a[href], #ag-link')) {
        const url = new URL(link.href)
        if (link !== guideLink && !/^[a-z-]+\.html$/.test(link.getAttribute('href').split(/[?#]/)[0])) continue
        if (validMonth) url.searchParams.set('mes', month)
        if (day) url.searchParams.set('dia', day)
        link.href = url.href
      }
    }
    if (file) document.querySelector('header a').href = '../index.html'
    return
  }
  if (file) document.querySelector('.home').href = '../../index.html'
  const theme = el('tema')
  function syncTheme() {
    theme.setAttribute('aria-label', root.classList.contains('claro') ? 'Usar tema escuro' : 'Usar tema claro')
  }
  theme.hidden = false
  syncTheme()
  theme.addEventListener('click', () => {
    root.dataset.theme = root.classList.toggle('claro') ? 'claro' : 'escuro'
    try { localStorage.setItem('replay:tema', root.dataset.theme) } catch {}
    syncTheme()
  })

  const select = el('period')
  const weekday = el('weekday')
  // Datas locais já vêm com o fuso do Recife. O dia civil é independente do fuso do visitante.
  const dayOf = s => String(new Date(s.slice(0,10)+'T00:00:00Z').getUTCDay() || 7)
  function includesDay(row,day,month,now) {
    // Uma matrícula pode incluir aulas em dias não consecutivos.
    const sessions = row.querySelectorAll('.turmas time:not([data-ate])')
    if (sessions.length) return Array.from(sessions).some(t => dayOf(t.dateTime)===day)
    const starts = row.dataset.inicio.slice(0,10)
    const ends = new Date(Date.parse(row.dataset.fim)-3*3600000-1).toISOString().slice(0,10)
    const today = new Date(now-3*3600000).toISOString().slice(0,10)
    const first = [starts,today,month && month+'-01'].sort().at(-1)
    const offset = (Number(day)-Number(dayOf(first))+7)%7
    const next = new Date(Date.parse(first+'T00:00:00Z')+offset*86400000).toISOString().slice(0,10)
    return next <= ends && (!month || next.startsWith(month))
  }
  const rows = Array.from(el('list').children)
  const back = document.querySelectorAll('.agenda .back')
  const options = Array.from(select.options).slice(1)
  const states = Array.from(document.querySelectorAll('.act[data-limite]'), node => ({
    node, original: node.querySelector('.periodo').textContent
  }))

  function updatePeriod({node, original}, now) {
    const d = node.dataset
    const started = now >= Date.parse(d.inicio)
    const expired = now >= Date.parse(d.limite)
    const period = node.querySelector('.periodo')
    period.textContent = expired ? 'Prazo previsto encerrado em ' + d.ultimo + '.'
      : started ? 'Prazo previsto até ' + d.ultimo + '.' : original

    // Uma ficha com fontes divergentes só permite consultar o calendário.
    const active = started && !expired && d.inscricao
    const link = node.querySelector('a')
    link.href = active ? d.inscricao : link.dataset.calendario
    link.querySelector('span').textContent = active ? d.acao : 'Ver calendário'
  }
  function show() {
    const now = Date.now()
    let total = 0
    let visible = 0
    const available = new Set()
    for (const row of rows) {
      const months = row.dataset.meses.split(' ')
      const ended = now >= Date.parse(row.dataset.fim)
      for (const dia of row.querySelectorAll('[data-ate]')) {
        dia.hidden = now >= Date.parse(dia.dataset.ate) || (!!weekday.value && dayOf(dia.dateTime)!==weekday.value)
      }
      if (!ended) {
        total++
        months.forEach(m => available.add(m))
      }
    }
    for (const state of states) updatePeriod(state, now)
    for (const option of options) {
      option.hidden = !available.has(option.value)
    }
    if (select.value && !available.has(select.value)) {
      select.value = ''
      syncAddress()
    }
    const month = select.value
    for (const row of rows) {
      const matches = !weekday.value || (row.querySelector('[data-ate]')
        ? !!row.querySelector('[data-ate]:not([hidden])') : includesDay(row,weekday.value,month,now))
      row.hidden = !matches || now >= Date.parse(row.dataset.fim) || !!month && !row.dataset.meses.split(' ').includes(month)
      if (!row.hidden) visible++
    }
    for (const a of back) a.href = filteredPath(file ? '../index.html' : '../', total ? month : '', total ? weekday.value : '')
    el('controls').hidden = !total
    el('list').hidden = !visible
    const count = visible === 1 ? '1 encontro' : visible + ' encontros'
    if (el('count').textContent !== count) el('count').textContent = count
    el('empty').hidden = !!visible
    el('reset').hidden = !total || (!month && !weekday.value)
    el('explain').textContent = total ? 'Tente outro mês ou dia da semana.'
      : 'Consulte as organizações do guia enquanto aguardamos novas datas.'
  }
  function syncAddress(clearHash = false) {
    const url = new URL(location.href)
    if (select.value) url.searchParams.set('mes', select.value)
    else url.searchParams.delete('mes')
    if (weekday.value) url.searchParams.set('dia', weekday.value)
    else url.searchParams.delete('dia')
    if (clearHash) url.hash = ''
    if (location.href === url.href) return
    try { history.replaceState(null, '', url) } catch {}
  }
  function restore() {
    const month = currentMonth()
    select.value = options.some(o => o.value === month) ? month : ''
    weekday.value = validDay(currentDay())
    show()
    syncAddress()
  }
  function arrive() {
    restore()
    let id
    try { id = decodeURIComponent(location.hash.slice(1)) } catch { return }
    const row = rows.find(item => item.id === id && !item.hidden)
    if (!row) return
    requestAnimationFrame(() => {
      if (row.hidden) return
      const title = row.querySelector('h2')
      title.tabIndex = -1
      title.focus({ preventScroll: true })
      row.scrollIntoView({ block: 'start' })
    })
  }
  function change() {
    show()
    syncAddress(true)
  }
  select.addEventListener('change', change)
  weekday.addEventListener('change', change)
  el('reset').addEventListener('click', () => {
    select.value = ''
    weekday.value = ''
    change()
    select.focus()
  })
  window.addEventListener('pageshow', event => event.persisted ? restore() : arrive())
  window.addEventListener('popstate', arrive)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) show() })
  setInterval(show, 30000)
  restore()
})()
