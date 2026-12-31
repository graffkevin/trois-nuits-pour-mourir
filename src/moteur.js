// État du jeu, règles, affichage. La fenêtre MJ (#mj) affiche le même état et renvoie ses clics au spectacle.
const MJ = location.hash === '#mj', LIVRET = location.hash === '#livret'
const KEY = 'trois-nuits'
const $ = s => document.querySelector(s)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const clone = o => JSON.parse(JSON.stringify(o))
const fresh = () => ({ i: 0, step: 0, heroes: [0, 1, 2].map(k => ({ name: '', sp: k, ca: k, lot: {}, lost: 0, up: 0, spent: 0 })), res: {}, pz: {}, fights: {}, fx: [], roll: null, pick: null, flash: '', log: [] })

// Une sauvegarde venue d'un fichier peut être abîmée : on vérifie ce dont l'affichage dépend
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b
const valid = s => !!s && int(s.i, 0, SCENES.length - 1) && int(s.step, 0, 9) && Array.isArray(s.heroes) && s.heroes.length === 3
  && s.heroes.every(h => typeof h?.name === 'string' && int(h.sp, 0, SPECIES.length - 1) && int(h.ca, 0, CAREERS.length - 1) && [h.lost, h.up, h.spent].every(n => int(n, 0, 999))
    && h.lot && Object.values(h.lot).every(n => int(n, 1, 6))) && ['res', 'pz', 'fights'].every(k => s[k] && typeof s[k] === 'object') && Array.isArray(s.fx)

let S = fresh(), undo = [], lastScene = -1, mjWin = null
try { const s = JSON.parse(localStorage.getItem(KEY)); if (valid(s)) S = { ...fresh(), ...s } } catch { /* sauvegarde illisible : on repart de zéro */ }

// ── Héros
const career = h => CAREERS[h.ca], species = h => SPECIES[h.sp]
const stat = (h, k) => career(h).s[k] + (species(h).b[k] || 0)
const maxHp = h => 12 + (h.lot.hp || 3) + stat(h, 'F')
const hp = h => Math.max(0, maxHp(h) - h.lost)
const fate = h => Math.max(0, species(h).fate + h.up - h.spent)
const nom = h => h.name.trim() || career(h).n
const hurt = (h, n) => { h.lost = Math.min(maxHp(h), Math.max(0, h.lost + n)) }

// Journal lisible des choix et des jets, exporté avec la sauvegarde
const note = (quoi, plus = {}) => (S.log ||= []).push({ quand: new Date().toISOString(), scene: scene().t, quoi, ...plus })

// ── Scènes
const scene = () => SCENES[S.i]
const steps = sc => sc.type === 'choice' ? (S.res.choix ? sc.opts[S.res.choix - 1].r.length : 1) : ['text', 'end'].includes(sc.type) ? sc.p.length : 1
const fight = () => {
  const sc = scene()
  return S.fights[sc.id] ||= { foes: sc.foes.map((f, i) => {
    const cut = S.fx.filter(x => x[0] === sc.id && x[1] === i).reduce((a, x) => a + x[2], 0)
    return { ...f, max: f.hp, hp: f.hp + cut, stun: 0 } }), acted: [], tal: [], round: 1, queue: null, who: 0, foe: 0, done: false }
}
const goto = i => {
  S.i = Math.max(0, Math.min(SCENES.length - 1, i)); S.step = 0; S.roll = null; S.pick = null; S.flash = ''
  const sc = scene(); if (sc.rest && !S.res['rest' + sc.id]) { S.res['rest' + sc.id] = 1; S.heroes.forEach(h => { h.lost = 0 }) }
  if (sc.type === 'fight') fight()
}

