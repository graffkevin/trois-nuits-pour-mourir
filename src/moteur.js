// État du jeu, règles, affichage. La fenêtre MJ (#mj) affiche le même état et renvoie ses clics au spectacle.
const MJ = location.hash === '#mj', LIVRET = location.hash === '#livret'
const KEY = 'meme-pas-morts-3', VERSION = 3
const $ = s => document.querySelector(s)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
// Typographie : l'espace avant « ? ! : ; » et dans les guillemets ne doit jamais couper la ligne
const fine = o => typeof o === 'string' ? o.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : Array.isArray(o) ? o.map(fine) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fine(v)])) : o
SCENES.forEach((s, i) => { SCENES[i] = fine(s) })
Object.keys(RECIT).forEach(k => { RECIT[k] = fine(RECIT[k]) })
// Les actions d'un lieu rejoignent celles de la scène, `l` garde le lieu. « Ailleurs » accueille les idées des joueurs
SCENES.filter(s => s.type === 'lieux').forEach(s => {
  s.lieux.push({ id: 'ailleurs' + s.act, ailleurs: 1, ic: 'etoile', n: 'Ailleurs', d: 'Vous avez une autre idée ? Dites-la.', x: 91, y: 90, p: ['Personne ne vous a parlé de cet endroit. C’est vous qui l’avez voulu. Décrivez ce que vous cherchez.'], q: ['Décris-moi l’endroit. Qu’est-ce que tu vois en premier ?'], gens: [] })
  s.opts = s.lieux.flatMap((l, k) => (l.opts || []).map(o => ({ ...o, l: k }))) })
const clone = o => JSON.parse(JSON.stringify(o))
const fresh = () => ({ v: VERSION, i: 0, step: 0, heroes: [0, 1, 2].map(k => ({ name: '', sp: k, ca: k, lot: {}, lost: 0, up: 0, spent: 0 })), res: {}, pz: {}, fights: {}, fx: [], roll: null, pick: null, flash: '', log: [], or: 10, butin: [], prix: {}, lieu: null, ici: null, texte: false, reprise: 0 })

// Une sauvegarde venue d'un fichier peut être abîmée : on vérifie ce dont l'affichage dépend
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b
const valid = s => s?.v === VERSION && int(s.i, 0, SCENES.length - 1) && int(s.reprise ?? 0, 0, SCENES.length - 1) && (s.lieu == null || int(s.lieu, 0, (SCENES[s.i].lieux?.length ?? 0) - 1)) && int(s.step, 0, 9) && Array.isArray(s.heroes) && s.heroes.length === 3
  && s.heroes.every(h => typeof h?.name === 'string' && int(h.sp, 0, SPECIES.length - 1) && int(h.ca, 0, CAREERS.length - 1) && [h.lost, h.up, h.spent].every(n => int(n, 0, 999))
    && h.lot && Object.values(h.lot).every(n => int(n, 1, 6))) && ['res', 'pz', 'fights'].every(k => s[k] && typeof s[k] === 'object') && Array.isArray(s.fx)
  && int(s.or ?? 0, 0, 9999) && s.heroes.every(h => (h.inv || []).every(k => k in ITEMS)) && (s.butin || []).every(k => k in ITEMS)

// La sauvegarde retient le nom de la scène et du lieu : l'histoire peut changer entre deux soirées sans la casser.
// Scène disparue, ou sauvegarde d'avant les noms : on garde les héros, l'or et les objets, et on repart de l'accueil
const reperes = s => ({ ou: SCENES[s.i].id, rep: SCENES[s.reprise || 0].id, la: SCENES[s.i].lieux?.[s.lieu]?.id ?? null })
const migrer = s => {
  if (!s || typeof s !== 'object') return s
  const i = SCENES.findIndex(x => x.id === s.ou)
  if (i < 0) return { ...fresh(), heroes: s.heroes, or: s.or ?? 10, butin: s.butin || [] }
  const l = s.la == null ? -1 : SCENES[i].lieux?.findIndex(x => x.id === s.la) ?? -1
  return { ...s, v: VERSION, i, lieu: l < 0 ? null : l, reprise: Math.max(0, SCENES.findIndex(x => x.id === s.rep)) }
}

let S = fresh(), undo = [], lastScene = -1, mjWin = null
try { const s = migrer(JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('trois-nuits-2'))); if (valid(s)) S = { ...fresh(), ...s } } catch { /* sauvegarde illisible : on repart de zéro */ }

// ── Héros
const voc = h => VOCATIONS[h.lot.voc - 1] || {}
const career = h => CAREERS[(h.ca + (voc(h).autre ? 3 : 0)) % CAREERS.length], species = h => SPECIES[h.sp]
const inv = h => (h.inv || []).map(k => ITEMS[k]).filter(Boolean)
const stat = (h, k) => career(h).s[k] + (species(h).b[k] || 0) + (voc(h).s?.[k] || 0) + (voc(h).att && career(h).att === k ? 1 : 0) + inv(h).reduce((a, o) => a + (o.s?.[k] || 0), 0)
const force = h => career(h).dmg + inv(h).reduce((a, o) => a + (o.dmg || 0), 0)
const armure = h => inv(h).reduce((a, o) => a + (o.arm || 0), 0)
const coup = (h, x) => Math.max(1, x.dmg - armure(h))
const maxHp = h => 12 + (h.lot.hp || 3) + stat(h, 'F')
const hp = h => Math.max(0, maxHp(h) - h.lost)
const fate = h => Math.max(0, species(h).fate + (voc(h).fate || 0) + h.up - h.spent)
const petit = t => t[0].toLowerCase() + t.slice(1)
const vocation = (h, n) => { const v = VOCATIONS[n - 1]; return `${v.d.replace('{m}', petit(CAREERS[h.ca].n)).replace('{n}', petit(CAREERS[(h.ca + 3) % CAREERS.length].n))} ${v.e}` }
const lien = (i, n) => LINKS[n - 1].replaceAll('{x}', nom(S.heroes[(+i + 1) % 3]))
const nom = h => h.name.trim() || career(h).n
const hurt = (h, n) => { h.lost = Math.min(maxHp(h), Math.max(0, h.lost + n)) }

// Journal lisible des choix et des jets, exporté avec la sauvegarde
const note = (quoi, plus = {}) => (S.log ||= []).push({ quand: new Date().toISOString(), scene: scene().t, quoi, ...plus })

// ── Scènes
const scene = () => SCENES[S.i]
// La narration est dite par le MJ : l'écran des joueurs montre l'image, le titre et les choix. T l'affiche quand même
const muet = () => !S.texte && !LIVRET
const steps = sc => muet() ? (sc.type === 'end' ? 2 : 1) : ['choice', 'vote'].includes(sc.type) ? (S.res[scene().id] ? sc.opts[S.res[scene().id] - 1].r.length : 1) : sc.type === 'end' ? sc.p.length + 1 : sc.type === 'text' ? sc.p.length : 1
const fight = () => {
  const sc = scene()
  return S.fights[sc.id] ||= { foes: sc.foes.map((f, i) => {
    const cut = S.fx.filter(x => x[0] === sc.id && x[1] === i).reduce((a, x) => a + x[2], 0)
    return { ...f, max: f.hp, hp: f.hp + cut, stun: 0 } }), acted: [], tal: [], round: 1, queue: null, who: 0, foe: 0, done: false, combo: null, garde: [] }
}
// Butin : l'or va dans la bourse commune, les objets attendent qu'on se mette d'accord
const recolte = sc => { if (!sc.butin || S.res['or' + sc.id]) return; S.res['or' + sc.id] = 1; S.or += sc.butin.or; S.butin.push(...sc.butin.it); note('Butin', { couronnes: sc.butin.or, objets: sc.butin.it.map(k => ITEMS[k].n) }) }
const gagne = sc => sc.type === 'fight' ? S.fights[sc.id]?.done : sc.type === 'puzzle' ? S.pz[sc.id]?.ok : sc.type === 'chain' && (S.res[sc.id] || []).length >= sc.opts.length
const goto = i => {
  S.i = Math.max(0, Math.min(SCENES.length - 1, i)); S.step = 0; S.roll = null; S.pick = null; S.flash = ''; S.lieu = null; S.carte = false; S.carnet = false; S.res['vu' + scene().id] = 1
  const sc = scene(); if (sc.rest && !S.res['rest' + sc.id]) { S.res['rest' + sc.id] = 1; S.heroes.forEach(h => { h.lost = 0 }) }
  if (sc.type === 'fight') fight()
  if (sc.issue) S.res.fin = sc.issue
}
const suivante = sc => sc.suite ? idx(sc.suite) : S.i + 1
// Fin d'une visite : retour à la carte, ou au carrefour de pistes du lieu
const retour = sc => { goto(idx(sc.retour)); const k = scene().lieux.findIndex(l => l.id === sc.carrefour); if (k >= 0) { S.lieu = k; S.ici = sc.carrefour } return 'page' }

// ── Lieux : on va où on veut, et une scène ouverte depuis la carte y ramène
const idx = id => SCENES.findIndex(s => s.id === id)
const vuLieu = l => !!S.res['vu' + (l.va || l.id)]
// Ville en réseau : chaque lieu mène à d'autres (`vers`), chaque nouveau lieu prend une heure, les fins s'ouvrent à l'heure dite
const RESEAU = SCENES.find(s => s.reseau)
const visites = () => RESEAU.lieux.filter(l => !l.fin && vuLieu(l)).length
const HEURES = ['Huit heures du soir', 'Neuf heures du soir', 'Dix heures du soir', 'Onze heures du soir', 'Minuit', 'Une heure du matin', 'Deux heures du matin', 'Trois heures du matin', 'Quatre heures du matin', 'Cinq heures du matin', 'L’aube approche', 'L’aube est là']
const heure = () => HEURES[Math.min(visites(), HEURES.length - 1)]
const ouvert = l => (!l.si || !!S.res['vu' + l.si]) && (!l.min || visites() >= l.min)
const possede = k => S.butin.includes(k) || S.heroes.some(h => (h.inv || []).includes(k))
const carteJoueurs = sc => S.heroes.some(h => (h.inv || []).includes(sc.carte))
// Ce que le MJ cache reste caché, même si une piste y mène : -1 caché, 1 révélé, rien = selon les pistes
const masque = l => S.res['su' + l.id] === -1
const connu = (sc, l) => masque(l) ? false : sc.reseau ? !l.hors && (carteJoueurs(sc) || l.depart || l.ailleurs || vuLieu(l) || S.res['su' + l.id] === 1 || sc.lieux.some(x => vuLieu(x) && x.vers?.some(v => v[0] === l.id))) : carteJoueurs(sc) || (ouvert(l) || l.fin) && (!l.cache || S.res['su' + l.id] === 1)
const plan = act => SCENES.find(s => s.type === 'lieux' && s.act === act)
const depuis = sc => { const h = plan(sc.act); return h?.lieux.some(l => l.va === sc.id) ? h : null }

