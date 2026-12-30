const $ = s => document.querySelector(s);
const T = window.TC;
const KEY_NAME = 'gn-admin-key';
const store = {
  get() { try { return sessionStorage.getItem(KEY_NAME) || localStorage.getItem(KEY_NAME) || ''; } catch { return ''; } },
  set(k, remember) { try { sessionStorage.setItem(KEY_NAME, k); if (remember) localStorage.setItem(KEY_NAME, k); } catch {} },
  clear() { try { sessionStorage.removeItem(KEY_NAME); localStorage.removeItem(KEY_NAME); } catch {} }
};
let sheetUrl = '', key = '', guests = [], event = {}, editing = '', textsDirty = false, me = { name: '', owner: true }, organizers = [];
const status = t => { $('#status').textContent = t; };
const configReady = fetch('./event.json', { cache: 'no-store' }).then(r => r.json()).then(d => { sheetUrl = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(d.sheetUrl || '') ? d.sheetUrl : ''; }).catch(() => {});

let toastTimer;
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2600); }

async function api(body) {
  await configReady;
  if (!sheetUrl) throw Error('A Google Táblázat még nincs bekötve (event.json → sheetUrl).');
  let data;
  try {
    const res = await fetch(sheetUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, key }), signal: AbortSignal.timeout(30000) });
    data = await res.json();
  } catch { throw Error('Hálózati hiba. Próbáld újra.'); }
  if (!data.ok) {
    if (data.error === 'unauthorized') { logout('Hibás admin kulcs.'); throw Error('Hibás admin kulcs.'); }
    throw Error({ busy: 'A táblázat épp foglalt. Próbáld újra pár másodperc múlva.', not_found: 'Ez a vendég már nincs a listán. Frissítsd az oldalt.', forbidden: 'Ezt a meghívót nem te hoztad létre, ezért nem módosíthatod.', bad_request: 'Hiányzó vagy hibás adat.' }[data.error] || 'A művelet nem sikerült.');
  }
  return data;
}

async function load() {
  status('Betöltés…');
  try {
    const data = await api({ action: 'list' });
    guests = data.guests.map(g => ({ ...g, createdT: Date.parse(g.created) || 0 })).sort((a, b) => a.createdT - b.createdT);
    event = data.event;
    me = data.me || { name: '', owner: true };
    organizers = data.organizers || [];
    $('#whoami').textContent = me.name ? `Belépve: ${me.name} · ${me.owner ? 'főszervező' : 'társszervező'}` : '';
    $('#whoami').hidden = !me.name;
    renderOrganizers();
    if (!textsDirty) { T.set(data.texts || {}); renderTexts(); }
    if (data.sheetUrl) { $('#sheet-link').href = data.sheetUrl; $('#sheet-link').hidden = false; }
    $('#login').hidden = true; $('#app').hidden = false;
    status('');
    fillEvent();
    render();
    return true;
  } catch (err) { status(err.message); return false; }
}

/* ---------- linkek és másolás ---------- */
const inviteUrl = g => new URL('./?m=' + encodeURIComponent(g.token), location.href).href;
const fmtWhen = () => event.start ? new Intl.DateTimeFormat('hu-HU', { timeZone: 'Europe/Budapest', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(event.start)) : 'hamarosan';
const inviteMessage = g => T.get('admin.message', { 'név': g.name, 'időpont': fmtWhen(), link: inviteUrl(g) });
const openUrl = () => new URL('./', location.href).href;
$('#open-url').textContent = openUrl();
$('#open-copy-link').addEventListener('click', () => copy(openUrl(), 'A közös meghívó link a vágólapon.'));
$('#open-copy-msg').addEventListener('click', () => copy(T.get('admin.message.open', { 'időpont': fmtWhen(), link: openUrl() }), 'A közös meghívó üzenet a vágólapon.'));
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    toast(ok ? done : 'Nem sikerült másolni. Nyisd meg a linket, és másold ki a címsorból.');
  }
}

