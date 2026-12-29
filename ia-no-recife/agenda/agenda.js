(() => {
  'use strict'
  const el = id => document.getElementById(id)
  const file = location.protocol === 'file:'
  const guideLink = el('ag-link')
  const currentMonth = () => new URL(location.href).searchParams.get('mes') || ''
  const withMonth = (path, month) => month ? path + '?mes=' + encodeURIComponent(month) : path
  const root = document.documentElement

  // Ao voltar pelo guia, o atalho reabre o mesmo mês, sem gravar o histórico de navegação.
  if (guideLink) {
    const month = currentMonth()
    guideLink.href = withMonth(file ? 'agenda/index.html' : 'agenda/', /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : '')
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
    const month = select.value
    let total = 0
    let visible = 0
    const available = new Set()
    for (const row of rows) {
      const months = row.dataset.meses.split(' ')
      const ended = now >= Date.parse(row.dataset.fim)
      for (const dia of row.querySelectorAll('[data-ate]')) dia.hidden = now >= Date.parse(dia.dataset.ate)
      if (!ended) {
        total++
        months.forEach(m => available.add(m))
      }
      row.hidden = ended || !!month && !months.includes(month)
      if (!row.hidden) visible++
    }
    for (const state of states) updatePeriod(state, now)
    for (const option of options) {
      option.hidden = !available.has(option.value) && option.value !== month
    }
    for (const a of back) a.href = withMonth(file ? '../index.html' : '../', total ? month : '')
    el('controls').hidden = !total
    el('list').hidden = !visible
    const count = visible === 1 ? '1 encontro' : visible + ' encontros'
    if (el('count').textContent !== count) el('count').textContent = count
    el('empty').hidden = !!visible
    el('reset').hidden = !total
    el('explain').textContent = total ? 'Não há encontros previstos para o mês escolhido.'
      : 'Consulte as organizações do guia enquanto aguardamos novas datas.'
  }
  function restore() {
    const month = currentMonth()
    select.value = options.some(o => o.value === month) ? month : ''
    show()
  }
  function change() {
    const url = new URL(location.href)
    if (select.value) url.searchParams.set('mes', select.value)
    else url.searchParams.delete('mes')
    try { history.replaceState(null, '', url) } catch {}
    show()
  }
  select.addEventListener('change', change)
  el('reset').addEventListener('click', () => {
    select.value = ''
    change()
    select.focus()
  })
  window.addEventListener('pageshow', restore)
  window.addEventListener('popstate', restore)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) show() })
  setInterval(show, 30000)
  restore()
})()