// ── Jets : les joueurs lancent, on saisit
const need = r => ['test', 'atk', 'def'].includes(r.kind) ? 2 : 1
const openRoll = r => { S.roll = { mod: 0, dice: [], res: null, ne: Date.now() - 950, ...r }; S.pick = null }
const bonus = r => stat(S.heroes[r.hero], r.stat) + r.mod
const allies = r => S.heroes.map((h, i) => i).filter(i => i !== r.hero && hp(S.heroes[i]) > 0)
// Élan : la marge du dernier jet passe au suivant dans une épreuve en relais
const elan = id => { const l = S.res[id]; return Array.isArray(l) && l.length ? Math.max(-2, Math.min(3, l[l.length - 1].gap ?? 0)) : 0 }
const settle = r => {
  const sum = r.dice.reduce((a, b) => a + b, 0)
  if (need(r) === 1) { r.res = { v: 'num', sum }; return }
  const total = sum + bonus(r), gap = total - r.diff
  r.res = { mot: Math.floor(Math.random() * 99), gap, sum, total, crit: sum === 12, fumble: sum === 2, v: sum === 12 ? 'ok' : sum === 2 ? 'ko' : gap >= 0 ? 'ok' : gap >= -2 && r.kind === 'test' ? 'prix' : 'ko' }
}
const aliveH = () => S.heroes.map((h, i) => i).filter(i => hp(S.heroes[i]) > 0)
const aliveF = f => f.foes.map((x, i) => i).filter(i => f.foes[i].hp > 0)
// Enchaînement : chaque coup d'affilée sur le même ennemi ajoute 2 dégâts
const enchaine = foe => { const c = fight().combo; return c?.foe === foe ? c.n * 2 : 0 }
const degats = r => (r.res.sum + force(S.heroes[r.hero])) * r.x + enchaine(r.foe)
const damage = (f, i, n) => { const x = f.foes[i]; x.n1 = n; x.hp = Math.max(0, x.hp - n); x.hitAt = Date.now() }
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
  f.queue = null; f.combo = null; f.acted = []; f.round++; f.foes.forEach(x => { x.stun = 0 }); f.who = aliveH()[0] ?? 0
}
const closeRoll = () => {
  const r = S.roll; if (!r?.res) return
  const h = S.heroes[r.hero], v = r.res.v; S.roll = null
  note(r.label, { heros: nom(h), des: [...r.dice], ...(need(r) === 2 ? { [STATS[r.stat]]: stat(h, r.stat), modificateur: r.mod, total: r.res.total, difficulte: r.diff, resultat: WORD[v], ...(r.aide?.length ? { aidants: r.aide.map(i => nom(S.heroes[i])) } : {}) } : {}) })
  if (r.kind === 'lot') h.lot[r.field] = r.res.sum
  if (r.kind === 'test' && r.opt != null) {
    const o = SCENES.find(s => s.id === r.sc).opts[r.opt]; applyOpt(r.libre ? { ...o, ...LIBRE } : o, r.sc, r.opt, r.hero, v, r.res.gap)
  }
  if (r.idee) (S.res[r.idee] ||= []).push({ hero: r.hero, v, txt: LIBRE[v] })
  if (r.deal) S.prix[r.deal] = { ok: -5, prix: -2, ko: 2 }[v]
  if (r.kind === 'test' && v === 'ko') (r.aide || []).forEach(i => hurt(S.heroes[i], 1))
  if (r.kind === 'atk') { const f = fight(); if (v !== 'ok') f.combo = null; v === 'ok' ? openRoll({ kind: 'dmg', hero: r.hero, foe: r.foe, x: r.res.crit ? 2 : 1, label: r.res.crit ? 'Coup critique ! Dégâts doublés' : 'Touché ! Un dé pour les dégâts' }) : acted(f, r.hero) }
  if (r.kind === 'dmg') { const f = fight(), n = degats(r)
    f.combo = r.all ? null : { foe: r.foe, n: f.combo?.foe === r.foe ? f.combo.n + 1 : 1 }
    if (r.all) aliveF(f).forEach(i => damage(f, i, r.res.sum + 1)); else damage(f, r.foe, n)
    acted(f, r.hero); return 'hit' }
  if (r.kind === 'def') { const f = fight(); if (v !== 'ok') hurt(h, coup(h, f.foes[r.foe]) + (r.res.fumble ? 2 : 0)); nextFoe(f); return v !== 'ok' ? 'hit' : null }
}
// Une idée des joueurs, hors des choix affichés : même jet, et c'est le MJ qui raconte
const LIBRE = { ok: 'Ça marche, et c’était votre idée.', prix: 'Ça marche, mais ça se paie.', ko: 'Ça ne marche pas. Mais alors pas du tout.' }
const cleIdee = sc => 'idee-' + sc.id + (S.lieu != null ? '-' + sc.lieux[S.lieu].id : '')
const applyOpt = (o, id, k, hero, v, gap) => {
  const h = S.heroes[hero]; (S.res[id] ||= []).push({ k, hero, v, gap, txt: o[v] || o.ok })
  if (o.dmg && (v === 'ko' || o.auto)) hurt(h, o.dmg)
  if (o.fate && v !== 'ko') h.up += o.fate
  if (v !== 'ko') { S.or += o.or || 0; S.butin.push(...(o.it || []).filter(k => !ITEMS[k].carte || !possede(k))); (o.su || []).forEach(l => { if (S.res['su' + l] !== -1) S.res['su' + l] = 1 })
    if (o.soin) hurt(h, -o.soin); if (o.atout) S.res['at' + o.atout] = Math.min(2, (S.res['at' + o.atout] || 0) + 1) }
  if (o.fx && v !== 'ko') S.fx.push(o.fx)
}

// ── Carnet d'enquête : calculé à partir de la partie, donc juste après une annulation ou un chargement
const appris = x => x.par.some(p => { if (typeof p === 'string') { const [k, id] = p.split(':'); return k === 'vu' ? !!S.res['vu' + id] : !!S.pz[id]?.ok }
  const [id, t, mode] = p, sc = SCENES[idx(id)], k = sc.opts.findIndex(o => o.t === fine(t)), res = Array.isArray(S.res[id]) ? S.res[id] : []
  return res.some(y => y.k === k && (mode === 'tout' || (mode === 'ok' ? y.v === 'ok' : y.v !== 'ko'))) })
const indices = () => INDICES.filter(appris)
const carnet = () => { const su = indices(), qs = [...new Set(INDICES.map(x => x.q))]
  return `<div class="large carnet">${head({ t: 'Ce que vous savez' }, 'Votre carnet. E pour le ranger')}<div class="feuilles">${qs.map(q => { const l = su.filter(x => x.q === q)
    return `<section><h2>${esc(q)}</h2>${l.map(x => `<p>${esc(x.t)}</p>`).join('') || '<p class="rien">Rien, pour l’instant.</p>'}</section>` }).join('')}</div></div>` }

// ── Lever de rideau : en arrivant, les joueurs ne voient que l'image et le titre, le temps que le MJ raconte. « Suite » montre les choix
const cleScene = () => 'leve' + scene().id + (S.lieu ?? '')
const tableau = () => { const sc = scene(); return muet() && !S.carte && !S.carnet && ['approach', 'chain', 'choice', 'vote', 'shop', 'fight', 'lieux'].includes(sc.type) && !S.res[cleScene()] && !(sc.type !== 'lieux' && S.res[sc.id]) }
const LEVE = ['opt', 'take', 'idee', 'tente', 'atk', 'tal', 'foes', 'foe', 'who', 'item', 'deal', 'win']

// ── Énigmes
const pz = id => S.pz[id] ||= { sel: [], vis: 0, vu: false, hints: 0, ok: false, m: null }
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

// Jet abandonné : une attaque ennemie annulée revient en tête de file, sinon le combat se bloque
const lache = () => { if (S.roll?.kind === 'def' && !S.roll.res) fight().queue?.unshift(S.roll.foe); S.roll = null }