/* ---------- lista ---------- */
const fmt = iso => iso ? new Date(iso).toLocaleString('hu-HU', { timeZone: 'Europe/Budapest', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
// Pár: ha a meghívó nevében & szerepel (pl. „Bence & Zsófi”), két főnek számít.
const size = g => (/&|\s(és|\+)\s/.test(g.name) ? 2 : 1);
// Párnál a táblázatban bejelölt „+1 jön” már a párt jelenti, ezért nem adjuk hozzá még egyszer.
const heads = g => g.response === 'yes' ? Math.max(size(g), 1 + (g.plusOneComing ? 1 : 0)) : 0;
const sumBy = (list, fn) => list.reduce((n, g) => n + fn(g), 0);
const canEdit = g => me.owner || g.createdBy === me.name;

function render() {
  $('#s-invited').textContent = sumBy(guests, size);
  $('#s-invited-sub').textContent = `${guests.length} meghívó`;
  $('#s-opened').textContent = guests.filter(g => g.opens > 0).length;
  $('#s-heads').textContent = sumBy(guests, heads);
  $('#s-no').textContent = sumBy(guests.filter(g => g.response === 'no'), size);
  $('#s-pending').textContent = sumBy(guests.filter(g => !g.response), size);

  const q = $('#search').value.trim().toLowerCase(), f = $('#filter').value;
  const shown = guests.filter(g =>
    (f === 'all' || (f === 'mine' && g.createdBy === me.name) || (f === 'yes' && g.response === 'yes') || (f === 'no' && g.response === 'no') || (f === 'pending' && !g.response) || (f === 'unopened' && !g.opens) || (f === 'notes' && g.notes.trim()))
    && (!q || [g.name, g.email, g.plusOneName, g.notes].some(v => (v || '').toLowerCase().includes(q))));

  const rows = $('#rows'); rows.replaceChildren();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (text, fn, cls = '') => { const b = el('button', 'btn ghost small ' + cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

  for (const g of shown) {
    const tr = document.createElement('tr');
    const cell = (label, cls) => { const td = el('td', cls); td.dataset.label = label; tr.append(td); return td; };

    const c1 = cell('Vendég'); c1.append(el('span', 'name', g.name)); if (size(g) === 2) c1.append(el('span', 'tag plus', 'Pár · 2 fő')); if (g.plusOne) c1.append(el('span', 'tag plus', '+1')); if (g.email) c1.append(el('span', 'sub', g.email)); if (g.createdBy) c1.append(el('span', 'sub', `Meghívta: ${g.createdBy}`));
    const c2 = cell('Állapot');
    if (g.response === 'yes') c2.append(el('span', 'tag yes', 'Jön'));
    else if (g.response === 'no') c2.append(el('span', 'tag no', 'Nem jön'));
    else if (g.opens) c2.append(el('span', 'tag opened', 'Megnyitotta'));
    else c2.append(el('span', 'tag', 'Nem nyitotta meg'));
    if (g.respondedAt) c2.append(el('span', 'sub', fmt(g.respondedAt)));
    const c3 = cell('Partner'); c3.textContent = g.plusOneComing ? (g.plusOneName || 'Igen') : (g.plusOne ? (g.response ? 'Egyedül' : 'Hozhat') : '—');
    cell('Megjegyzés', 'notes').textContent = g.notes || '—';
    const c5 = cell('Megnyitva', 'muted'); c5.textContent = g.opens ? `${g.opens}× · ${fmt(g.lastOpen)}` : '—';
    const c6 = cell('Meghívó');
    const acts = el('div', 'row-actions');
    acts.append(
      btn('Link', () => copy(inviteUrl(g), `${g.name} linkje a vágólapon.`)),
      btn('Üzenet', () => copy(inviteMessage(g), `${g.name} meghívó üzenete a vágólapon.`)),
    );
    if (canEdit(g)) acts.append(btn('Szerkeszt', () => { editing = editing === g.token ? '' : g.token; render(); }));
    c6.append(acts);
    rows.append(tr);

    if (editing === g.token && canEdit(g)) rows.append(editRow(g, el, btn));
  }
  $('#count').textContent = guests.length ? `${shown.length} vendég látható a ${guests.length}-ből. A Link gomb a személyes meghívót másolja, az Üzenet egy kész szöveget linkkel együtt.` : 'Még nincs meghívott vendég. Add hozzá az első neveket fent.';
}

function editRow(g, el, btn) {
  const tr = el('tr', 'edit-row'); const td = el('td'); td.colSpan = 6; tr.append(td);
  const grid = el('div', 'edit-grid');
  const nameWrap = el('div'); const lbl = el('label', 'lbl', 'Név a meghívón'); lbl.htmlFor = 'edit-name'; const input = el('input'); input.id = 'edit-name'; input.type = 'text'; input.maxLength = 100; input.value = g.name; nameWrap.append(lbl, input);
  const plusLbl = el('label', 'check'); plusLbl.htmlFor = 'edit-plus'; const plus = el('input'); plus.type = 'checkbox'; plus.id = 'edit-plus'; plus.checked = g.plusOne; plusLbl.append(plus, el('span', null, 'Partnert is hozhat (+1)'));
  let armed = false;
  const del = btn('Törlés', async () => {
    if (!armed) { armed = true; del.textContent = 'Biztosan törlöd?'; setTimeout(() => { armed = false; del.textContent = 'Törlés'; }, 4000); return; }
    try { await api({ action: 'deleteGuest', token: g.token }); editing = ''; toast(`${g.name} törölve. A linkje már nem működik.`); await load(); } catch (err) { toast(err.message); }
  }, 'danger');
  const save = el('button', 'btn small', 'Mentés'); save.type = 'button';
  save.addEventListener('click', async () => {
    const name = input.value.trim(); if (!name) { input.focus(); return; }
    save.disabled = true;
    try { await api({ action: 'updateGuest', token: g.token, name, plusOne: plus.checked }); editing = ''; toast('Mentve.'); await load(); } catch (err) { toast(err.message); save.disabled = false; }
  });
  const actions = el('div', 'row-actions'); actions.append(save, btn('Mégse', () => { editing = ''; render(); }), del);
  grid.append(nameWrap, plusLbl, actions);
  td.append(grid);
  setTimeout(() => input.focus(), 0);
  return tr;
}

/* ---------- vendégek hozzáadása ---------- */
$('#add-form').addEventListener('submit', async e => {
  e.preventDefault();
  const names = [...new Set($('#add-names').value.split('\n').map(s => s.trim()).filter(Boolean))];
  if (!names.length) { toast('Írj be legalább egy nevet.'); $('#add-names').focus(); return; }
  const b = e.target.querySelector('button'); b.disabled = true;
  try {
    const res = await api({ action: 'addGuests', names, plusOne: $('#add-plus').checked });
    $('#add-names').value = '';
    toast(`${res.tokens.length} meghívó elkészült. A linkeket a listában másolhatod.`);
    await load();
  } catch (err) { toast(err.message); }
  b.disabled = false;
});

/* ---------- esemény adatai ---------- */
const partsIn = (d, opts) => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Budapest', hourCycle: 'h23', ...opts }).formatToParts(d).map(p => [p.type, p.value]));
function budapestISO(date, time) {
  const guess = new Date(`${date}T${time}:00Z`);
  const p = partsIn(guess, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const offsetMin = Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - guess.getTime()) / 60000);
  const sign = offsetMin >= 0 ? '+' : '-', abs = Math.abs(offsetMin);
  return `${date}T${time}:00${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}
function fillEvent() {
  if (event.start) {
    const p = partsIn(new Date(event.start), { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    $('#ev-date').value = `${p.year}-${p.month}-${p.day}`; $('#ev-time').value = `${p.hour}:${p.minute}`;
  } else { $('#ev-date').value = ''; $('#ev-time').value = ''; }
  $('#ev-venue').value = event.venue || ''; $('#ev-city').value = event.city || ''; $('#ev-note').value = event.note || '';
  $('#ev-open').checked = !!event.registrationOpen;
}
$('#event-form').addEventListener('submit', async e => {
  e.preventDefault();
  const date = $('#ev-date').value, time = $('#ev-time').value || '18:00';
  const b = e.target.querySelector('button'); b.disabled = true;
  try {
    const res = await api({ action: 'saveEvent', start: date ? budapestISO(date, time) : '', venue: $('#ev-venue').value, city: $('#ev-city').value, note: $('#ev-note').value, registrationOpen: $('#ev-open').checked });
    event = res.event; fillEvent(); toast('Az est adatai elmentve.');
  } catch (err) { toast(err.message); }
  b.disabled = false;
});

/* ---------- szövegek ---------- */
const fieldId = k => 'tx-' + k.replace(/\./g, '-');
function rowsFor(v) { return Math.min(10, Math.max(1, v.split('\n').length + Math.floor(v.length / 80))); }
function setDirty(d) {
  textsDirty = d;
  $('#texts-state').textContent = d ? 'Nem mentett változások vannak.' : 'Nincs mentetlen változás.';
  $('#texts-state').classList.toggle('dirty', d);
}
function renderTexts() {
  const wrap = $('#text-groups');
  const open = new Set([...wrap.querySelectorAll('details[open]')].map(d => d.dataset.group));
  wrap.replaceChildren();
  const groups = [...new Set(T.list.map(t => t.group))];
  for (const g of groups) {
    const items = T.list.filter(t => t.group === g);
    const det = document.createElement('details'); det.dataset.group = g; if (open.has(g)) det.open = true;
    const sum = document.createElement('summary');
    const changed = items.filter(t => T.raw(t.k) !== t.d).length;
    sum.innerHTML = `<span>${T.esc(g)}</span><small>${items.length} szöveg${changed ? ` · ${changed} módosítva` : ''}</small>`;
    det.append(sum);
    const box = document.createElement('div'); box.className = 'tx-grid';
    for (const t of items) {
      const f = document.createElement('div'); f.className = 'tx-field';
      const head = document.createElement('div'); head.className = 'tx-head';
      const lbl = document.createElement('label'); lbl.className = 'lbl'; lbl.htmlFor = fieldId(t.k); lbl.textContent = t.label;
      const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'tx-reset'; reset.textContent = 'Eredeti szöveg';
      head.append(lbl, reset);
      const ta = document.createElement('textarea'); ta.id = fieldId(t.k); ta.dataset.k = t.k; ta.value = T.raw(t.k); ta.rows = rowsFor(ta.value); ta.spellcheck = true;
      const hint = document.createElement('p'); hint.className = 'hint';
      hint.textContent = t.vars ? `Behelyettesítés: ${t.vars}` : '';
      const sync = () => { const ch = ta.value !== t.d; f.classList.toggle('changed', ch); reset.hidden = !ch; };
      ta.addEventListener('input', () => { sync(); setDirty(true); });
      reset.addEventListener('click', () => { ta.value = t.d; ta.rows = rowsFor(t.d); sync(); setDirty(true); ta.focus(); });
      sync();
      f.append(head, ta); if (hint.textContent) f.append(hint);
      box.append(f);
    }
    det.append(box);
    wrap.append(det);
  }
}
$('#texts-save').addEventListener('click', async e => {
  const b = e.currentTarget; b.disabled = true;
  const texts = {};
  document.querySelectorAll('#text-groups textarea').forEach(ta => { const d = T.defaults[ta.dataset.k]; const v = ta.value.replace(/\r\n/g, '\n'); if (v !== d) texts[ta.dataset.k] = v; });
  try {
    const res = await api({ action: 'saveTexts', texts });
    T.set(res.texts || texts); setDirty(false); renderTexts();
    toast('Szövegek elmentve. A vendégek a következő megnyitáskor már ezt látják.');
  } catch (err) { toast(err.message); }
  b.disabled = false;
});
addEventListener('beforeunload', e => { if (textsDirty) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- szervezők (csak a főszervező látja) ---------- */
function renderOrganizers() {
  $('#organizers').hidden = !me.owner;
  if (!me.owner) return;
  const list = $('#org-list'); list.replaceChildren();
  if (!organizers.length) { const li = document.createElement('li'); li.className = 'hint'; li.textContent = 'Még nincs társszervező.'; list.append(li); }
  for (const o of organizers) {
    const li = document.createElement('li');
    const info = document.createElement('div');
    const n = document.createElement('strong'); n.textContent = o.name;
    const d = document.createElement('span'); d.className = 'sub'; d.textContent = `Meghívói: ${guests.filter(g => g.createdBy === o.name).length} · kulcs készült: ${fmt(o.created)}`;
    info.append(n, d);
    const acts = document.createElement('div'); acts.className = 'row-actions';
    const armed = (label, confirmLabel, fn, cls = '') => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost small ' + cls; b.textContent = label;
      let on = false;
      b.addEventListener('click', async () => {
        if (!on) { on = true; b.textContent = confirmLabel; setTimeout(() => { on = false; b.textContent = label; }, 4000); return; }
        b.disabled = true;
        try { await fn(); } catch (err) { toast(err.message); b.disabled = false; }
      });
      return b;
    };
    acts.append(
      armed('Új kulcs', 'Biztos? A régi megszűnik', async () => { const r = await api({ action: 'resetOrganizer', id: o.id }); showKey(o.name, r.key); await load(); }),
      armed('Eltávolítás', 'Biztosan eltávolítod?', async () => { await api({ action: 'removeOrganizer', id: o.id }); toast(`${o.name} kulcsa megszűnt. A meghívói megmaradnak.`); await load(); }, 'danger')
    );
    li.append(info, acts);
    list.append(li);
  }
}
function showKey(name, k) {
  $('#org-key-name').textContent = name;
  $('#org-key-value').textContent = k;
  $('#org-key').hidden = false;
  $('#org-key').scrollIntoView({ block: 'nearest' });
}
$('#org-form').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#org-name').value.trim();
  if (!name) { $('#org-name').focus(); return; }
  const b = e.target.querySelector('button'); b.disabled = true;
  try {
    const r = await api({ action: 'addOrganizer', name });
    $('#org-name').value = '';
    showKey(r.organizer.name, r.key);
    await load();
  } catch (err) { toast(err.message === 'Hiányzó vagy hibás adat.' ? 'Ilyen nevű szervező már van, vagy a név üres.' : err.message); }
  b.disabled = false;
});
$('#org-key-copy').addEventListener('click', () => copy($('#org-key-value').textContent, 'A kulcs a vágólapon.'));

/* ---------- belépés, eszköztár ---------- */
function logout(msg) { store.clear(); key = ''; me = { name: '', owner: true }; organizers = []; $('#organizers').hidden = true; $('#org-key').hidden = true; $('#whoami').hidden = true; guests = []; $('#rows').replaceChildren(); $('#app').hidden = true; $('#login').hidden = false; status(msg); }
$('#login').addEventListener('submit', async e => {
  e.preventDefault();
  key = $('#login-key').value.trim();
  if (await load()) { store.set(key, $('#login-remember').checked); e.target.reset(); }
});
for (const id of ['#search', '#filter']) $(id).addEventListener('input', render);
$('#refresh').addEventListener('click', load);
$('#logout').addEventListener('click', () => logout('Kiléptél.'));
$('#export').addEventListener('click', () => {
  const cell = v => { let t = String(v ?? ''); if (/^\s*[=+\-@]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
  const rows = [['Név', 'E-mail', 'Válasz', 'Fő', 'Partner', 'Megjegyzés', 'Válasz ideje', 'Megnyitások', 'Utolsó megnyitás', 'Meghívta', 'Meghívó link'],
    ...guests.map(g => [g.name, g.email || '', g.response === 'yes' ? 'Jön' : g.response === 'no' ? 'Nem jön' : 'Nincs válasz', heads(g), g.plusOneComing ? g.plusOneName : '', g.notes, fmt(g.respondedAt), g.opens, fmt(g.lastOpen), g.createdBy || '', inviteUrl(g)])];
  const url = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = 'ladies-and-gents-vendeglista.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
});

key = store.get();
if (key) load();