// ── Jets : les joueurs lancent, on saisit
const need = r => ['test', 'atk', 'def'].includes(r.kind) ? 2 : 1
const openRoll = r => { S.roll = { mod: 0, dice: [], res: null, ...r }; S.pick = null }
const bonus = r => stat(S.heroes[r.hero], r.stat) + r.mod
const settle = r => {
  const sum = r.dice.reduce((a, b) => a + b, 0)
  if (need(r) === 1) { r.res = { v: 'num', sum }; return }
  const total = sum + bonus(r), gap = total - r.diff
  r.res = { sum, total, crit: sum === 12, fumble: sum === 2, v: sum === 12 ? 'ok' : sum === 2 ? 'ko' : gap >= 0 ? 'ok' : gap >= -2 && r.kind === 'test' ? 'prix' : 'ko' }
}
const aliveH = () => S.heroes.map((h, i) => i).filter(i => hp(S.heroes[i]) > 0)
const aliveF = f => f.foes.map((x, i) => i).filter(i => f.foes[i].hp > 0)
const damage = (f, i, n) => { const x = f.foes[i]; x.hp = Math.max(0, x.hp - n); x.hitAt = Date.now() }
const acted = (f, h) => {
  if (!f.acted.includes(h)) f.acted.push(h)
  if (!aliveF(f).length) f.done = true
  if (f.foes[f.foe].hp <= 0) f.foe = aliveF(f)[0] ?? 0
  f.who = aliveH().find(i => !f.acted.includes(i)) ?? f.who
}
const nextFoe = f => {
  while (f.queue?.length) {
    const i = f.queue.shift(), x = f.foes[i], targets = aliveH()
    if (x.hp <= 0) continue
    if (!targets.length) break
    return openRoll({ kind: 'def', hero: targets[Math.floor(Math.random() * targets.length)], foe: i, stat: 'A', diff: x.def, label: `${x.n} attaque !` })
  }
  f.queue = null; f.acted = []; f.round++; f.foes.forEach(x => { x.stun = 0 }); f.who = aliveH()[0] ?? 0
}
const closeRoll = () => {
  const r = S.roll; if (!r?.res) return
  const h = S.heroes[r.hero], v = r.res.v; S.roll = null
  note(r.label, { heros: nom(h), des: [...r.dice], ...(need(r) === 2 ? { [STATS[r.stat]]: stat(h, r.stat), modificateur: r.mod, total: r.res.total, difficulte: r.diff, resultat: WORD[v] } : {}) })
  if (r.kind === 'lot') h.lot[r.field] = r.res.sum
  if (r.kind === 'test' && r.opt != null) {
    const o = SCENES.find(s => s.id === r.sc).opts[r.opt]; applyOpt(o, r.sc, r.opt, r.hero, v)
  }
  if (r.kind === 'atk') { const f = fight(); v === 'ok' ? openRoll({ kind: 'dmg', hero: r.hero, foe: r.foe, x: r.res.crit ? 2 : 1, label: r.res.crit ? 'Coup critique ! Dégâts doublés' : 'Touché ! Un dé pour les dégâts' }) : acted(f, r.hero) }
  if (r.kind === 'dmg') { const f = fight(), n = (r.res.sum + career(h).dmg) * r.x
    if (r.all) aliveF(f).forEach(i => damage(f, i, r.res.sum + 1)); else damage(f, r.foe, n)
    acted(f, r.hero); return 'hit' }
  if (r.kind === 'def') { const f = fight(); if (v !== 'ok') hurt(h, f.foes[r.foe].dmg + (r.res.fumble ? 2 : 0)); nextFoe(f); return v !== 'ok' ? 'hit' : null }
}
const applyOpt = (o, id, k, hero, v) => {
  const h = S.heroes[hero]; (S.res[id] ||= []).push({ k, hero, v, txt: o[v] || o.ok })
  if (o.dmg && (v === 'ko' || o.auto)) hurt(h, o.dmg)
  if (o.fate) h.up += o.fate
  if (o.fx && v !== 'ko') S.fx.push(o.fx)
}

// ── Énigmes
const pz = id => S.pz[id] ||= { sel: [], hints: 0, ok: false, m: null }
const beam = sc => {
  const m = pz(sc.id).m ||= sc.mirrors.map(x => x[2]); let [x, y] = sc.start, d = [1, 0]; const pts = [[-1, y]], gems = new Set()
  for (let n = 0; n < 60 && x >= 0 && y >= 0 && x < sc.w && y < sc.h; n++) {
    const g = sc.gems.findIndex(q => q[0] === x && q[1] === y); if (g >= 0) gems.add(g)
    pts.push([x, y]); if (x === sc.goal[0] && y === sc.goal[1]) return { pts, gems, win: gems.size === sc.gems.length }
    const k = sc.mirrors.findIndex(q => q[0] === x && q[1] === y); if (k >= 0) d = m[k] ? [d[1], d[0]] : [-d[1], -d[0]]
    x += d[0]; y += d[1]
  }
  pts.push([x, y]); return { pts, gems, win: false }
}