// ── Actions : tout clic, ici ou chez le MJ, passe par là
const ACT = {
  next: () => { if (S.roll) return S.roll.res ? ACT.close() : null
    if (S.pick != null) { S.pick = null; return }
    if (S.carte || S.carnet) { S.carte = S.carnet = false; return 'page' }
    if (tableau()) { S.res[cleScene()] = 1; return 'page' }
    const sc = scene(); if (sc.type === 'lieux') { if (S.lieu != null) { S.lieu = null; S.flash = ''; return 'page' } toast('Choisissez un lieu'); return 'tick' }
    if (S.step < steps(sc) - 1) { S.step++; return 'tick' } if (sc.retour) return retour(sc); if (S.i < SCENES.length - 1) goto(suivante(sc)) },
  home: () => { const i = S.i; if (i) { goto(0); S.reprise = i } },
  reprendre: () => { if (S.reprise) goto(S.reprise) },
  carte: () => { const h = plan(scene().act); if (!h || !S.i) return; if (!carteJoueurs(h)) { toast('Il vous manque une carte'); return 'tick' } S.carnet = false; S.carte = !S.carte; return 'page' },
  carnet: () => { if (!S.i || S.roll) return; S.carte = false; S.carnet = !S.carnet; return 'page' },
  lieu: (k, act) => { const h = act != null ? plan(+act) : scene().lieux ? scene() : S.carte ? plan(scene().act) : null, l = h?.lieux?.[k]; if (!l) return; const force = act != null
    if (!ouvert(l) && !force) { S.flash = l.min && visites() < l.min ? `Il n’est que ${petit(heure())}. Quelque chose vous dit de revenir à partir de onze heures.` : l.non || 'Pas encore.'; return 'ko' }
    S.ici = l.id
    if (l.va && !(l.revu && S.res['vu' + l.revu])) return goto(idx(l.va)); if (S.i !== idx(h.id)) goto(idx(h.id)); S.carte = S.carnet = false; S.lieu = +k; S.pick = null; S.roll = null; S.flash = ''; S.res['vu' + l.id] = 1; note('Lieu', { lieu: l.n }); return 'page' },
  su: id => { const h = SCENES.find(s => s.lieux?.some(l => l.id === id)), l = h.lieux.find(l => l.id === id); S.res['su' + id] = connu(h, l) ? -1 : 1; return 'tick' },
  effacer: () => { const sc = scene(), p = pz(sc.id); if (p.ok) return; p.sel.pop(); return 'tick' },
  prev: () => { if (S.roll) { lache(); return } if (S.carte || S.carnet) { S.carte = S.carnet = false; return } if (S.lieu != null) { S.lieu = null; return } if (S.step > 0) S.step--; else if (depuis(scene()) && !(scene().id === 'coffre' && S.res.vukessel)) goto(idx(depuis(scene()).id)); else if (SCENES.some(x => x.issue && x.issue === S.res.fin && x.suite === scene().id)) goto(SCENES.findIndex(x => x.issue === S.res.fin && x.suite === scene().id)); else { goto(S.i - 1); S.step = steps(scene()) - 1 } },
  go: i => goto(+i),
  act: n => goto(SCENES.findIndex(s => s.act === +n && (+n || s.id === 'monde'))),
  load: s => { s = migrer(s); if (!valid(s)) return 'ko'; S = { ...fresh(), ...clone(s), roll: null, pick: null }; lastScene = -1; return 'page' },
  reset: () => { S = fresh(); lastScene = -1 },
  name: (i, v) => { S.heroes[i].name = v },
  sp: (i, d) => { const h = S.heroes[i]; h.sp = (h.sp + +d + SPECIES.length) % SPECIES.length; return 'tick' },
  ca: (i, d) => { const h = S.heroes[i]; h.ca = (CAREERS.indexOf(career(h)) + +d + CAREERS.length) % CAREERS.length; delete h.lot.voc; return 'tick' },
  lot: (i, f) => openRoll({ kind: 'lot', hero: +i, field: f, label: { voc: 'Vocation', hp: 'Blessures', sec: 'Secret', obj: 'Objet', lien: 'Lien avec le voisin' }[f] }),
  opt: k => { S.carte = S.carnet = false; const o = scene().opts[k]; if (scene().type === 'choice' || scene().type === 'vote') { if (S.res[scene().id]) return; if (o.dmg) S.heroes.forEach(h => hurt(h, o.dmg)); if (o.fate) S.heroes.forEach(h => { h.up += o.fate }); if (o.fx) S.fx.push(o.fx); S.res[scene().id] = +k + 1; S.step = 0; note(`Choix du groupe : ${o.t}`); return 'page' } S.pick = S.pick === +k ? null : +k; return 'tick' },
  take: i => { S.carte = S.carnet = false; const sc = scene(), k = sc.type === 'chain' ? (S.res[sc.id] || []).length : S.pick, o = sc.opts[k]; if (!o) return
    if (o.auto) { S.pick = null; note(o.t, { heros: nom(S.heroes[i]), resultat: 'Sans jet' }); applyOpt(o, sc.id, k, +i, 'ok'); return o.dmg ? 'hit' : 'ok' }
    openRoll({ kind: 'test', hero: +i, stat: o.s, diff: o.d, label: o.t, sc: sc.id, opt: k, mod: (sc.type === 'chain' ? elan(sc.id) : 0) + (S.res['at' + sc.id] || 0) }) },
  texte: () => { S.texte = !S.texte; S.step = Math.min(S.step, steps(scene()) - 1); return 'tick' },
  idee: s => { S.carte = S.carnet = false; S.pick = s ? 'x' + s : S.pick?.[0] === 'x' ? null : 'x'; return 'tick' },
  tente: i => { const sc = scene(), s = S.pick?.[1]; if (!s || S.pick[0] !== 'x') return
    if (sc.type === 'chain') { const k = (S.res[sc.id] || []).length, o = sc.opts[k]; if (o) openRoll({ kind: 'test', hero: +i, stat: s, diff: o.d, label: `${o.t}, à votre façon`, sc: sc.id, opt: k, libre: 1, mod: elan(sc.id) }); return }
    openRoll({ kind: 'test', hero: +i, stat: s, diff: 8, label: 'Votre idée', idee: cleIdee(sc), mod: 0 }) },
  free: (i, s, d) => S.roll ? 'ko' : openRoll({ kind: 'test', hero: +i, stat: s, diff: +d, label: `Jet de ${STATS[s]}` }),
  die: n => { const r = S.roll; if (!r || r.res) return; r.dice.push(+n); if (r.dice.length < need(r)) return 'tick'; settle(r); r.at = Date.now(); return 'dice' },
  back: () => { const r = S.roll; if (r) { r.res = null; r.dice.pop() } },
  mod: d => { if (S.roll && !S.roll.res) S.roll.mod = Math.max(-4, Math.min(4, S.roll.mod + +d)) },
  aide: i => { const r = S.roll; i = +i; if (!r || r.res || r.kind !== 'test' || i === r.hero) return; r.aide ||= []
    if (r.aide.includes(i)) { r.aide = r.aide.filter(x => x !== i); r.mod-- } else { r.aide.push(i); r.mod++ } return 'tick' },
  garde: i => { const r = S.roll, f = fight(); i = +i; if (r?.kind !== 'def' || r.res || r.dice.length || f.garde.includes(i) || !hp(S.heroes[i])) return
    f.garde.push(i); note(`S’interpose devant ${nom(S.heroes[r.hero])}`, { heros: nom(S.heroes[i]) }); r.pour = r.hero; r.hero = i; return 'crit' },
  vis: () => { const p = pz(scene().id); if (p.vu) { p.vu = false; p.vis++ } else p.vu = true; return 'page' },
  item: k => { S.pick = S.pick === k ? null : k; return 'tick' },
  achat: i => { const k = S.pick, sc = scene(), p = prix(sc, k); if (sc.type !== 'shop' || p == null || S.or < p) return; S.or -= p; (S.heroes[i].inv ||= []).push(k); S.pick = null
    note(`Achat : ${ITEMS[k].n}`, { heros: nom(S.heroes[i]), couronnes: p }); return 'ok' },
  deal: i => { const sc = scene(); if (S.prix[sc.id] != null) return; openRoll({ kind: 'test', hero: +i, stat: 'P', diff: 9, label: 'Marchander', deal: sc.id }) },
  prend: (n, i, cle) => { const k = S.butin[n]; if (!k || cle && cle !== k) return; S.butin.splice(n, 1); (S.heroes[i].inv ||= []).push(k); note(`Prend : ${ITEMS[k].n}`, { heros: nom(S.heroes[i]) }); return 'ok' },
  donne: (i, n) => { const [k] = S.heroes[i].inv.splice(n, 1); if (k) S.heroes[(+i + 1) % 3].inv = [...(S.heroes[(+i + 1) % 3].inv || []), k] },
  or: d => { S.or = Math.max(0, S.or + +d); return 'tick' },
  use: (i, n) => { const h = S.heroes[i], k = h.inv?.[n], o = ITEMS[k]; if (!o?.use || S.roll) return
    const f = scene().type === 'fight' ? fight() : null
    if (o.use === 'bombe' && f) { if (f.done || f.queue) return; aliveF(f).forEach(x => damage(f, x, o.v)); if (!aliveF(f).length) f.done = true; if (f.foes[f.foe].hp <= 0) f.foe = aliveF(f)[0] ?? 0 }
    if (o.use === 'bombe' && !f) { toast('La bombe se garde pour un combat'); return } if (o.use === 'soin' && S.heroes.every(h => !h.lost)) { toast('Personne n’est blessé'); return }
    if (o.use === 'soin') hurt([...S.heroes].sort((a, b) => b.lost - a.lost)[0], -o.v)
    if (o.use === 'destin') h.up++
    h.inv.splice(n, 1); note(`Utilise : ${o.n}`, { heros: nom(h) }); return o.use === 'bombe' ? 'hit' : 'crit' },
  close: () => closeRoll(),
  offrir: () => { const k = plan(scene().act)?.carte; if (!k || carteJoueurs(plan(scene().act))) return; S.butin = S.butin.filter(x => x !== k); (S.heroes[0].inv ||= []).push(k); return 'ok' },
  cancel: () => { lache(); S.pick = null },
  fate: () => { const r = S.roll, h = r && S.heroes[r.hero]; if (!r?.res || need(r) < 2 || r.res.v === 'ok' || !fate(h)) return; h.spent++; r.dice = []; r.res = null; return 'crit' },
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
  foes: () => { const f = fight(); if (f.done || S.roll) return
    if (!f.queue) f.queue = f.foes.flatMap((x, i) => x.hp > 0 && !x.stun ? Array(x.atk).fill(i) : []); nextFoe(f); return 'ko' },
  win: () => { const f = fight(); f.foes.forEach(x => { x.hp = 0 }); f.done = true; f.queue = null; S.roll = null; return 'crit' },
  card: k => { const sc = scene(), p = pz(sc.id); if (p.ok) return; S.flash = ''; k = +k
    if (p.sel.includes(k)) { p.sel = p.sel.filter(x => x !== k); return 'tick' }
    p.sel.push(k); if (p.sel.length < sc.sol.length) return 'tick'
    if (p.sel.every((x, i) => x === sc.sol[i])) { p.ok = true; note('Énigme résolue', { indices: p.hints }); return 'crit' }
    note('Mauvaise réponse', { reponse: [...p.sel] }); p.sel = []; S.flash = sc.bad || 'Quelque chose cloche. Recommencez.'; if (sc.hurt) S.heroes.forEach(h => hurt(h, sc.hurt)); return 'ko' },
  mir: k => { const sc = scene(), p = pz(sc.id); if (p.ok) return; beam(sc); p.m[k] = 1 - p.m[k]; if (beam(sc).win) { p.ok = true; note('Énigme résolue', { indices: p.hints }); return 'crit' } return 'tick' },
  hint: () => { const sc = scene(), p = pz(sc.id); p.hints = Math.min(sc.hints.length, p.hints + 1); return 'tick' },
  solve: () => { const sc = scene(), p = pz(sc.id); p.vis = 9; p.ok = true; note('Énigme résolue par le MJ', { indices: p.hints }); if (sc.sol) p.sel = [...sc.sol]; if (sc.kind === 'mirrors') p.m = [1, 0, 1, 0, 1, 1]; return 'crit' },
}
// Le fichier s'ouvre par un résumé lisible ; `partie` est ce que le jeu recharge
const save = () => {
  const resume = S.heroes.map(h => ({ nom: nom(h), peuple: species(h).n, metier: career(h).n, blessures: `${hp(h)}/${maxHp(h)}`, destin: fate(h), ...Object.fromEntries(Object.keys(STATS).map(k => [STATS[k].toLowerCase(), stat(h, k)])),
    vocation: h.lot.voc ? vocation(h, h.lot.voc) : null, secret: SECRETS[h.lot.sec - 1] ?? null, objet: TRINKETS[h.lot.obj - 1] ?? null, lien: h.lot.lien ? lien(S.heroes.indexOf(h), h.lot.lien) : null }))
  resume.forEach((r, i) => { r.equipement = inv(S.heroes[i]).map(o => o.n) })
  const { log, ...partie } = S, d = new Date(), z = n => String(n).padStart(2, '0')
  const data = { jeu: 'Même pas morts !', version: 1, date: d.toISOString(), session: ACTS[scene().act].n, scene: scene().t, heros: resume, couronnes: S.or, journal: log || [], partie: { ...partie, ...reperes(S), roll: null, pick: null } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  a.download = `meme-pas-morts_${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}h${z(d.getMinutes())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  toast('Partie enregistrée dans vos téléchargements')
}
const load = async file => {
  try { const d = JSON.parse(await file.text()), s = migrer({ ...d.partie, log: Array.isArray(d.journal) ? d.journal : [] }); if (!valid(s)) throw 0
    dispatch('load', [s]); toast('Partie rechargée')
  } catch { toast('Ce fichier n’est pas une sauvegarde du jeu') }
}
let toastT; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('vu'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('vu'), 3500) }
const SILENT = ['name', 'die', 'back', 'close']
function dispatch(name, args = [], src) {
  if (name === 'save') return save()
  if (name === 'open') return $('#fichier').click()
  if (name === 'onglet') { onglet = +args[0]; return renderMJ() }
  if (name === 'notes') { leve = leve === scene().id ? '' : scene().id; return renderMJ() }
  if (name === 'impro') { impro = null; return renderMJ() }
  if (MJ && name === 'free') onglet = 0
  if (MJ) { window.opener?.postMessage({ tn: 'act', name, args }, '*'); return }
  if (name === 'full') return void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())
  if (name === 'mj') { mjWin = window.open(location.href.split('#')[0] + '#mj', 'tn-mj', 'width=1250,height=820'); return }
  if (name === 'son') { Son.start(); document.body.classList.toggle('mute', !Son.toggle()); return }
  if (name === 'lum') { document.body.classList.toggle('lum'); return }
  if (name === 'undo') { if (undo.length) { const n = S.heroes.map(h => h.name), vide = S.i === 0 && !n.some(Boolean); S = undo.pop(); if (!vide) S.heroes.forEach((h, i) => { h.name = n[i] }) } }
  else {
    const before = clone(S), pv = S.heroes.map(hp), avant = S.i, had = S.roll && !S.roll.res, su = indices().length, ici = cleScene(); if (LEVE.includes(name)) S.res[ici] = 1
    const sfx = ACT[name]?.(...args)
    if (scene().type === 'fight' && !hp(S.heroes[fight().who])) fight().who = aliveH().find(i => !fight().acted.includes(i)) ?? fight().who
    if (S.i === before.i && gagne(scene())) recolte(scene())
    if (!SILENT.includes(name) || name === 'close') { undo.push(before); if (undo.length > 40) undo.shift() }
    if (S.i && scene().type !== 'end' && !['load', 'undo', 'reprendre'].includes(name) && indices().length > su) toast('Un indice de plus dans votre carnet (E)')
    if (sfx) Son.play(sfx); if (sfx === 'hit') jolt(); if (sfx === 'crit' && !S.roll) Decor.choc([1, .7, .25], .35)
    impacts = { pv, avant, t: Date.now() }
    if (had && S.roll?.res) reveal(S.roll)
  }
  try { localStorage.setItem(KEY, JSON.stringify({ ...S, ...reperes(S) })) } catch { /* navigation privée : on joue sans sauvegarde */ }
  if (!(name === 'name' && src === 'local')) render()
  if (impacts) { montre(impacts); impacts = null }
  send()
}
let impacts = null
const montre = ({ pv, avant, t }) => {
  if (avant !== S.i) return
  if (scene().type === 'fight') fight().foes.forEach((x, i) => { if (x.hitAt >= t - 60 && !x.vu) { Fx.coup(document.querySelectorAll('.ennemi .fig')[i], x.n1); Decor.choc([1, .8, .5], .3); x.vu = 1 } else if (x.hitAt < t - 60) x.vu = 0 })
  S.heroes.forEach((h, i) => { const d = pv[i] - hp(h); if (d > 0) { Fx.plaie(document.querySelectorAll('.heros')[i], d); Decor.choc([.9, .05, .02], .8) } })
}
const jolt = () => { document.body.classList.remove('jolt'); void document.body.offsetWidth; document.body.classList.add('jolt') }
const reveal = r => setTimeout(() => {
  if (S.roll !== r) return
  if (r.res.v === 'num') return Son.play('tick')
  Son.play(r.res.crit ? 'crit' : r.res.v); if (r.res.v === 'ok') { Decor.burst('255,205,110', r.res.crit ? 520 : 170); Decor.choc([1, .72, .28], r.res.crit ? .9 : .35) }
  if (r.res.v === 'ko') { jolt(); Decor.burst('220,40,30', 110); Decor.choc([.8, .04, .02], .6) }
}, 1250)

// ── Vues
const btn = (a, t, c = '', x = '') => `<button data-a="${a}" class="${c}" ${x}>${t}</button>`
const words = t => t.split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')
const head = (sc, k = sc.k) => `${k ? `<p class="kick">${esc(k)}</p>` : ''}<h1>${words(sc.t)}</h1>`
const paras = (ps, step) => ps.slice(0, step + 1).map((t, i) => `<p class="read ${i === step ? 'new' : ''}">${i === step ? words(t) : esc(t)}</p>`).join('')
const pips = n => `<i class="face f${n}">${'<b></b>'.repeat(n)}</i>`

// Créature 3D sur le spectacle, simple dessin chez le MJ
let ne = 0
const fig = (k, v = 0, x = {}, cls = '') => MJ || LIVRET ? (x.portrait ? '' : icon(k, cls)) : `<div class="fig ${cls}" data-k="${k}" data-v="${v}" data-ne="${x.ne ?? ne}" data-hit="${x.hitAt || 0}" ${x.mort ? 'data-mort="1"' : ''}></div>`
const portrait = sc => sc.fig ? fig(sc.fig[0], sc.fig[1], { portrait: 1 }, 'portrait') : ''

const prix = (sc, k) => { const l = sc.stock?.find(x => x[0] === k); return l ? Math.max(1, l[1] + (S.prix[sc.id] || 0)) : null }
const bourse = () => `<div class="bourse">${icon('bourse')}<b>${S.or}</b> couronnes</div>`
const trouvailles = () => S.butin.map((k, n) => { const o = ITEMS[k]
  return `<div class="tresor">${icon(o.ic)}<div><strong>${o.n}</strong><small>${o.d}. Qui le prend ?</small></div>${S.heroes.map((h, i) => btn(`prend:${n}:${i}:${k}`, esc(nom(h)))).join('')}</div>` }).join('')
const partage = () => S.butin.length ? `<div class="butin">${trouvailles()}</div>` : ''
const butin = sc => !gagne(sc) || !sc.butin ? '' : `<div class="butin">${sc.butin.or ? `<p class="gain">+${sc.butin.or} couronnes dans la bourse commune</p>` : ''}${trouvailles()}</div>`

// Chaque titre va au meilleur score encore sans titre
const palmares = act => {
  const titres = SCENES.filter(s => s.act === act).map(s => s.t), log = (S.log || []).filter(e => titres.includes(e.scene)), pris = new Map()
  const n = f => S.heroes.map(h => log.filter(e => f(e, nom(h))).length), moi = (e, x) => e.heros === x, paire = k => (e, x) => moi(e, x) && e.des?.length === 2 && e.des.every(v => v === k)
  const scores = [n(paire(1)), n((e, x) => e.aidants?.includes(x) || (moi(e, x) && e.quoi.startsWith('S’interpose'))), n(paire(6)), n((e, x) => moi(e, x) && /^(Touché|Coup critique)/.test(e.quoi)), n((e, x) => moi(e, x) && e.resultat === WORD.ko), n((e, x) => moi(e, x) && e.quoi.startsWith('Achat'))]
  scores.forEach((s, k) => { const i = [0, 1, 2].filter(i => !pris.has(i) && s[i]).sort((a, b) => s[b] - s[a])[0]; if (i != null) pris.set(i, { t: PALMARES[k].t, d: PALMARES[k].d(s[i]) }) })
  return S.heroes.map((h, i) => ({ h, ...(pris.get(i) || PALMARES_VIDE) }))
}

// Actions au choix : une par personnage, ou toutes celles d'un lieu
const voies = (sc, l) => { const res = Array.isArray(S.res[sc.id]) ? S.res[sc.id] : []
  return `<div class="voies">${sc.opts.map((o, k) => { if (l != null && o.l !== l) return ''
      const r = sc.free ? null : res.find(x => x.k === k), all = res.filter(x => x.k === k)
      const open = S.pick === k
      return `<div class="voie ${r ? 'faite ' + r.v : ''} ${open ? 'ouverte' : ''}">${r ? '' : `<button class="voir" data-a="opt:${k}">`}<strong>${esc(o.t)}</strong><small>${o.auto ? 'Sans jet' : `${STATS[o.s]}, difficulté ${o.d}`}</small>${r ? '' : '</button>'}
      ${(sc.free ? all : r ? [r] : []).map(x => `<p class="issue"><b>${esc(nom(S.heroes[x.hero]))}.</b> <span class="conte">${esc(x.txt)}</span><span class="bref">${WORD[x.v]}</span></p>`).join('')}
      ${open ? `<div class="qui">${S.heroes.map((h, i) => btn('take:' + i, `${esc(nom(h))}${o.s ? ` <b>+${stat(h, o.s)}</b>` : ''}`, '', sc.free && res.some(x => x.hero === i) ? 'disabled' : '')).join('')}</div>` : ''}</div>` }).join('')}${sc.free ? '' : idees(sc)}</div>` }
const choixIdee = (pris = []) => S.pick?.[0] !== 'x' ? '' : `<div class="qui">${S.pick[1] ? `${S.heroes.map((h, i) => btn('tente:' + i, `${esc(nom(h))} <b>+${stat(h, S.pick[1])}</b>`, '', pris.includes(i) ? 'disabled' : '')).join('')}` : Object.entries(STATS).map(([k, n]) => btn('idee:' + k, `Avec ${n}`)).join('')}</div>`
const idees = sc => `<div class="voie idee ${S.pick?.[0] === 'x' ? 'ouverte' : ''}"><button class="voir" data-a="idee"><strong>Votre idée</strong><small>Tout ce qui n’est pas écrit ici</small></button>${(S.res[cleIdee(sc)] || []).map(x => `<p class="issue"><b>${esc(nom(S.heroes[x.hero]))}.</b> ${WORD[x.v]}</p>`).join('')}${choixIdee()}</div>`
const tuile = (sc, l, k) => `<button class="lieu ${ouvert(l) ? '' : 'clos'} ${vuLieu(l) ? 'vu' : ''}" data-a="lieu:${k}">${icon(l.ic)}<strong>${esc(l.n)}</strong><span>${esc(l.d)}</span></button>`
// Carte illustrée. Le MJ voit tout ; les joueurs, seulement s'ils ont trouvé l'objet
const LEGENDE = [['ici', 'Vous êtes ici'], ['mene', 'Une piste y mène'], ['', 'Pas encore vu'], ['vu', 'Déjà vu'], ['clos', 'Fermé pour l’instant']]
const legende = (sc, mj) => `<ul class="legende">${LEGENDE.filter(([c]) => c !== 'mene' || sc.reseau).concat(mj ? [['inconnu', 'Les joueurs ne le connaissent pas']] : []).map(([c, t]) => `<li><i class="${c}"></i>${t}</li>`).join('')}</ul>`
// Chemins en pointillé, du lieu où l'on est vers ceux où mène une piste
const chemins = sc => { const a = sc.lieux.find(l => l.id === S.ici); if (!a?.vers || a.hors) return ''
  return `<svg class="chemins" viewBox="0 0 100 64" preserveAspectRatio="none">${a.vers.map(([id]) => sc.lieux.find(l => l.id === id)).filter(l => !l.hors && (MJ || !masque(l))).map((l, i) => { const x = a.x, y = a.y * .64, X = l.x, Y = l.y * .64, s = i % 2 ? 1 : -1; return `<path d="M${x} ${y}Q${(x + X) / 2 + (Y - y) * .18 * s} ${(y + Y) / 2 - (X - x) * .18 * s} ${X} ${Y}"/>` }).join('')}</svg>` }
const carte = (sc, mj) => `<div class="plan">${PLANS[sc.plan]}${chemins(sc)}${sc.lieux.map((l, k) => { if (l.hors || !mj && masque(l)) return ''; const ici = S.ici === l.id, cache = mj && !connu(sc, l), piste = !ici && sc.lieux.find(x => x.id === S.ici)?.vers?.some(v => v[0] === l.id)
  return `<button class="pin ${ouvert(l) ? '' : 'clos'} ${vuLieu(l) ? 'vu' : ''} ${ici ? 'ici' : piste ? 'mene' : ''} ${cache ? 'inconnu' : ''}" style="left:${l.x}%;top:${l.y}%" data-a="lieu:${k}${mj ? ':' + sc.act : ''}" title="${esc(l.d)}">${ici ? '<em>Vous êtes ici</em>' : ''}${icon(l.ic)}<b>${esc(l.n)}</b></button>` }).join('')}</div>${legende(sc, mj)}`

// Les pistes qui partent d'un lieu
const pistes = (sc, l) => !l.vers ? '' : `<h2 class="rubrique">Partir ailleurs, en suivant une piste</h2><div class="pistes">${l.vers.filter(([id]) => !masque(sc.lieux.find(x => x.id === id))).map(([id, t]) => { const k = sc.lieux.findIndex(x => x.id === id), x = sc.lieux[k]
  return `<button class="piste ${x.fin ? 'grave' : ''} ${ouvert(x) ? '' : 'clos'} ${vuLieu(x) ? 'vu' : ''}" data-a="lieu:${k}"><span>${esc(t)}</span><strong>${esc(x.n)}</strong></button>` }).join('')}</div>`

const VIEW = {
  lieux: sc => { const l = sc.lieux[S.lieu]
    if (l) return `<div class="large endroit">${head({ t: l.n }, sc.reseau ? heure() : sc.t)}<div class="intro">${l.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div>${l.opts ? `${sc.reseau ? '<h2 class="rubrique">Sur place</h2>' : ''}${voies(sc, S.lieu)}` : sc.reseau && !l.ailleurs ? '' : idees(sc)}${partage()}${S.flash ? `<p class="rate">${esc(S.flash)}</p>` : ''}${pistes(sc, l)}</div>`
    const flash = S.flash ? `<p class="rate">${esc(S.flash)}</p>` : ''
    return carteJoueurs(sc) && !MJ ? `<div class="large parcarte"><div>${head(sc, sc.reseau ? heure() : sc.k)}<div class="intro">${sc.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div><p class="regle">Cliquez un lieu pour y aller.</p>${flash}${partage()}</div><div>${carte(sc)}</div></div>`
      : `<div class="large">${head(sc, sc.reseau ? heure() : sc.k)}<div class="intro">${sc.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div><div class="lieux">${sc.lieux.map((l, k) => connu(sc, l) ? tuile(sc, l, k) : '').join('')}</div>${flash}${partage()}</div>` },
  shop: sc => { const d = S.prix[sc.id]
    return `<div class="large">${head(sc)}<div class="intro">${sc.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div>
    <div class="cartes etal n${sc.stock.length}">${sc.stock.map(([k]) => { const o = ITEMS[k], p = prix(sc, k), c = S.or < p
      return `<div class="carte ${S.pick === k ? 'sel' : ''} ${c ? 'cher' : ''}"><button class="voir" data-a="item:${k}" ${c ? 'disabled' : ''}>${icon(o.ic)}<strong>${o.n}</strong><span>${o.d}</span><em>${p} couronnes</em></button>${S.pick === k ? `<div class="qui">${S.heroes.map((h, i) => btn('achat:' + i, `Pour ${esc(nom(h))}`)).join('')}</div>` : ''}</div>` }).join('')}</div>
    <div class="comptoir">${bourse()}${d == null ? `<p>Qui marchande ?</p>${S.heroes.map((h, i) => btn('deal:' + i, `${esc(nom(h))} <b>+${stat(h, 'P')}</b>`)).join('')}` : `<p>${d < 0 ? `Marché conclu, ${-d} couronnes de moins sur tout.` : 'Vexée, elle augmente ses prix.'}</p>`}</div></div>` },
  title: sc => `<div class="titre"><p class="kick">${esc(sc.p[0])}</p><h1>${words(sc.t)}</h1>${S.reprise ? btn('reprendre', `Reprendre la partie <small>${esc(SCENES[S.reprise].t)}</small>`, 'gros reprise') : ''}<div class="portes">${ACTS.map((a, i) => btn('act:' + i, `<small>${a.n}</small><strong>${a.t}</strong><em>${a.d}</em>`)).join('')}</div></div>`,
  text: sc => `<div class="recit">${head(sc)}${paras(sc.p, S.step)}</div>`,
  end: sc => S.step >= steps(sc) - 1 ? `<div class="large palmares">${head({ t: 'Palmarès de la soirée' }, ACTS[sc.act].n)}<div class="voies">${palmares(sc.act).map(({ h, t, d }) => `<div class="voie">${icon(career(h).ic, 'blason')}<small>${esc(nom(h))}</small><strong>${esc(t)}</strong><p>${esc(d)}</p></div>`).join('')}</div></div>` : `<div class="recit fin">${head(sc)}<div class="paume">${[0, 1, 2].map(i => `<i class="${i < sc.rays ? 'on' : i === sc.rays ? 'off' : ''}" style="--r:${i * 120}deg"></i>`).join('')}<b></b></div>${paras(sc.p, S.step)}</div>`,
  heroes: sc => `<div class="large">${head(sc)}<div class="fiches">${S.heroes.map((h, i) => {
    const c = career(h), s = species(h), cell = (f, t, txt) => `<button data-a="lot:${i}:${f}" class="lot ${h.lot[f] ? 'fait' : ''}"><small>${t}</small><span>${h.lot[f] ? txt : 'Lancez un dé'}</span></button>`
    return `<section class="fiche">${icon(c.ic, 'blason')}<input data-n="${i}" value="${esc(h.name)}" placeholder="Nom du héros" maxlength="18" aria-label="Nom du héros ${i + 1}">
    <div class="tour">${btn(`ca:${i}:-1`, '◂', '', 'aria-label="Métier précédent"')}<strong>${c.n}</strong>${btn(`ca:${i}:1`, '▸', '', 'aria-label="Métier suivant"')}</div>
    <div class="tour">${btn(`sp:${i}:-1`, '◂', '', 'aria-label="Peuple précédent"')}<span>${s.n}, ${s.note}</span>${btn(`sp:${i}:1`, '▸', '', 'aria-label="Peuple suivant"')}</div>
    <div class="stats">${Object.keys(STATS).map(k => `<div><b>${stat(h, k)}</b><small>${STATS[k]}</small></div>`).join('')}</div>
    <p class="tal"><b>${c.tal}</b> ${c.td}</p>
    ${cell('voc', 'Vocation', h.lot.voc ? vocation(h, h.lot.voc) : '')}${cell('hp', 'Blessures', maxHp(h))}${cell('sec', 'Secret', SECRETS[h.lot.sec - 1])}${cell('obj', 'Objet', TRINKETS[h.lot.obj - 1])}${cell('lien', 'Lien', h.lot.lien ? esc(lien(i, h.lot.lien)) : '')}</section>` }).join('')}</div></div>`,
  approach: sc => { return `<div class="large">${head(sc)}<div class="intro">${sc.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div>${voies(sc)}</div>` },
  chain: sc => { const res = S.res[sc.id] || [], e = elan(sc.id), fini = res.length >= sc.opts.length
    return `<div class="large">${head(sc)}<div class="intro">${sc.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div><div class="voies relais">${sc.opts.map((o, k) => { const r = res[k], ici = k === res.length
      return `<div class="voie ${r ? 'faite ' + r.v : ici ? 'ouverte' : 'attend'}"><i class="rang">${k + 1}</i><strong>${esc(o.t)}</strong><small>${STATS[o.s]}, difficulté ${o.d}${ici && res.length && e ? `, <b class="elan ${e < 0 ? 'moins' : ''}">élan ${e > 0 ? '+' : '−'}${Math.abs(e)}</b>` : ''}</small>
      ${r ? `<p class="issue"><b>${esc(nom(S.heroes[r.hero]))}.</b> <span class="conte">${esc(r.txt)}</span><span class="bref">${WORD[r.v]}</span></p>` : ''}${ici ? `${S.pick?.[0] === 'x' ? '' : `<div class="qui">${S.heroes.map((h, i) => btn('take:' + i, `${esc(nom(h))} <b>+${stat(h, o.s)}</b>`, '', res.some(x => x.hero === i) ? 'disabled' : '')).join('')}</div>`}${choixIdee(res.map(x => x.hero)) || btn('idee', 'Autrement…', 'autrement')}` : ''}</div>` }).join('')}</div>${fini ? butin(sc) : MJ ? '' : '<p class="regle">Chacun agit une fois. Ce que vous réussissez porte le suivant.</p>'}</div>` },
  vote: sc => VIEW.choice(sc),
  choice: sc => S.res[scene().id] ? `<div class="recit">${head({ t: sc.opts[S.res[scene().id] - 1].t }, sc.k)}${paras(sc.opts[S.res[scene().id] - 1].r, S.step)}</div>`
    : `<div class="large">${head(sc)}<div class="intro">${sc.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div><div class="voies">${sc.opts.map((o, k) => `<div class="voie"><button class="voir" data-a="opt:${k}"><strong>${o.t}</strong><small>${o.d}</small></button></div>`).join('')}</div></div>`,
  puzzle: sc => { const p = pz(sc.id)
    if (sc.vis && p.vis < sc.vis.length && !p.ok) { const h = S.heroes[p.vis]
      return `<div class="large vision">${p.vu ? `<p class="kick">Pour ${esc(nom(h))}, et personne d’autre</p><div class="cartes n${sc.vis[p.vis].length}">${sc.vis[p.vis].map(k => { const c = sc.cards[k]
        return `<div class="carte">${sc.flou ? '' : `<i>${sc.sol.indexOf(k) + 1}</i>`}${c.ic ? icon(c.ic) : ''}${c.t ? `<strong>${c.t}</strong>` : ''}${c.d ? `<span>${c.d}</span>` : ''}</div>` }).join('')}</div>${btn('vis', 'Cacher', 'gros')}`
        : `${icon('oeil', 'grand')}<h1>${words(`${nom(h)}, regardez.`)}</h1><p class="read">Les autres ferment les yeux. Appuie sur Espace.</p>${btn('vis', 'Montrer', 'gros')}`}</div>` }
    const body = sc.kind === 'seq' ? `<div class="cartes n${sc.cards.length} ${sc.cards[0].t ? '' : 'signes'}">${sc.cards.map((c, k) => { const n = p.sel.indexOf(k)
      return `<button data-a="card:${k}" class="carte ${n >= 0 ? 'sel' : ''}">${n >= 0 && sc.sol.length > 1 ? `<i>${n + 1}</i>` : ''}${touche(k)}${c.ic ? icon(c.ic) : ''}${c.t ? `<strong>${c.t}</strong>` : ''}${c.d && !(sc.flou && !p.ok && !MJ) ? `<span>${c.d}</span>` : ''}</button>` }).join('')}</div>`
      : sc.kind === 'riddle' ? `<p class="devinette">${esc(sc.q)}</p>${p.ok ? `<p class="reponse">${esc(sc.a)}</p>` : ''}` : mirrors(sc, p)
    return `<div class="large ${p.ok ? 'gagne' : ''}">${head(sc)}<div class="intro">${sc.p.map(t => `<p class="read">${esc(t)}</p>`).join('')}</div>${body}
    ${p.ok || sc.kind === 'riddle' || MJ ? '' : regle(sc)}<div class="sous">${p.ok ? `<p class="read victoire">${esc(sc.win)}</p>${butin(sc)}` : `${S.flash ? `<p class="rate">${esc(S.flash)}</p>` : ''}${p.hints ? `<p class="indice">${esc(sc.hints[p.hints - 1])}</p>` : ''}`}</div></div>` },
  fight: sc => { const rep = (l => l?.[(fight().round - 1) % l.length])(REPLIQUES[sc.id]), f = fight(), h = S.heroes[f.who], c = career(h), end = aliveH().every(i => f.acted.includes(i))
    return `<div class="large combat ${f.done ? 'gagne' : ''}">${head(sc, f.done ? 'Victoire' : `Combat, tour ${f.round}`)}<div class="ennemis">${f.foes.map((x, i) => `<button data-a="foe:${i}" class="ennemi ${x.hp <= 0 ? 'mort' : ''} ${i === f.foe && !f.done ? 'cible' : ''} ${Date.now() - (x.hitAt || 0) < 900 ? 'touche' : ''} ${sc.id === 'boss' && !i ? 'chef' : ''}">${rep?.[0] === i && x.hp > 0 && f.combo?.foe !== i && !MJ ? `<q class="bulle">${esc(rep[1])}</q>` : ''}${f.combo?.foe === i && x.hp > 0 && !f.queue ? `<b class="combo">Enchaînez ! +${f.combo.n * 2}</b>` : ''}${Peinture.vignette(x.n) || fig(x.ic, x.v, { hitAt: x.hitAt, mort: x.hp <= 0 })}<strong>${x.n}</strong><span class="vie"><i style="width:${x.hp / x.max * 100}%"></i></span><small>${x.hp <= 0 ? 'Vaincu' : `${x.hp} Blessure${x.hp > 1 ? 's' : ''}, défense ${x.def}${x.stun ? ', immobilisé' : ''}`}</small></button>`).join('')}</div>
    <div class="ordres">${f.done ? `<div><p class="read victoire">${esc(sc.win)}</p>${butin(sc)}</div>` : !aliveH().length ? '<p class="regle">Vous êtes tous à terre. Le Destin peut encore vous relever.</p>'
      : end ? btn('foes', 'Les ennemis attaquent', 'gros danger') : `<p>À <b>${esc(nom(h))}</b> de jouer</p>${btn('atk', `Attaquer <small>${c.arme}, ${STATS[c.att]} +${stat(h, c.att)}</small>`, 'gros')}${btn('tal', `${c.tal} <small>${f.tal.includes(f.who) ? 'Déjà utilisé' : c.td}</small>`, 'gros autre', f.tal.includes(f.who) ? 'disabled' : '')}`}</div></div>` },
}
const touche = k => `<kbd class="j${k % 3}">${k + 1}</kbd>`
const regle = sc => sc.sol?.length === 1 ? '<p class="regle">Le clavier est à vous. Un seul appui : mettez-vous d’accord.</p>'
  : `<p class="regle touches">${S.heroes.map((h, i) => `<span><b class="j${i}">${esc(nom(h))}</b> ${(sc.cards || sc.mirrors).map((_, k) => k % 3 === i ? touche(k) : '').join('')}</span>`).join('')}${sc.cards ? '<span>Retour arrière pour corriger</span>' : ''}</p>`
const mirrors = (sc, p) => { const b = beam(sc), C = (x, y) => [x * 100 + 50, y * 100 + 50]
  const d = b.pts.map(([x, y], i) => (i ? 'L' : 'M') + C(x, y).join(' ')).join('')
  return `<svg class="miroirs" viewBox="-60 -10 ${sc.w * 100 + 120} ${sc.h * 100 + 20}">${Array.from({ length: sc.w * sc.h }, (_, i) => `<rect class="dalle" x="${i % sc.w * 100 + 3}" y="${Math.floor(i / sc.w) * 100 + 3}" width="94" height="94" rx="4"/>`).join('')}
  <g class="porte ${b.win ? 'on' : ''}" transform="translate(${sc.goal[0] * 100} ${sc.goal[1] * 100})"><path d="M22 92V40Q50 4 78 40V92Z"/></g>
  <path class="halo" d="${d}"/><path class="rayon" d="${d}"/>
  ${sc.gems.map(([x, y], i) => `<path class="gemme ${b.gems.has(i) ? 'on' : ''}" transform="translate(${C(x, y)})" d="M0-26L22 0 0 26-22 0Z"/>`).join('')}
  ${sc.mirrors.map(([x, y], k) => `<g class="miroir" data-a="mir:${k}" transform="translate(${C(x, y)})"><rect x="-47" y="-47" width="94" height="94" fill="transparent"/><line x1="-34" x2="34" y1="0" y2="0" style="transform:rotate(${p.m[k] ? 45 : -45}deg)"/><text class="j${k % 3}" x="-34" y="-22">${k + 1}</text></g>`).join('')}</svg>` }

const WORD = { ok: 'Réussite', prix: 'Réussite, à un prix', ko: 'Échec' }
const rollView = () => { const r = S.roll; if (!r) return ''
  const h = S.heroes[r.hero], n = need(r), old = !r.at || Date.now() - r.at > 1500
  const w = r.res && (r.res.crit ? 'Exploit !' : r.res.fumble ? 'Catastrophe !' : r.kind === 'def' ? (r.res.v === 'ok' ? 'Esquivé' : `Touché : ${coup(h, fight().foes[r.foe]) + (r.res.fumble ? 2 : 0)} Blessures`) : r.kind === 'atk' ? (r.res.v === 'ok' ? 'Touché' : 'Manqué') : WORD[r.res.v])
  const num = r.res && n === 1 && (r.kind === 'dmg' ? `${r.all ? r.res.sum + 1 : degats(r)} dégâts${enchaine(r.foe) && !r.all ? ', enchaînement !' : ''}` : r.field === 'hp' ? `${12 + r.res.sum + stat(h, 'F')} Blessures` : r.field === 'voc' ? vocation(h, r.res.sum) : r.field === 'lien' ? lien(r.hero, r.res.sum) : (r.field === 'sec' ? SECRETS : TRINKETS)[r.res.sum - 1])
  const o = r.res && (r.libre || r.idee ? LIBRE : r.opt != null && SCENES.find(s => s.id === r.sc).opts[r.opt])
  const adv = r.foe != null && !r.all && fight().foes[r.foe]
  return `${adv && !MJ ? Peinture.vignette(adv.n, `duel ${r.kind}`) || fig(adv.ic, adv.v, { ne: r.at ? 1 : r.ne }, `duel ${r.kind}`) : ''}<div class="jet ${adv ? 'face-a-face' : ''} ${r.res ? 'fini ' + r.res.v : ''} ${old ? 'pose' : ''} ${r.dice.length ? '' : 'neuf'}"><p class="kick">${esc(nom(h))}</p><h2>${esc(r.label)}</h2>
  ${n === 2 ? `<p class="calcul">2 dés + ${STATS[r.stat]} <b>${stat(h, r.stat)}</b>${r.mod ? ` ${r.mod > 0 ? '+' : '−'} ${Math.abs(r.mod)}` : ''}, il faut <b>${r.diff}</b></p>` : ''}
  <div class="des">${Array.from({ length: n }, (_, i) => r.dice[i] ? `<div class="de v${r.dice[i]}" style="--k:${i}"><div class="cube">${[1, 2, 3, 4, 5, 6].map(pips).join('')}</div></div>` : '<div class="de vide"></div>').join('')}</div>
  ${r.res ? `<div class="verdict">${n === 2 ? `<p class="total">${r.res.total}</p><p class="mot">${w}</p>${o ? `<p class="read">${esc(o[r.res.v])}</p>` : ''}${r.res.crit || r.res.fumble ? `<p class="aparte">${esc((l => l[r.res.mot % l.length])(r.res.crit ? EXPLOITS : BOURDES))}</p>` : ''}` : `<p class="mot">${esc(num)}</p>`}
    <div class="suite">${btn('close', 'Continuer', 'gros')}${btn('back', 'Corriger le dé', 'discret')}${n === 2 && r.res.v !== 'ok' && fate(h) ? btn('fate', `Destin : relancer <small>${fate(h)} restant${fate(h) > 1 ? 's' : ''}</small>`, 'gros autre') : ''}</div></div>`
    : `<p class="consigne">${n === 2 ? 'Lancez vos deux dés, puis saisissez-les' : 'Lancez un dé, puis saisissez-le'}</p><div class="pave">${[1, 2, 3, 4, 5, 6].map(k => btn('die:' + k, pips(k), '', `aria-label="${k}"`)).join('')}</div>
    <div class="suite">${n === 2 ? btn('mod:-1', '−1') + btn('mod:1', '+1') : ''}${btn('back', 'Effacer')}${btn('cancel', 'Annuler')}</div>
    ${r.kind === 'test' ? `<div class="equipe"><p>Qui aide, et comment ? Un échec coûte 1 Blessure aux aidants.</p>${allies(r).map(i => btn('aide:' + i, `${esc(nom(S.heroes[i]))} aide <b>+1</b>`, r.aide?.includes(i) ? 'sel' : '')).join('')}</div>` : ''}
    ${r.kind === 'def' && !r.dice.length ? `<div class="equipe">${r.pour != null ? `<p>Pour protéger ${esc(nom(S.heroes[r.pour]))} !</p>` : allies(r).filter(i => !fight().garde.includes(i)).map(i => btn('garde:' + i, `${esc(nom(S.heroes[i]))} s’interpose`)).join('')}</div>` : ''}`}</div>` }

const hud = () => S.heroes.map((h, i) => { const v = hp(h), f = scene().type === 'fight' && fight()
  return `<div class="heros h${i} ${v ? '' : 'aterre'} ${f && !f.done && f.who === i && !f.queue ? 'actif' : ''} ${f && f.acted.includes(i) ? 'joue' : ''}" ${f ? `data-a="who:${i}"` : ''}>${icon(career(h).ic)}<div><strong>${esc(nom(h))}</strong><span class="vie"><i style="width:${v / maxHp(h) * 100}%"></i></span><small>${v ? `${v} / ${maxHp(h)}` : 'À terre'} <em>${'✦'.repeat(fate(h))}</em></small></div>${h.inv?.length ? `<div class="sac">${h.inv.map((k, n) => ITEMS[k].use ? `<button data-a="use:${i}:${n}" title="${ITEMS[k].n}" aria-label="Utiliser ${ITEMS[k].n}">${icon(ITEMS[k].ic)}</button>` : ITEMS[k].carte ? `<button data-a="carte" title="Ouvrir la carte (C)" aria-label="Ouvrir la carte">${icon(ITEMS[k].ic)}</button>` : icon(ITEMS[k].ic)).join('')}</div>` : ''}${!v && fate(h) ? btn('rise:' + i, 'Se relever ✦') : ''}</div>` }).join('')

let peinte = ''
function render() {
  if (MJ) return renderMJ()
  const sc = scene(), changed = lastScene !== S.i
  const vue = (PEINTURES[sc.lieux?.[S.lieu]?.id] && sc.lieux[S.lieu].id) || sc.id
  if (vue !== peinte) { Peinture.go(peinte = vue); Musique.go(vue) }
  if (changed) { Decor.go(sc.bg, lastScene < 0); Son.mood(sc.bg); if (lastScene >= 0) Son.play('page') }
  if (changed) ne = Date.now()
  const foc = document.activeElement?.dataset?.n, cur = foc ? document.activeElement.selectionStart : 0
  const st = $('#scene'); document.body.classList.toggle('muet', muet()); document.body.classList.toggle('tableau', tableau() || muet() && sc.type === 'text' && !S.carte && !S.carnet); document.body.dataset.t = S.carte || S.carnet ? 'carte' : sc.type; st.className = `t-${sc.type} ${changed ? 'entre' : ''} ${sc.fig ? 'avecfig' : ''}`; st.innerHTML = S.carnet ? carnet() : S.carte ? `<div class="large grandecarte">${head({ t: 'Votre carte' }, 'Cliquez un lieu pour y aller. C pour ranger la carte')}${carte(plan(sc.act))}${S.flash ? `<p class="rate">${esc(S.flash)}</p>` : ''}</div>` : VIEW[sc.type](sc) + portrait(sc); lastScene = S.i
  if (foc) { const c = st.querySelector(`[data-n="${foc}"]`); if (c) { c.focus(); c.setSelectionRange(cur, cur) } }
  $('#jet').innerHTML = rollView(); document.body.classList.toggle('lance', !!S.roll)
  $('#heros').innerHTML = S.i > 2 && !['end'].includes(sc.type) ? hud() : ''
  Decor.dim(sc.type === 'title' ? 0 : sc.type === 'end' ? .35 : S.carte ? 1.3 : sc.bg[0] === 2 ? .35 : sc.type === 'text' ? .75 : 1)
}
const send = () => { if (mjWin && !mjWin.closed) mjWin.postMessage({ tn: 'state', S }, '*') }

// ── Fenêtre du MJ
const phrase = (t, c = '') => t[0] === '(' ? `<p class="indic">${esc(t.slice(1, -1))}</p>` : `<p class="mlire ${c}">${esc(t)}</p>`
const lire = l => `<div class="alire"><h3>À dire, tel quel</h3>${l.map(t => phrase(t)).join('')}</div>`
const cas = l => `<dl class="mcas">${l.map(([q, t]) => `<dt>${esc(q)}</dt><dd>${esc(t.replace('{x}', nom(S.heroes[S.i % 3])))}</dd>`).join('')}</dl>`
// Le texte de l'écran est à sa place dans ce que dit le MJ ; le paragraphe affiché est surligné
const personnages = l => l.gens?.length ? `<h3>Qui est là</h3>${cas(l.gens)}` : ''
const lance = l => l.length ? `<h3>Puis, pour les lancer</h3>${l.map(t => phrase(t)).join('')}` : ''
// Le récit d'une scène : celui de recits.js, sinon l'accroche suivie du texte de la scène
const recit = sc => sc.reseau && !LIVRET && visites() ? [`${heure()}. Il neige toujours, et vous êtes toujours officiellement morts.`, 'Quelque part, une cloche sonne. Elle n’est pas d’accord avec la précédente.']
  : sc.id === 'coffre' && !LIVRET && !S.res.vukessel ? RECIT['coffre:cave']
  : RECIT[sc.id] || DIRE[sc.id].avant.concat(sc.type === 'title' ? [] : sc.p)
const oral = sc => { const ici = !LIVRET && sc.type === 'lieux' && sc.lieux[S.lieu]
  if (ici) return `${lire(RECIT['lieu:' + ici.id] || ici.p)}${lance(ici.q)}${personnages(ici)}`
  const d = DIRE[sc.id]
  return `${lire(recit(sc))}${lance((sc.q ? [sc.q] : []).concat(d.apres))}${d.si ? `<h3>Si…</h3>${cas(d.si)}` : ''}${VERS[sc.id] ? `<h3>Pour enchaîner, à la fin de la scène</h3>${phrase(VERS[sc.id])}` : ''}` }
const notes = sc => { const n = sc.notes
  return `<h3>Pour toi, à ne pas lire</h3><p class="mbut">${esc(n.but)}</p>${n.dire ? `<p class="mvoix"><b>Voix.</b> ${esc(n.dire)}</p>` : ''}<ul>${n.faire.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${n.coince ? `<p class="mcoince"><b>Si ça coince.</b> ${esc(n.coince)}</p>` : ''}` }
// Une destination imprévue : un endroit, quelqu'un, et un problème
const hasard = l => l[Math.floor(Math.random() * l.length)]
const idee = act => { const x = IMPRO[act]; return `Vous arrivez devant ${hasard(x.lieux)}. À l’intérieur : ${hasard(x.gens)}.|Ce personnage ${hasard(IMPRO_VEUT)}, ${hasard(IMPRO_MAIS)}` }
let impro = null
const enquete = () => { const su = indices(), reste = INDICES.filter(x => !su.includes(x))
  return `<h3>Leur enquête : ${su.length} indices sur ${INDICES.length}</h3><div class="moutils">${btn('carnet', S.carnet ? 'Ranger leur carnet' : 'Leur montrer leur carnet')}</div><ul class="su">${su.map(x => `<li>${esc(x.t)}</li>`).join('')}</ul>${reste.length ? `<p class="petit">Encore à trouver, et où :</p><ul class="su reste">${reste.map(x => `<li>${esc(x.t)} <em>${esc(x.ou)}.</em></li>`).join('')}</ul>` : ''}` }
let t0 = Date.now(), vu = '', free = { h: 0, s: 'A', d: 9 }
const carteMJ = sc => { const h = plan(sc.act); if (!h) return ''; if (impro?.act !== sc.act) impro = { act: sc.act, t: idee(sc.act) }
  const caches = h.lieux.filter(l => l.cache), a = carteJoueurs(h)
  return `<h3>Ta carte : ${esc(h.t)}</h3><p class="petit">${a ? 'Les joueurs ont aussi la leur (touche C pour l’afficher).' : `Toi seul la vois. Les joueurs l’auront avec : ${esc(ITEMS[h.carte].n)}.`} Clique un lieu : ils y sont.</p>${carte(h, 1)}
  <div class="moutils">${a ? btn('carte', S.carte ? 'Ranger la carte des joueurs' : 'Montrer la carte aux joueurs') : btn('offrir', 'Leur donner la carte')}${caches.map(l => btn('su:' + l.id, `${connu(h, l) ? 'Cacher' : 'Révéler'} : ${esc(l.n)}`)).join('')}</div>
  ${h.reseau ? `<h3>Lancer une fin</h3><p class="petit">${heure()}. ${visites() < 3 ? 'Pour les joueurs, elles s’ouvrent à onze heures, après trois lieux.' : 'Elles sont ouvertes, par les pistes de chaque lieu.'} Ici, c’est toi qui décides.</p><div class="fins">${h.lieux.map((l, k) => l.fin ? btn(`lieu:${k}:${h.act}`, `<b>${esc(l.n)}</b><small>${esc(l.d)}</small>`) : '').join('')}</div>` : ''}
  ${sc.act === 0 ? enquete() : ''}<h3>Ils vont ailleurs</h3><div class="mecran"><small>Une idée toute prête, si tu sèches</small>${impro.t.split('|').map((t, i) => phrase(t, i ? 'apres' : '')).join('')}</div><div class="moutils">${btn('impro', 'Autre idée')}</div>` }
// Pendant une énigme, les joueurs sont au clavier : les solutions restent derrière un rideau
let leve = ''
const auClavier = sc => sc.type === 'puzzle' && sc.kind !== 'riddle' && !pz(sc.id).ok && !S.roll
const rideau = sc => auClavier(sc) && leve !== sc.id
// Deux onglets : la narration, avec la carte fixe à droite ; la table (héros, notes, réglages)
let onglet = 0, pageMJ = ''
function renderMJ() {
  const page = scene().id + S.lieu + onglet, haut = page === pageMJ ? {} : { narr: 0, jeu: 0, table: 0 }; pageMJ = page
  const pos = [...document.querySelectorAll('#mj [data-col]')].map(e => [e.dataset.col, e.scrollTop])
  dessineMJ()
  pos.forEach(([c, y]) => { const e = document.querySelector(`#mj [data-col="${c}"]`); if (e) e.scrollTop = haut[c] ?? y })
}
function dessineMJ() {
  const sc = scene(), now = maintenant(), nx = sc.type === 'lieux' ? (S.lieu != null ? sc : null) : sc.retour ? SCENES[idx(sc.retour)] : SCENES[suivante(sc)], ed = document.activeElement?.dataset?.n; if (ed != null && ed !== '' && sc.type === 'heroes' && $('#mj header h1')?.textContent === sc.t) return
  const vide = !S.roll && (['text', 'end', 'title'].includes(sc.type) || sc.type === 'lieux' && S.lieu == null)
  if (rideau(sc)) { $('#mj').innerHTML = `<div class="rideau"><h1>${esc(sc.t)}</h1><p>Le clavier est aux joueurs, la solution est cachée.</p>${lire(recit(sc))}${btn('notes', 'Voir mes notes et la solution', 'fort')}</div>`; return }
  $('#mj').innerHTML = `<header><div><small>${ACTS[sc.act].n}, scène ${S.i + 1} sur ${SCENES.length}</small><h1>${esc(sc.lieux?.[S.lieu]?.n || sc.t)}</h1></div><div class="mnav">${S.i ? btn('home', 'Accueil') : ''}<time></time><span>${esc(sc.notes.min)}</span>${btn('undo', 'Annuler')}${btn('prev', '←')}${btn('next', tableau() ? 'Montrer les choix →' : S.lieu != null || sc.retour && S.step >= steps(sc) - 1 ? 'Choisir un autre lieu' : nx || S.step < steps(sc) - 1 || sc.type === 'lieux' ? 'Suite →' : 'Fin', 'fort')}</div></header>
  <nav class="onglets">${['À dire, et la carte', 'Héros, notes et réglages'].map((t, i) => btn('onglet:' + i, t, i === onglet ? 'sel' : '')).join('')}<span>${S.heroes.map(h => `${esc(nom(h))} <b>${hp(h)}/${maxHp(h)}</b>`).join(' · ')} · <b>${S.or}</b> couronnes</span></nav>
  ${onglet ? '' : `<main class="narration"><section class="mnotes" data-col="narr">${now.length ? `<div class="mnow"><small>Maintenant</small>${now.map(([q, t]) => `<p><b>${esc(q)}</b>${esc(t)}</p>`).join('')}</div>` : ''}${oral(sc)}${sc.type === 'fight' && REPLIQUES[sc.id] ? `<h3>Répliques à jouer</h3>${REPLIQUES[sc.id].map(([i, t], k) => `<p class="mlire ${(fight().round - 1) % REPLIQUES[sc.id].length === k ? 'dit' : ''}"><b>${esc(sc.foes[i].n)}.</b> ${esc(t)}</p>`).join('')}` : ''}${vide || sc.type === 'lieux' ? '' : notes(sc)}${nx ? `<p class="mnext">Ensuite : <b>${esc(nx.t)}</b></p>` : ''}</section>
  <section class="mjeu" data-col="jeu">${S.roll ? rollView() : vide ? `<div class="mnotes">${notes(sc)}</div>` : `<div class="miroir-mj">${VIEW[sc.type](sc)}</div>`}
  ${sc.type === 'puzzle' && !pz(sc.id).ok ? `<div class="moutils">${sc.kind === 'riddle' ? '' : btn('notes', 'Cacher mes notes')}${btn('hint', `Indice (${pz(sc.id).hints}/${sc.hints.length})`)}${btn('solve', 'Résoudre', 'fort')}</div>` : ''}${sc.type === 'fight' && !fight().done ? `<div class="moutils">${btn('win', 'Terminer le combat')}</div>` : ''}
  </section><section class="mcarte" data-col="carte">${carteMJ(sc)}</section></main>`}${onglet ? `<main class="table" data-col="table"><section class="mnotes">${notes(sc)}</section><section class="mnotes"><h3>À tout moment, si…</h3>${cas(DIRE_PARTOUT)}</section><aside><h3>Bourse commune</h3><div class="mh">${btn('or:-5', '−5')}<b>${S.or} couronnes</b>${btn('or:5', '+5')}</div><h3>Héros</h3>${S.heroes.map((h, i) => `<div class="mh"><strong>${esc(nom(h))}</strong> <small>${species(h).n}, ${career(h).n}</small><div>${btn(`hp:${i}:-1`, '−')}<b>${hp(h)}/${maxHp(h)}</b>${btn(`hp:${i}:1`, '+')} <span>Destin</span>${btn(`fp:${i}:-1`, '−')}<b>${fate(h)}</b>${btn(`fp:${i}:1`, '+')}</div><p>${Object.keys(STATS).map(k => `${STATS[k]} ${stat(h, k)}`).join(', ')}</p>${h.lot.voc ? `<p><b>Vocation.</b> ${vocation(h, h.lot.voc)}</p>` : ''}${h.lot.sec ? `<p><b>Secret.</b> ${SECRETS[h.lot.sec - 1]}</p>` : ''}${h.lot.obj ? `<p><b>Objet.</b> ${TRINKETS[h.lot.obj - 1]}</p>` : ''}${(h.inv || []).map((k, n) => `<p class="mobj"><b>${ITEMS[k].n}.</b> ${ITEMS[k].d} ${ITEMS[k].use ? btn(`use:${i}:${n}`, 'Utiliser') : ''}${btn(`donne:${i}:${n}`, 'Donner')}</p>`).join('')}${h.lot.lien ? `<p><b>Lien.</b> ${esc(lien(i, h.lot.lien))}</p>` : ''}</div>`).join('')}
  <h3>Jet libre</h3><div class="mlibre"><select data-f="h">${S.heroes.map((h, i) => `<option value="${i}" ${free.h == i ? 'selected' : ''}>${esc(nom(h))}</option>`).join('')}</select><select data-f="s">${Object.entries(STATS).map(([k, n]) => `<option value="${k}" ${free.s === k ? 'selected' : ''}>${n}</option>`).join('')}</select><select data-f="d">${[[7, 'Facile, 7'], [9, 'Difficile, 9'], [11, 'Héroïque, 11']].map(([v, n]) => `<option value="${v}" ${free.d == v ? 'selected' : ''}>${n}</option>`).join('')}</select>${btn(`free:${free.h}:${free.s}:${free.d}`, 'Lancer', 'fort')}</div>
  <h3>Aller à</h3><select id="saut">${SCENES.map((s, i) => `<option value="${i}" ${i === S.i ? 'selected' : ''}>${ACTS[s.act].n.split(' ')[0]} : ${esc(s.t)}</option>`).join('')}</select>
  <h3>Sauvegarde</h3><p>${btn('save', 'Enregistrer (S)')} ${btn('open', 'Charger (O)')}</p>
  <p>${btn('reset', 'Nouvelle partie', '', 'data-sur="1"')}</p></aside></main>` : ''}`
  clock()
}
const clock = () => { const t = $('#mj time'); if (t) { const m = Math.floor((Date.now() - t0) / 60000); t.textContent = `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` } }

// ── Entrées
// Le menu se replie dès qu'on clique ailleurs, et ne garde pas le clavier
$('#aide').addEventListener('toggle', () => { $('#aide summary').blur(); const b = $('#aide [data-a="reset"]'); b.classList.remove('sur'); b.textContent = 'Nouvelle partie' })
addEventListener('click', e => {
  if (!e.target.closest('#aide')) $('#aide').open = false
  const b = e.target.closest('[data-a]'); if (!MJ) Son.start(); if (!b || b.disabled) return
  if (b.dataset.sur && !b.classList.contains('sur')) { b.classList.add('sur'); b.textContent = 'Cliquer encore pour tout effacer'; return }
  const [n, ...a] = b.dataset.a.split(':'); b.blur?.(); dispatch(n, a)
})
addEventListener('input', e => { const n = e.target.dataset?.n; if (n != null) dispatch('name', [n, e.target.value], 'local') })
if (MJ) addEventListener('focusout', e => { if (e.target.dataset?.n) setTimeout(renderMJ) })
addEventListener('change', e => { if (e.target.id === 'fichier') { const f = e.target.files[0]; e.target.value = ''; if (f) load(f); return }
  if (e.target.id === 'saut') { const v = e.target.value; e.target.blur(); dispatch('go', [v]) }
  const f = e.target.dataset?.f; if (f) { free[f] = e.target.value; e.target.blur(); renderMJ() } })
addEventListener('keydown', e => {
  if (e.target.matches('input,select')) { if (e.key === 'Enter') e.target.blur(); return }
  if (e.metaKey || e.ctrlKey || e.altKey || LIVRET) return
  if (!MJ) Son.start()
  const k = /^Digit[1-6]$/.test(e.code) ? e.code[5] : e.key.length === 1 ? e.key.toLowerCase() : e.key, r = S.roll, busy = !r && !S.carte && !S.carnet && !tableau() && ((scene().type === 'fight' && !fight().done) || (scene().type === 'puzzle' && !pz(scene().id).ok))
  const map = { ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev', Backspace: 'back', z: 'undo', Escape: 'cancel', d: 'fate', i: scene().type === 'puzzle' && 'hint', n: 'mj', f: 'full', m: 'son', t: 'texte', l: 'lum', s: 'save', o: 'open', c: 'carte', e: 'carnet' }
  const sc = scene(), p = !r && !S.carte && !S.carnet && sc.type === 'puzzle' && sc.kind !== 'riddle' ? pz(sc.id) : null
  if (/^[1-6]$/.test(k) && r) dispatch('die', [k])
  else if (p && !p.ok && sc.vis && p.vis < sc.vis.length) { if (k === ' ' && !e.repeat) dispatch('vis'); else if (MJ && !rideau(sc) && k === 'ArrowRight') dispatch('next') }
  else if (p && !p.ok && /^[1-6]$/.test(k)) { if (!e.repeat && +k <= (sc.cards || sc.mirrors).length) dispatch(sc.cards ? 'card' : 'mir', [k - 1]) }
  else if (p && !p.ok && k === 'Backspace') { if (sc.cards) dispatch('effacer') }
  else if (p && !p.ok && (!MJ || rideau(sc)) && ['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', 's', 'o', 'n'].includes(k)) { /* le clavier est aux joueurs : rien ne doit quitter l'énigme */ }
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
  const puis = (s, k, v) => { const t = (s.opts[k].puis || DIRE[s.id].suites?.[k])?.[v]; return t ? ` <i>Puis : ${esc(t)}</i>` : '' }
  document.body.className = 'livret'
  $('#mj').innerHTML = `<h1>Même pas morts !</h1><p>Livret du maître de jeu. Contient toutes les solutions.</p><h2>La règle</h2><p>Deux dés + caractéristique, contre une difficulté de 7 (facile), 9 (difficile) ou 11 (héroïque). Manqué de 1 ou 2 : réussite, à un prix. Double 6 : exploit. Double 1 : catastrophe. Un point de Destin permet de relancer, ou de se relever à 6 Blessures.</p><h3>À tout moment, si…</h3>${cas(DIRE_PARTOUT)}${SCENES.map((s, i) => `<article>${!i || SCENES[i - 1].act !== s.act ? `<h2>${ACTS[s.act].n} : ${ACTS[s.act].t}</h2>` : ''}<h3>${esc(s.t)} <small>${s.notes.min}</small></h3>${oral(s)}${notes(s)}${s.type === 'fight' ? `<p>${s.foes.map(f => `${f.n} : ${f.hp} Blessures, défense ${f.def}, dégâts ${f.dmg}, ${f.atk} attaque${f.atk > 1 ? 's' : ''}`).join('. ')}.</p>` : ''}${(s.lieux || []).filter(l => l.p && !l.ailleurs).map(l => `<h3>${esc(l.n)}</h3>${(RECIT['lieu:' + l.id] || l.p).concat(l.q).map(t => phrase(t)).join('')}${cas(l.gens)}${l.vers ? `<p><b>Pistes.</b> ${l.vers.map(([id, t]) => `${esc(t)} : ${esc(s.lieux.find(x => x.id === id).n)}`).join('. ')}.</p>` : ''}`).join('')}${s.opts ? '<h3>Selon le résultat</h3>' : ''}${(s.opts || []).map((o, k) => `<p><b>${esc(o.t)}</b>${o.s ? ` (${STATS[o.s]} ${o.d})` : ''} ${o.r ? `${o.r.map(esc).join(' ')}${puis(s, k, 'ok')}` : `<br>Réussite : ${esc(o.ok)}${puis(s, k, 'ok')}${o.prix ? `<br>À un prix : ${esc(o.prix)}${puis(s, k, 'prix')}` : ''}${o.ko ? `<br>Échec${o.dmg ? ` (−${o.dmg})` : ''} : ${esc(o.ko)}${puis(s, k, 'ko')}` : ''}`}</p>`).join('')}</article>`).join('')}`
} else if (MJ) {
  document.body.className = 'mj'; document.title = 'Notes du MJ, ne pas projeter'
  $('#mj').className = 'seul'; $('#mj').innerHTML = '<p>En attente du spectacle. Ouvrez cette fenêtre depuis le jeu, avec la touche N.</p>'
  const hello = () => window.opener?.postMessage({ tn: 'hello' }, '*'); hello(); setInterval(() => { clock(); hello() }, 2000)
} else { Peinture.init($('#peinture')); Decor.init($('#decor'), $('#poussiere')); Figures.init($('#figures')); if (S.i) S.roll = null; render() }
