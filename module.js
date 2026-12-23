/* Shared by the Ferry and KTM pages: theme, messages, dialogs, menus and the bar chart. */
const GS = (() => {
  const svg = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    upload: svg('<path d="M12 15V4M7 9l5-5 5 5M4 19h16"/>'),
    download: svg('<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>'),
    prev: svg('<path d="m15 18-6-6 6-6"/>'),
    next: svg('<path d="m9 18 6-6-6-6"/>'),
    back: svg('<path d="m15 18-6-6 6-6"/>'),
    bin: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    dots: svg('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'),
    print: svg('<path d="M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z"/>'),
  };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const $ = s => document.querySelector(s);

  /* Same light or dark choice as the main app, also while shown inside it. */
  (function followTheme(){
    const root = document.documentElement;
    let parentRoot = null;
    try{ if(window.parent !== window) parentRoot = window.parent.document.documentElement; }catch(e){ /* another site */ }
    const apply = () => {
      let mode = parentRoot && parentRoot.getAttribute('data-theme');
      if(!mode){ try{ mode = localStorage.getItem('gerbang_theme'); }catch(e){ /* storage blocked */ } }
      if(mode === 'dark' || mode === 'light') root.setAttribute('data-theme', mode); else root.removeAttribute('data-theme');
    };
    apply();
    if(parentRoot) new MutationObserver(apply).observe(parentRoot, { attributes:true, attributeFilter:['data-theme'] });
    window.addEventListener('storage', apply);
  })();
  if(/[?&]embed=1/.test(location.search)) document.body.classList.add('embed');

  function toast(msg, ms = 4200){
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    $('#toastHost').appendChild(t);
    setTimeout(() => t.remove(), ms);
  }

  /* ---------- Dialogs ---------- */
  let opener = null;
  function openDialog(html, wide){
    if(!$('#modalHost .modal')) opener = document.activeElement;
    $('#modalHost').innerHTML = `<div class="modal-backdrop active"><div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true" tabindex="-1">${html}</div></div>`;
    const box = $('#modalHost .modal');
    box.querySelectorAll('[data-close]').forEach(b => b.onclick = closeDialog);
    $('#modalHost .modal-backdrop').onmousedown = e => { if(e.target === e.currentTarget) closeDialog(); };
    const first = box.querySelector('input:not([type=checkbox]),select,.modal-actions button');
    (first && !(matchMedia('(pointer:coarse)').matches && first.matches('input,select')) ? first : box).focus();
    return box;
  }
  function closeDialog(){
    $('#modalHost').innerHTML = '';
    if(opener && opener.isConnected) opener.focus();
    opener = null;
  }
  function confirmBox(o){
    return new Promise(done => {
      const box = openDialog(`<h3>${esc(o.title)}</h3><span class="sub">${esc(o.text)}</span>
        <div class="modal-actions"><button type="button" class="btn" id="cfNo">Cancel</button><button type="button" class="btn ${o.danger ? 'btn-danger btn-fill' : 'btn-primary'}" id="cfYes">${esc(o.ok)}</button></div>`);
      const end = v => { closeDialog(); done(v); };
      box.querySelector('#cfNo').onclick = () => end(false);
      box.querySelector('#cfYes').onclick = () => end(true);
    });
  }

  /* ---------- Menus ---------- */
  function closeMenus(refocus){
    document.querySelectorAll('.menu-wrap.open').forEach(w => {
      w.classList.remove('open');
      const b = w.querySelector('[data-menu-btn]');
      b.setAttribute('aria-expanded', 'false');
      if(refocus) b.focus();
    });
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-menu-btn]'), wasOpen = btn && btn.closest('.menu-wrap').classList.contains('open');
    if(!e.target.closest('.menu label')) closeMenus();
    if(!btn || wasOpen) return;
    const wrap = btn.closest('.menu-wrap'), menu = wrap.querySelector('.menu'), b = btn.getBoundingClientRect();
    wrap.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    menu.style.top = b.bottom + 6 + 'px';
    menu.style.left = Math.max(12, Math.min(innerWidth - menu.offsetWidth - 12, b.right - menu.offsetWidth)) + 'px';
    const first = menu.querySelector('button,input'); if(first) first.focus();
  });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape'){
      if(document.querySelector('.menu-wrap.open')) closeMenus(true);
      else if($('#modalHost .modal')) closeDialog();
    }
    if(e.key === 'Tab' && $('#modalHost .modal')){
      const f = [...document.querySelectorAll('#modalHost :is(button,input,select,textarea,a[href])')].filter(x => !x.disabled && x.offsetParent);
      const i = f.indexOf(document.activeElement);
      if(f.length && (e.shiftKey ? i <= 0 : i === f.length - 1)){ e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  });
  addEventListener('scroll', () => closeMenus(), { passive:true });

  /* ---------- Dates as people read them ---------- */
  const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const parts = iso => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d, w:new Date(Date.UTC(y, m - 1, d)).getUTCDay() }; };
  const dLong = iso => { const p = parts(iso); return `${DAYS[p.w]} ${p.d} ${MONTHS[p.m - 1]} ${p.y}`; };
  const dShort = iso => { const p = parts(iso); return `${p.d} ${MONTHS[p.m - 1].slice(0, 3)} ${p.y}`; };
  const dRow = iso => { const p = parts(iso); return `${DAYS[p.w].slice(0, 3)} ${p.d} ${MONTHS[p.m - 1].slice(0, 3)}`; };
  const dRange = (a, b) => {
    if(a === b) return dShort(a);
    const p = parts(a), q = parts(b), mon = x => MONTHS[x.m - 1].slice(0, 3);
    return `${p.d}${p.m !== q.m || p.y !== q.y ? ' ' + mon(p) : ''}${p.y !== q.y ? ' ' + p.y : ''} to ${dShort(b)}`;
  };

  /* ---------- Money ---------- */
  const num = n => (Math.abs(n) || 0).toLocaleString('en-MY', { minimumFractionDigits:2, maximumFractionDigits:2 });
  const money = n => (n < 0 ? '−' : '') + num(n);
  // Sales − charges = payout, written as a sum. The first item has no sign; `total` comes last.
  function stripHtml(items, total){
    return `<div class="payout-wrap"><dl class="payout">${items.map((x, i) => {
      const sign = x.sign || '−';
      return `${i ? `<span class="op" aria-hidden="true">${sign}</span>` : ''}<div><dt>${esc(x.label)}</dt><dd>${i ? `<span class="sgn">${sign}</span>` : ''}RM ${num(x.value)}</dd></div>`;
    }).join('')}<span class="op" aria-hidden="true">=</span><div class="net"><dt>${esc(total.label)}</dt><dd>${total.value < 0 ? '−' : ''}RM ${num(total.value)}</dd></div></dl></div>`;
  }

  /* ---------- Bars ----------
     items: [{ day, value }]. With `selected` the other days are dimmed. */
  function barsHtml(items, o = {}){
    const max = Math.max(0, ...items.map(x => x.value));
    const step = 10 ** Math.floor(Math.log10(max || 1));
    const top = [1, 2, 4, 5, 6, 8, 10].map(m => m * step).find(v => v >= max) || step * 10;
    const tick = v => v >= 1000 ? (v / 1000).toLocaleString('en-MY', { maximumFractionDigits:1 }) + 'k' : String(v);
    const every = Math.ceil(items.length / (innerWidth < 700 ? 7 : 16));
    return `<div class="bars" role="group" aria-label="${esc(o.label || '')}">
      <div class="bars-y" aria-hidden="true"><span>${tick(top)}</span><span>${tick(top / 2)}</span><span>0</span></div>
      <div class="bars-plot${o.selected ? ' pick' : ''}">${items.map((x, i) => {
        const on = x.day === o.selected, first = i === 0 || x.day.endsWith('-01'), show = on || (items.length - 1 - i) % every === 0;
        return `<button type="button" data-day="${x.day}" data-v="${money(x.value)}" aria-pressed="${on}" aria-label="${dLong(x.day)}, RM ${money(x.value)}" style="--h:${(Math.max(0, x.value) / top * 100).toFixed(2)}%"><i></i>${show ? `<span aria-hidden="true">${first ? dShort(x.day).replace(/ \d{4}$/, '') : +x.day.slice(8)}</span>` : ''}</button>`;
      }).join('')}</div></div>`;
  }
  function wireBars(onPick){
    const box = $('.bars'); if(!box) return;
    let tip = null;
    const hide = () => { if(tip){ tip.remove(); tip = null; } };
    box.querySelectorAll('[data-day]').forEach(b => {
      const show = () => {
        hide();
        tip = document.createElement('div'); tip.className = 'chart-tip';
        tip.innerHTML = `${dLong(b.dataset.day)}<br><b>RM ${b.dataset.v}</b>`;
        box.appendChild(tip);
        const r = b.getBoundingClientRect(), p = box.getBoundingClientRect(), i = b.querySelector('i').getBoundingClientRect();
        tip.style.left = Math.max(0, Math.min(p.width - tip.offsetWidth, r.left - p.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
        tip.style.top = i.top - p.top - tip.offsetHeight - 8 + 'px';
      };
      b.onmouseenter = b.onfocus = show;
      b.onmouseleave = b.onblur = hide;
      b.onclick = () => onPick(b.dataset.day);
    });
  }

  /* A4 sheets shrink to fit a phone on screen. Printing is always full size. */
  const fitSheets = () => {
    const h = $('#invoiceHost'); if(!h || !h.clientWidth) return;
    const pad = parseFloat(getComputedStyle(h).paddingLeft) * 2;
    h.style.setProperty('--sheet-zoom', Math.min(1, (h.clientWidth - pad) / (210 / 25.4 * 96)).toFixed(4));
  };
  addEventListener('resize', fitSheets);

  // On a phone the tabs scroll sideways: keep the current one in view.
  function markTab(page){
    const nav = $('#nav');
    nav.querySelectorAll('button').forEach(b => {
      if(b.dataset.p !== page){ b.removeAttribute('aria-current'); return; }
      b.setAttribute('aria-current', 'page');
      nav.scrollLeft = b.offsetLeft - nav.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2;
    });
  }

  return { markTab, ICONS, toast, openDialog, closeDialog, confirmBox, dLong, dShort, dRow, dRange, money, stripHtml, barsHtml, wireBars, fitSheets };
})();