// ── Actions : tout clic, ici ou chez le MJ, passe par là
const ACT = {
  next: () => { if (S.roll) return S.roll.res ? ACT.close() : null
    if (S.pick != null) { S.pick = null; return }
    if (S.step < steps(scene()) - 1) { S.step++; return 'tick' } if (S.i < SCENES.length - 1) goto(S.i + 1) },
  prev: () => { if (S.roll) { S.roll = null; return } if (S.step > 0) S.step--; else { goto(S.i - 1); S.step = steps(scene()) - 1 } },
  go: i => goto(+i),
  act: n => goto(SCENES.findIndex(s => s.act === +n && (+n || s.id === 'monde'))),
  load: s => { if (!valid(s)) return 'ko'; S = { ...fresh(), ...clone(s), roll: null, pick: null }; lastScene = -1; return 'page' },
  reset: () => { S = fresh(); lastScene = -1 },
  name: (i, v) => { S.heroes[i].name = v },
  sp: (i, d) => { const h = S.heroes[i]; h.sp = (h.sp + +d + SPECIES.length) % SPECIES.length; return 'tick' },
  ca: (i, d) => { const h = S.heroes[i]; h.ca = (h.ca + +d + CAREERS.length) % CAREERS.length; return 'tick' },
  lot: (i, f) => openRoll({ kind: 'lot', hero: +i, field: f, label: { hp: 'Blessures', sec: 'Secret', obj: 'Objet' }[f] }),
  opt: k => { const o = scene().opts[k]; if (scene().type === 'choice') { S.res.choix = +k + 1; S.step = 0; note(`Choix final : ${o.t}`); return 'page' } S.pick = S.pick === +k ? null : +k; return 'tick' },
  take: i => { const sc = scene(), k = S.pick, o = sc.opts[k]; if (!o) return
    if (o.auto) { S.pick = null; note(o.t, { heros: nom(S.heroes[i]), resultat: 'Sans jet' }); applyOpt(o, sc.id, k, +i, 'ok'); return o.dmg ? 'hit' : 'ok' }
    openRoll({ kind: 'test', hero: +i, stat: o.s, diff: o.d, label: o.t, sc: sc.id, opt: k }) },
  free: (i, s, d) => openRoll({ kind: 'test', hero: +i, stat: s, diff: +d, label: `Jet de ${STATS[s]}` }),
  die: n => { const r = S.roll; if (!r || r.res) return; r.dice.push(+n); if (r.dice.length < need(r)) return 'tick'; settle(r); r.at = Date.now(); return 'dice' },
  back: () => { const r = S.roll; if (r && !r.res) r.dice.pop() },
  mod: d => { if (S.roll && !S.roll.res) S.roll.mod = Math.max(-4, Math.min(4, S.roll.mod + +d)) },
  close: () => closeRoll(),
  cancel: () => { S.roll = null; S.pick = null },
  fate: () => { const r = S.roll, h = r && S.heroes[r.hero]; if (!r?.res || need(r) < 2 || !fate(h)) return; h.spent++; r.dice = []; r.res = null; return 'crit' },
  hp: (i, d) => { hurt(S.heroes[i], -d); return +d < 0 ? 'hit' : 'ok' },
  fp: (i, d) => { const h = S.heroes[i]; if (+d > 0) h.up++; else if (fate(h)) h.spent++ },
  rise: i => { const h = S.heroes[i]; if (hp(h) || !fate(h)) return; h.spent++; h.lost = maxHp(h) - 6; return 'crit' },
  who: i => { const f = fight(); if (hp(S.heroes[i]) && !f.acted.includes(+i)) f.who = +i },
  foe: i => { const f = fight(); if (f.foes[i].hp > 0) f.foe = +i; return 'tick' },
  atk: () => { const f = fight(), h = S.heroes[f.who], x = f.foes[f.foe]; if (f.done || f.queue || f.acted.includes(f.who) || !hp(h)) return
    openRoll({ kind: 'atk', hero: f.who, foe: f.foe, stat: career(h).att, diff: x.def, label: `${career(h).arme} contre ${x.n}` }) },
  tal: () => { const f = fight(), h = S.heroes[f.who], c = career(h); if (f.done || f.queue || f.acted.includes(f.who) || f.tal.includes(f.who) || !hp(h)) return
    f.tal.push(f.who); note(`Talent : ${c.tal}`, { heros: nom(h) })
    if (c.k === 'hit') return void openRoll({ kind: 'dmg', hero: f.who, foe: f.foe, x: 2, label: `${c.tal} ! Dégâts doublés` })
    if (c.k === 'all') return void openRoll({ kind: 'dmg', hero: f.who, foe: f.foe, x: 1, all: 1, label: `${c.tal} ! Tout brûle` })
    if (c.k === 'stun') f.foes[f.foe].stun = 1
    if (c.k === 'heal') hurt([...S.heroes].sort((a, b) => b.lost - a.lost)[0], -6)
    acted(f, f.who); return 'crit' },
  foes: () => { const f = fight(); if (f.done || f.queue) return
    f.queue = f.foes.flatMap((x, i) => x.hp > 0 && !x.stun ? Array(x.atk).fill(i) : []); nextFoe(f); return 'ko' },
  win: () => { const f = fight(); f.foes.forEach(x => { x.hp = 0 }); f.done = true; f.queue = null; S.roll = null; return 'crit' },
  card: k => { const sc = scene(), p = pz(sc.id); if (p.ok) return; S.flash = ''; k = +k
    if (p.sel.includes(k)) { p.sel = p.sel.filter(x => x !== k); return 'tick' }
    p.sel.push(k); if (p.sel.length < sc.sol.length) return 'tick'
    if (p.sel.every((x, i) => x === sc.sol[i])) { p.ok = true; note('Énigme résolue', { indices: p.hints }); return 'crit' }
    note('Mauvaise réponse', { reponse: [...p.sel] }); p.sel = []; S.flash = sc.bad || 'Quelque chose cloche. Recommencez.'; if (sc.hurt) S.heroes.forEach(h => hurt(h, sc.hurt)); return 'ko' },
  mir: k => { const sc = scene(), p = pz(sc.id); if (p.ok) return; beam(sc); p.m[k] = 1 - p.m[k]; if (beam(sc).win) { p.ok = true; note('Énigme résolue', { indices: p.hints }); return 'crit' } return 'tick' },
  hint: () => { const sc = scene(), p = pz(sc.id); p.hints = Math.min(sc.hints.length, p.hints + 1); return 'tick' },
  solve: () => { const sc = scene(), p = pz(sc.id); p.ok = true; note('Énigme résolue par le MJ', { indices: p.hints }); if (sc.sol) p.sel = [...sc.sol]; if (sc.kind === 'mirrors') p.m = [1, 0, 1, 0, 1, 1]; return 'crit' },
}
// Le fichier s'ouvre par un résumé lisible ; `partie` est ce que le jeu recharge
const save = () => {
  const resume = S.heroes.map(h => ({ nom: nom(h), peuple: species(h).n, metier: career(h).n, blessures: `${hp(h)}/${maxHp(h)}`, destin: fate(h), ...Object.fromEntries(Object.keys(STATS).map(k => [STATS[k].toLowerCase(), stat(h, k)])),
    secret: SECRETS[h.lot.sec - 1] ?? null, objet: TRINKETS[h.lot.obj - 1] ?? null }))
  const { log, ...partie } = S, d = new Date(), z = n => String(n).padStart(2, '0')
  const data = { jeu: 'Trois nuits pour mourir', version: 1, date: d.toISOString(), session: ACTS[scene().act].n, scene: scene().t, heros: resume, journal: log || [], partie: { ...partie, roll: null, pick: null } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  a.download = `trois-nuits_${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}h${z(d.getMinutes())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  toast('Partie enregistrée dans vos téléchargements')
}
const load = async file => {
  try { const d = JSON.parse(await file.text()), s = { ...d.partie, log: Array.isArray(d.journal) ? d.journal : [] }; if (!valid(s)) throw 0
    dispatch('load', [s]); toast('Partie rechargée')
  } catch { toast('Ce fichier n’est pas une sauvegarde de Trois nuits pour mourir') }
}
let toastT; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('vu'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('vu'), 3500) }
const SILENT = ['name', 'die', 'back', 'close']
function dispatch(name, args = [], src) {
  if (name === 'save') return save()
  if (name === 'open') return $('#fichier').click()
  if (MJ) { window.opener?.postMessage({ tn: 'act', name, args }, '*'); return }
  if (name === 'full') return void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())
  if (name === 'mj') { mjWin = window.open(location.href.split('#')[0] + '#mj', 'tn-mj', 'width=1250,height=820'); return }
  if (name === 'son') { Son.start(); document.body.classList.toggle('mute', !Son.toggle()); return }
  if (name === 'lum') { document.body.classList.toggle('lum'); return }
  if (name === 'undo') { if (undo.length) S = undo.pop() }
  else {
    const before = clone(S), had = S.roll && !S.roll.res, sfx = ACT[name]?.(...args)
    if (!SILENT.includes(name) || name === 'close') { undo.push(before); if (undo.length > 40) undo.shift() }
    if (sfx) Son.play(sfx); if (sfx === 'hit') jolt()
    if (had && S.roll?.res) reveal(S.roll)
  }
  try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { /* navigation privée : on joue sans sauvegarde */ }
  if (!(name === 'name' && src === 'local')) render()
  send()
}
const jolt = () => { document.body.classList.remove('jolt'); void document.body.offsetWidth; document.body.classList.add('jolt') }
const reveal = r => setTimeout(() => {
  if (S.roll !== r) return
  if (r.res.v === 'num') return Son.play('tick')
  Son.play(r.res.crit ? 'crit' : r.res.v); if (r.res.v === 'ok') Decor.burst('255,205,110', r.res.crit ? 420 : 150)
  if (r.res.v === 'ko') { jolt(); Decor.burst('220,40,30', 90) }
}, 1250)

// ── Vues
const btn = (a, t, c = '', x = '') => `<button data-a="${a}" class="${c}" ${x}>${t}</button>`
const words = t => t.split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')
const head = (sc, k = sc.k) => `${k ? `<p class="kick">${esc(k)}</p>` : ''}<h1>${words(sc.t)}</h1>`
const paras = (ps, step) => ps.slice(0, step + 1).map((t, i) => `<p class="read ${i === step ? 'new' : ''}">${i === step ? words(t) : esc(t)}</p>`).join('')
const pips = n => `<i class="face f${n}">${'<b></b>'.repeat(n)}</i>`

const VIEW = {
  title: sc => `<div class="titre"><p class="kick">${esc(sc.p[0])}</p><h1>${words(sc.t)}</h1><div class="portes">${ACTS.map((a, i) => btn('act:' + i, `<small>${a.n}</small><strong>${a.t}</strong><em>${a.d}</em>`)).join('')}</div></div>`,
  text: sc => `<div class="recit">${head(sc)}${paras(sc.p, S.step)}</div>`,
  end: sc => `<div class="recit fin">${head(sc)}<div class="paume">${[0, 1, 2].map(i => `<i class="${i < sc.rays ? 'on' : i === sc.rays ? 'off' : ''}" style="--r:${i * 120}deg"></i>`).join('')}<b></b></div>${paras(sc.p, S.step)}</div>`,
  heroes: sc => `<div class="large">${head(sc)}<div class="fiches">${S.heroes.map((h, i) => {
    const c = career(h), s = species(h), cell = (f, t, txt) => `<button data-a="lot:${i}:${f}" class="lot ${h.lot[f] ? 'fait' : ''}"><small>${t}</small><span>${h.lot[f] ? txt : 'Lancez un dé'}</span></button>`
    return `<section class="fiche">${icon(c.ic, 'blason')}<input data-n="${i}" value="${esc(h.name)}" placeholder="Nom du héros" maxlength="18" aria-label="Nom du héros ${i + 1}">
    <div class="tour">${btn(`ca:${i}:-1`, '◂', '', 'aria-label="Métier précédent"')}<strong>${c.n}</strong>${btn(`ca:${i}:1`, '▸', '', 'aria-label="Métier suivant"')}</div>
    <div class="tour">${btn(`sp:${i}:-1`, '◂', '', 'aria-label="Peuple précédent"')}<span>${s.n}, ${s.note}</span>${btn(`sp:${i}:1`, '▸', '', 'aria-label="Peuple suivant"')}</div>
    <div class="stats">${Object.keys(STATS).map(k => `<div><b>${stat(h, k)}</b><small>${STATS[k]}</small></div>`).join('')}</div>
    <p class="tal"><b>${c.tal}</b> ${c.td}</p>
    ${cell('hp', 'Blessures', maxHp(h))}${cell('sec', 'Secret', SECRETS[h.lot.sec - 1])}${cell('obj', 'Objet', TRINKETS[h.lot.obj - 1])}</section>` }).join('')}</div></div>`,
  approach: sc => { const res = Array.isArray(S.res[sc.id]) ? S.res[sc.id] : []
    return `<div class="large">${head(sc)}<div class="intro">${sc.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div><div class="voies">${sc.opts.map((o, k) => {
      const r = sc.free ? null : res.find(x => x.k === k), all = res.filter(x => x.k === k)
      const open = S.pick === k
      return `<div class="voie ${r ? 'faite ' + r.v : ''} ${open ? 'ouverte' : ''}">${r ? '' : `<button class="voir" data-a="opt:${k}">`}<strong>${esc(o.t)}</strong><small>${o.auto ? 'Sans jet' : `${STATS[o.s]}, difficulté ${o.d}`}</small>${r ? '' : '</button>'}
      ${(sc.free ? all : r ? [r] : []).map(x => `<p class="issue"><b>${esc(nom(S.heroes[x.hero]))}.</b> ${esc(x.txt)}</p>`).join('')}
      ${open ? `<div class="qui">${S.heroes.map((h, i) => btn('take:' + i, `${esc(nom(h))}${o.s ? ` <b>+${stat(h, o.s)}</b>` : ''}`, '', sc.free && res.some(x => x.hero === i) ? 'disabled' : '')).join('')}</div>` : ''}</div>` }).join('')}</div></div>` },
  choice: sc => S.res.choix ? `<div class="recit">${head({ t: sc.opts[S.res.choix - 1].t }, sc.k)}${paras(sc.opts[S.res.choix - 1].r, S.step)}</div>`
    : `<div class="large">${head(sc)}<p class="read">${esc(sc.p[0])}</p><div class="voies">${sc.opts.map((o, k) => `<div class="voie"><button class="voir" data-a="opt:${k}"><strong>${o.t}</strong><small>${o.d}</small></button></div>`).join('')}</div></div>`,
  puzzle: sc => { const p = pz(sc.id)
    const body = sc.kind === 'seq' ? `<div class="cartes n${sc.cards.length} ${sc.cards[0].t ? '' : 'signes'}">${sc.cards.map((c, k) => { const n = p.sel.indexOf(k)
      return `<button data-a="card:${k}" class="carte ${n >= 0 ? 'sel' : ''}">${n >= 0 && sc.sol.length > 1 ? `<i>${n + 1}</i>` : ''}${c.ic ? icon(c.ic) : ''}${c.t ? `<strong>${c.t}</strong>` : ''}${c.d ? `<span>${c.d}</span>` : ''}</button>` }).join('')}</div>`
      : sc.kind === 'riddle' ? `<p class="devinette">${esc(sc.q)}</p>${p.ok ? `<p class="reponse">${esc(sc.a)}</p>` : ''}` : mirrors(sc, p)
    return `<div class="large ${p.ok ? 'gagne' : ''}">${head(sc)}<div class="intro">${sc.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div>${body}
    <div class="sous">${p.ok ? `<p class="read victoire">${esc(sc.win)}</p>` : `${S.flash ? `<p class="rate">${esc(S.flash)}</p>` : ''}${p.hints ? `<p class="indice">${esc(sc.hints[p.hints - 1])}</p>` : ''}`}</div></div>` },
  fight: sc => { const f = fight(), h = S.heroes[f.who], c = career(h), end = aliveH().every(i => f.acted.includes(i))
    return `<div class="large combat ${f.done ? 'gagne' : ''}">${head(sc, f.done ? 'Victoire' : `Combat, tour ${f.round}`)}<div class="ennemis">${f.foes.map((x, i) => `<button data-a="foe:${i}" class="ennemi ${x.hp <= 0 ? 'mort' : ''} ${i === f.foe && !f.done ? 'cible' : ''} ${Date.now() - (x.hitAt || 0) < 900 ? 'touche' : ''} ${sc.id === 'boss' && !i ? 'chef' : ''}">${icon(x.ic)}<strong>${x.n}</strong><span class="vie"><i style="width:${x.hp / x.max * 100}%"></i></span><small>${x.hp <= 0 ? 'Vaincu' : `${x.hp} Blessures, défense ${x.def}${x.stun ? ', immobilisé' : ''}`}</small></button>`).join('')}</div>
    <div class="ordres">${f.done ? `<p class="read victoire">${esc(sc.win)}</p>` : !aliveH().length ? '<p class="read">Vous êtes tous à terre. Le Destin peut encore vous relever.</p>'
      : end ? btn('foes', 'Les ennemis attaquent', 'gros danger') : `<p>À <b>${esc(nom(h))}</b> de jouer</p>${btn('atk', `Attaquer <small>${c.arme}, ${STATS[c.att]} +${stat(h, c.att)}</small>`, 'gros')}${btn('tal', `${c.tal} <small>${f.tal.includes(f.who) ? 'Déjà utilisé' : c.td}</small>`, 'gros autre', f.tal.includes(f.who) ? 'disabled' : '')}`}</div></div>` },
}
const mirrors = (sc, p) => { const b = beam(sc), C = (x, y) => [x * 100 + 50, y * 100 + 50]
  const d = b.pts.map(([x, y], i) => (i ? 'L' : 'M') + C(x, y).join(' ')).join('')
  return `<svg class="miroirs" viewBox="-60 -10 ${sc.w * 100 + 120} ${sc.h * 100 + 20}">${Array.from({ length: sc.w * sc.h }, (_, i) => `<rect class="dalle" x="${i % sc.w * 100 + 3}" y="${Math.floor(i / sc.w) * 100 + 3}" width="94" height="94" rx="4"/>`).join('')}
  <g class="porte ${b.win ? 'on' : ''}" transform="translate(${sc.goal[0] * 100} ${sc.goal[1] * 100})"><path d="M22 92V40Q50 4 78 40V92Z"/></g>
  <path class="halo" d="${d}"/><path class="rayon" d="${d}"/>
  ${sc.gems.map(([x, y], i) => `<path class="gemme ${b.gems.has(i) ? 'on' : ''}" transform="translate(${C(x, y)})" d="M0-26L22 0 0 26-22 0Z"/>`).join('')}
  ${sc.mirrors.map(([x, y], k) => `<g class="miroir" data-a="mir:${k}" transform="translate(${C(x, y)})"><rect x="-47" y="-47" width="94" height="94" fill="transparent"/><line x1="-34" x2="34" y1="0" y2="0" style="transform:rotate(${p.m[k] ? 45 : -45}deg)"/></g>`).join('')}</svg>` }

const WORD = { ok: 'Réussite', prix: 'Réussite, à un prix', ko: 'Échec' }
const rollView = () => { const r = S.roll; if (!r) return ''
  const h = S.heroes[r.hero], n = need(r), old = !r.at || Date.now() - r.at > 1500
  const w = r.res && (r.res.crit ? 'Exploit !' : r.res.fumble ? 'Catastrophe !' : r.kind === 'def' ? (r.res.v === 'ok' ? 'Esquivé' : `Touché : ${fight().foes[r.foe].dmg} Blessures`) : r.kind === 'atk' ? (r.res.v === 'ok' ? 'Touché' : 'Manqué') : WORD[r.res.v])
  const num = r.res && n === 1 && (r.kind === 'dmg' ? `${r.all ? r.res.sum + 1 : (r.res.sum + career(h).dmg) * r.x} dégâts` : r.field === 'hp' ? `${12 + r.res.sum + stat(h, 'F')} Blessures` : (r.field === 'sec' ? SECRETS : TRINKETS)[r.res.sum - 1])
  const o = r.opt != null && r.res && SCENES.find(s => s.id === r.sc).opts[r.opt]
  return `<div class="jet ${r.res ? 'fini ' + r.res.v : ''} ${old ? 'pose' : ''} ${r.dice.length ? '' : 'neuf'}"><p class="kick">${esc(nom(h))}</p><h2>${esc(r.label)}</h2>
  ${n === 2 ? `<p class="calcul">2 dés + ${STATS[r.stat]} <b>${stat(h, r.stat)}</b>${r.mod ? ` ${r.mod > 0 ? '+' : '−'} ${Math.abs(r.mod)}` : ''}, il faut <b>${r.diff}</b></p>` : ''}
  <div class="des">${Array.from({ length: n }, (_, i) => r.dice[i] ? `<div class="de v${r.dice[i]}" style="--k:${i}"><div class="cube">${[1, 2, 3, 4, 5, 6].map(pips).join('')}</div></div>` : '<div class="de vide"></div>').join('')}</div>
  ${r.res ? `<div class="verdict">${n === 2 ? `<p class="total">${r.res.total}</p><p class="mot">${w}</p>${o ? `<p class="read">${esc(o[r.res.v])}</p>` : ''}` : `<p class="mot">${esc(num)}</p>`}
    <div class="suite">${btn('close', 'Continuer', 'gros')}${n === 2 && r.res.v !== 'ok' && fate(h) ? btn('fate', `Destin : relancer <small>${fate(h)} restant${fate(h) > 1 ? 's' : ''}</small>`, 'gros autre') : ''}</div></div>`
    : `<p class="consigne">${n === 2 ? 'Lancez vos deux dés, puis saisissez-les' : 'Lancez un dé, puis saisissez-le'}</p><div class="pave">${[1, 2, 3, 4, 5, 6].map(k => btn('die:' + k, pips(k), '', `aria-label="${k}"`)).join('')}</div>
    <div class="suite">${n === 2 ? btn('mod:-1', '−1') + btn('mod:1', '+1') : ''}${btn('back', 'Effacer')}${btn('cancel', 'Annuler')}</div>`}</div>` }

const hud = () => S.heroes.map((h, i) => { const v = hp(h), f = scene().type === 'fight' && fight()
  return `<div class="heros ${v ? '' : 'aterre'} ${f && !f.done && f.who === i && !f.queue ? 'actif' : ''} ${f && f.acted.includes(i) ? 'joue' : ''}" ${f ? `data-a="who:${i}"` : ''}>${icon(career(h).ic)}<div><strong>${esc(nom(h))}</strong><span class="vie"><i style="width:${v / maxHp(h) * 100}%"></i></span><small>${v ? `${v} / ${maxHp(h)}` : 'À terre'} <em>${'✦'.repeat(fate(h))}</em></small></div>${!v && fate(h) ? btn('rise:' + i, 'Se relever ✦') : ''}</div>` }).join('')

function render() {
  if (MJ) return renderMJ()
  const sc = scene(), changed = lastScene !== S.i
  if (changed) { Decor.go(sc.bg, lastScene < 0); Son.mood(sc.bg); if (lastScene >= 0) Son.play('page') }
  const st = $('#scene'); st.className = `t-${sc.type} ${changed ? 'entre' : ''}`; st.innerHTML = VIEW[sc.type](sc); lastScene = S.i
  $('#jet').innerHTML = rollView(); document.body.classList.toggle('lance', !!S.roll)
  $('#heros').innerHTML = S.i > 2 && !['end'].includes(sc.type) ? hud() : ''
  Decor.dim(sc.type === 'title' ? 0 : sc.type === 'end' ? .35 : sc.bg[0] === 2 ? .35 : sc.type === 'text' ? .75 : 1)
}
const send = () => { if (mjWin && !mjWin.closed) mjWin.postMessage({ tn: 'state', S }, '*') }

// ── Fenêtre du MJ
const notes = sc => { const n = sc.notes
  return `<p class="mbut">${esc(n.but)}</p>${n.dire ? `<p class="mvoix"><b>Voix.</b> ${esc(n.dire)}</p>` : ''}<ul>${n.faire.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${n.coince ? `<p class="mcoince"><b>Si ça coince.</b> ${esc(n.coince)}</p>` : ''}` }
let t0 = Date.now(), vu = '', free = { h: 0, s: 'A', d: 9 }
function renderMJ() {
  const sc = scene(), nx = SCENES[S.i + 1], ed = document.activeElement?.dataset?.n; if (ed != null && ed !== '') return
  $('#mj').innerHTML = `<header><div><small>${ACTS[sc.act].n}, scène ${S.i + 1} sur ${SCENES.length}</small><h1>${esc(sc.t)}</h1></div><div class="mnav"><time></time><span>${esc(sc.notes.min)}</span>${btn('undo', 'Annuler')}${btn('prev', '←')}${btn('next', nx || S.step < steps(sc) - 1 ? 'Suite →' : 'Fin', 'fort')}</div></header>
  <main><section class="mnotes">${notes(sc)}${sc.type === 'text' || sc.type === 'end' ? `<h3>Texte à lire</h3>${sc.p.map((t, i) => `<p class="mlire ${i <= S.step ? 'dit' : ''}">${esc(t)}</p>`).join('')}` : ''}${nx ? `<p class="mnext">Ensuite : <b>${esc(nx.t)}</b></p>` : ''}</section>
  <section class="mjeu">${S.roll ? rollView() : ['text', 'end', 'title'].includes(sc.type) ? '' : `<div class="miroir-mj">${VIEW[sc.type](sc)}</div>`}
  ${sc.type === 'puzzle' && !pz(sc.id).ok ? `<div class="moutils">${btn('hint', `Indice (${pz(sc.id).hints}/${sc.hints.length})`)}${btn('solve', 'Résoudre', 'fort')}</div>` : ''}${sc.type === 'fight' && !fight().done ? `<div class="moutils">${btn('win', 'Terminer le combat')}</div>` : ''}</section>
  <aside><h3>Héros</h3>${S.heroes.map((h, i) => `<div class="mh"><strong>${esc(nom(h))}</strong> <small>${species(h).n}, ${career(h).n}</small><div>${btn(`hp:${i}:-1`, '−')}<b>${hp(h)}/${maxHp(h)}</b>${btn(`hp:${i}:1`, '+')} <span>Destin</span>${btn(`fp:${i}:-1`, '−')}<b>${fate(h)}</b>${btn(`fp:${i}:1`, '+')}</div><p>${Object.keys(STATS).map(k => `${STATS[k]} ${stat(h, k)}`).join(', ')}</p>${h.lot.sec ? `<p><b>Secret.</b> ${SECRETS[h.lot.sec - 1]}</p>` : ''}${h.lot.obj ? `<p><b>Objet.</b> ${TRINKETS[h.lot.obj - 1]}</p>` : ''}</div>`).join('')}
  <h3>Jet libre</h3><div class="mlibre"><select data-f="h">${S.heroes.map((h, i) => `<option value="${i}" ${free.h == i ? 'selected' : ''}>${esc(nom(h))}</option>`).join('')}</select><select data-f="s">${Object.entries(STATS).map(([k, n]) => `<option value="${k}" ${free.s === k ? 'selected' : ''}>${n}</option>`).join('')}</select><select data-f="d">${[[7, 'Facile, 7'], [9, 'Difficile, 9'], [11, 'Héroïque, 11']].map(([v, n]) => `<option value="${v}" ${free.d == v ? 'selected' : ''}>${n}</option>`).join('')}</select>${btn(`free:${free.h}:${free.s}:${free.d}`, 'Lancer', 'fort')}</div>
  <h3>Aller à</h3><select id="saut">${SCENES.map((s, i) => `<option value="${i}" ${i === S.i ? 'selected' : ''}>${ACTS[s.act].n.split(' ')[0]} : ${esc(s.t)}</option>`).join('')}</select>
  <h3>Sauvegarde</h3><p>${btn('save', 'Enregistrer (S)')} ${btn('open', 'Charger (O)')}</p>
  <p>${btn('reset', 'Effacer la partie', '', 'data-sur="1"')}</p></aside></main>`
  clock()
}
const clock = () => { const t = $('#mj time'); if (t) { const m = Math.floor((Date.now() - t0) / 60000); t.textContent = `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` } }

// ── Entrées
addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!MJ) Son.start(); if (!b || b.disabled) return
  if (b.dataset.sur && !b.classList.contains('sur')) { b.classList.add('sur'); b.textContent = 'Cliquer encore pour tout effacer'; return }
  const [n, ...a] = b.dataset.a.split(':'); b.blur?.(); dispatch(n, a)
})
addEventListener('input', e => { const n = e.target.dataset?.n; if (n != null) dispatch('name', [n, e.target.value], 'local') })
addEventListener('change', e => { if (e.target.id === 'fichier') { const f = e.target.files[0]; e.target.value = ''; if (f) load(f); return }
  if (e.target.id === 'saut') { const v = e.target.value; e.target.blur(); dispatch('go', [v]) }
  const f = e.target.dataset?.f; if (f) { free[f] = e.target.value; e.target.blur(); renderMJ() } })
addEventListener('keydown', e => {
  if (e.target.matches('input,select')) { if (e.key === 'Enter') e.target.blur(); return }
  if (e.metaKey || e.ctrlKey || e.altKey || LIVRET) return
  if (!MJ) Son.start()
  const k = e.key, r = S.roll, busy = !r && ((scene().type === 'fight' && !fight().done) || (scene().type === 'puzzle' && !pz(scene().id).ok))
  const map = { ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev', Backspace: 'back', z: 'undo', Escape: 'cancel', d: 'fate', i: scene().type === 'puzzle' && 'hint', n: 'mj', f: 'full', m: 'son', l: 'lum', s: 'save', o: 'open' }
  if (/^[1-6]$/.test(k) && r) dispatch('die', [k])
  else if (k === ' ' || k === 'Enter') { if (!busy && !e.repeat) dispatch('next') }
  else if (map[k]) { if (!(MJ && ['mj', 'full', 'son', 'lum'].includes(map[k]))) dispatch(map[k]) } else return
  e.preventDefault()
})
addEventListener('message', e => {
  const m = e.data; if (!m?.tn) return
  if (MJ && e.source === window.opener && m.tn === 'state') { if (JSON.stringify(m.S) === vu) return; vu = JSON.stringify(m.S); S = m.S; $('#mj').classList.remove('seul'); renderMJ() }
  if (!MJ && (e.origin === location.origin || e.origin === 'null')) { if (m.tn === 'hello') { mjWin = e.source; send() } else if (m.tn === 'act' && e.source === mjWin) dispatch(m.name, m.args) }
})

if (LIVRET) {
  document.body.className = 'livret'
  $('#mj').innerHTML = `<h1>Trois nuits pour mourir</h1><p>Livret du maître de jeu. Contient toutes les solutions.</p><h2>La règle</h2><p>Deux dés + caractéristique, contre une difficulté de 7 (facile), 9 (difficile) ou 11 (héroïque). Manqué de 1 ou 2 : réussite, à un prix. Double 6 : exploit. Double 1 : catastrophe. Un point de Destin permet de relancer, ou de se relever à 6 Blessures.</p>${SCENES.map((s, i) => `<article>${!i || SCENES[i - 1].act !== s.act ? `<h2>${ACTS[s.act].n} : ${ACTS[s.act].t}</h2>` : ''}<h3>${esc(s.t)} <small>${s.notes.min}</small></h3>${notes(s)}${s.type === 'fight' ? `<p>${s.foes.map(f => `${f.n} : ${f.hp} Blessures, défense ${f.def}, dégâts ${f.dmg}, ${f.atk} attaque${f.atk > 1 ? 's' : ''}`).join('. ')}.</p>` : ''}${s.p.map(t => `<p class="mlire">${esc(t)}</p>`).join('')}${(s.opts || []).map(o => `<p><b>${esc(o.t)}</b>${o.s ? ` (${STATS[o.s]} ${o.d})` : ''} ${o.r ? o.r.map(esc).join(' ') : `<br>Réussite : ${esc(o.ok)}${o.prix ? `<br>À un prix : ${esc(o.prix)}` : ''}${o.ko ? `<br>Échec${o.dmg ? ` (−${o.dmg})` : ''} : ${esc(o.ko)}` : ''}`}</p>`).join('')}</article>`).join('')}`
} else if (MJ) {
  document.body.className = 'mj'; document.title = 'Notes du MJ, ne pas projeter'
  $('#mj').className = 'seul'; $('#mj').innerHTML = '<p>En attente du spectacle. Ouvrez cette fenêtre depuis le jeu, avec la touche N.</p>'
  const hello = () => window.opener?.postMessage({ tn: 'hello' }, '*'); hello(); setInterval(() => { clock(); hello() }, 2000)
} else { Decor.init($('#decor'), $('#poussiere')); if (S.i) S.roll = null; render() }
