(() => {
  const $ = (q) => document.querySelector(q)
  const all = q => [...document.querySelectorAll(q)]
  if (window.self !== window.top) document.documentElement.classList.add('in-preview')
  const theme = $('.theme')
  function applyTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    theme.setAttribute('aria-pressed', String(dark))
  }
  try { applyTheme(localStorage.getItem('cw-theme') === 'dark') } catch { applyTheme(false) }
  theme.onclick = () => {
    applyTheme(theme.getAttribute('aria-pressed') !== 'true')
    try { localStorage.setItem('cw-theme',document.documentElement.dataset.theme) } catch {}
    for (const frame of all('.preview iframe')) {
      if (frame.src) frame.src = frame.src
    }
  }
  const chooser = $('.chooser')
  if (chooser) {
    document.addEventListener('click', event => { if (!chooser.contains(event.target)) chooser.open = false })
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && chooser.open) {chooser.open = false; chooser.querySelector('summary').focus()}
    })
  }
  const lang = $('.language')
  if (lang) {
    const preserveHash = () => {lang.hash = location.hash}
    preserveHash()
    window.addEventListener('hashchange',preserveHash)
  }
  const archive=$('.archive')
  if (archive) {
    const expand = $('.expand-all')
    expand.hidden=false
    const details = () => all('.project:not([hidden]) .project-detail')
    function syncExpand(){
      const showAll=details().every(d=>d.open) && (archive.hidden || archive.open)
      expand.textContent=showAll?expand.dataset.close:expand.dataset.open
    }
    expand.onclick = () => {
      const shouldOpen = expand.textContent===expand.dataset.open
      if(shouldOpen && !archive.hidden) archive.open=true
      details().forEach(d=>{d.open=shouldOpen})
      if(!shouldOpen && $('[data-filter="all"]').getAttribute('aria-pressed')==='true') archive.open=false
      syncExpand()
    }
    $('#projects').addEventListener('toggle',syncExpand,true)
    const onHash = () => {
      const target=document.getElementById(location.hash.slice(1))
      if(target && target.matches('.project')){
        if(target.hidden) $('[data-filter="all"]').click()
        if(archive.contains(target)) archive.open=true
        target.querySelector('.project-detail').open=true
        target.scrollIntoView()
      }
    }
    archive.open = false
    onHash()
    window.addEventListener('hashchange',onHash)
    all('[data-filter]').forEach(btn => btn.onclick = () => {
      all('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)))
      const group=btn.dataset.filter
      const rows=all('[data-group]')
      rows.forEach(el=>{el.hidden=group!=='all'&&el.dataset.group!==group})
      const count = rows.filter(el=>!el.hidden).length
      const extra = all('.archive [data-group]:not([hidden])').length
      $('.total').textContent = count + (document.documentElement.lang==='en' ? (count===1?' entry':' entries'):' 项')
      $('.count').textContent = extra
      archive.hidden = extra===0
      archive.open = true
      $('.project-list').hidden = count===extra
      syncExpand()
    })
    all('[data-role]').forEach(btn=>btn.onclick=()=>{
      all('[data-role]').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)))
      all('[data-kind]').forEach(row=>{row.hidden=btn.dataset.role!=='all'&&row.dataset.kind!==btn.dataset.role})
    })
    const copy=$('.copy'),text=copy.textContent
    let timer
    copy.onclick=async()=>{
      try {
        await navigator.clipboard.writeText(copy.dataset.email)
        copy.textContent=copy.dataset.ok
      }catch{
        const range=document.createRange()
        range.selectNodeContents($('footer .email'))
        const sel=window.getSelection()
        sel.removeAllRanges()
        sel.addRange(range)
        try {copy.textContent=document.execCommand('copy')?copy.dataset.ok:copy.dataset.fail}
        catch {copy.textContent=copy.dataset.fail}
      }
      clearTimeout(timer)
      timer=setTimeout(()=>{copy.textContent=text},2500)
    }
  }
  const entries=all('#sections a').map(a=>[a,document.getElementById(a.hash.slice(1))])
  if(entries.length){
    const scroll=()=>{
      const active=entries.filter(([,s])=>s.getBoundingClientRect().top<160).sort((a,b)=>b[1].getBoundingClientRect().top-a[1].getBoundingClientRect().top)[0]||entries[0]
      entries.forEach(([a])=>a===active[0]?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
    }
    addEventListener('scroll',scroll,{passive:true})
    scroll()
  }
  if ($('.gallery')) {
    for (const frame of all('.preview iframe')){
      const resize=()=>{frame.style.transform='scale('+frame.parentElement.clientWidth/1220+')'}
      new ResizeObserver(resize).observe(frame.parentElement)
      resize()
    }
  }
})()
