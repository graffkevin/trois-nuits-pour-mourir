// Illustrations facultatives : scène → [fichier de images/, réglages]. Absentes, les décors dessinés restent.
// x, y : décalage en % ; z : zoom ; c : point de l'image à centrer (0 à 1) ; m : miroir ; l : luminosité ; f : filtre en plus.
// Une règle pour tout le jeu : sur une illustration, pas de figure en relief par-dessus.
const PEINTURES = {
  titre: ['toits', { l: .85 }], monde: ['brume'], heros: ['taverne', { l: .45 }], morgue: ['morgue', { l: 1.15 }], anselm: ['morgue-vide', { l: 1.15 }],
  ville: ['ruelle', { l: .7 }], auberge: ['taverne', { l: .75, z: 1.6, c: [.44, .36] }], souvenirs: ['taverne', { l: .4 }], echoppe: ['taverne', { l: .6, z: 2.1, c: [.27, .5] }], kessel: ['bibliotheque'],
  squelettes: ['bibliotheque', { l: .5 }], coffre: ['bibliotheque', { l: .6 }], registre: ['bibliotheque'], incendie: ['brasier', { l: .8 }], fin1: ['maison-en-feu', { l: .75 }],
  // lieux d'Altdorf
  griffon: ['taverne', { l: .7, z: 1.6, c: [.44, .36] }], boutique: ['taverne', { l: .6, z: 2.1, c: [.27, .5] }], marches: ['manoir', { l: .5, z: 2.5, c: [.2, .3], f: 'saturate(.5)' }], temple: ['chapelle-morr', { l: .75, m: 1, z: 1.8, c: [.72, .45] }], marche: ['place', { l: .75 }], quais: ['epaves', { l: .95, z: 1.25, c: [.4, .55] }],
  logis: ['escalier', { l: .85, z: 2.8, c: [.8, .55] }], egouts: ['galerie', { l: 1.1, z: 1.25, c: [.5, .5], f: 'sepia(.7) hue-rotate(60deg) saturate(1.5)' }], apothicaire: ['bocaux', { l: 1, z: 1.7, c: [.3, .6] }], guet: ['garde-ville', { l: .7, z: 2.2, c: [.3, .5] }],
  peniche: ['vaisseau', { l: 1.1, z: 2.6, c: [.42, .4] }], equipage: ['epaves', { l: .7, z: 2.2, c: [.27, .5] }], naufrage: ['vaisseau', { l: .9, z: 3, c: [.42, .42] }], fin1b: ['epaves', { l: 1.1, z: 1.6, c: [.5, .55] }], cercueils: ['chapelle-morr', { l: .65, m: 1, z: 1.8, c: [.72, .45] }], miroir: ['chapelle-morr', { l: .55, m: 1, z: 1.8, c: [.72, .45] }], porteurs: ['chapelle-morr', { l: .5, m: 1, z: 1.8, c: [.72, .45] }], fin1c: ['chapelle-morr', { l: .8, m: 1, z: 1.8, c: [.72, .45] }],
  tournee: ['taverne', { l: .75, z: 1.6, c: [.44, .36] }], payeur: ['taverne', { l: .6, z: 1.6, c: [.44, .36] }], fin1d: ['taverne', { l: .55, z: 1.6, c: [.44, .36] }],
  reveil: ['cathedrale', { l: .8 }], chapelle: ['cathedrale', { l: .6 }], village: ['hameau', { l: .65 }], chevalier: ['chateau', { l: .5 }], yasmina: ['bivouac', { l: .6 }], bazar: ['bivouac', { l: .7 }],
  cimetiere: ['goule', { l: .6, m: 1 }], dame: ['dame', { l: .6, m: 1, z: 1.3, x: 8, y: 14 }], crypte: ['couloir', { l: .6 }], scorpion: ['tombeau', { l: .55 }], coeur: ['sarcophage', { l: .8 }],
  poursuite: ['corbillard', { l: .7, z: 1.5, x: 22, y: 20 }], fin2: ['champs', { l: .5 }],
  khemri: ['khemri', { l: .68 }], settra: ['colosse', { l: .72, z: 1.3, x: 14, y: 8 }], verite: ['sphinx', { l: .5 }], reine: ['reine', { l: .68, m: 1, z: 1.3, x: 14, y: 12 }],
  pyramide: ['bassin', { l: .7 }], couloir: ['salle', { l: .55 }], jarres: ['sarcophage', { l: .5 }], pesee: ['sphinx', { l: .5 }], momies: ['garde', { l: .6 }], derniere: ['portail', { l: .6 }], offre: ['portail', { l: .6 }],
  rituel: ['rituel', { l: .6 }], boss: ['chaos', { l: .6 }], epilogue: ['taverne', { l: .75 }], fin3: ['khemri', { l: .5 }],
}

// Portraits d'ennemis : [fichier, centre x, centre y, largeur vue (0 à 1), miroir]
const VIGNETTES = {
  'Porte-hache': ['squelettes', .317, .43, .17], 'Porte-bouclier': ['squelettes', .69, .43, .17], 'Gardien à la faux': ['squelettes', .505, .43, .17],
  'Porteur de gauche': ['squelettes', .69, .43, .17, 1], 'Porteur de droite': ['squelettes', .317, .43, .17, 1], 'Maître de cérémonie': ['squelettes', .505, .43, .17, 1],
  'Rameur noyé': ['goule', .25, .25, .17], 'Rameuse noyée': ['goule', .25, .25, .17, 1], 'Le capitaine': ['goule', .26, .36, .36],
}

const Peinture = (() => {
  let el, n = 0
  const vu = {} // fichier → image chargée, ou false si elle manque
  const charger = f => new Promise(r => { if (f in vu) return r(vu[f]); const i = new Image(); i.onload = () => { r(vu[f] = i); if (scene().type === 'fight' && !MJ && Object.values(VIGNETTES).some(v => v[0] === f)) render() }; i.onerror = () => r(vu[f] = false); i.src = `images/${f}.jpg` })
  const vider = () => [...el.querySelectorAll('.toile')].forEach(t => { t.classList.remove('la'); setTimeout(() => t.remove(), 1400) })
  const go = async id => {
    const moi = ++n, [f, o = {}] = PEINTURES[id] || []
    const ok = f && await charger(f); if (moi !== n) return
    vider(); document.body.classList.toggle('peint', !!ok); document.body.classList.add('pret'); if (!ok) return
    const z = o.z || 1, [x, y] = o.c ? [(.5 - o.c[0]) * z * (o.m ? -100 : 100), (.5 - o.c[1]) * z * 100] : [o.x || 0, o.y || 0]
    const t = document.createElement('div'); t.className = 'toile'
    t.innerHTML = `<div style="background-image:url(images/${f}.jpg);filter:brightness(${Math.min(1.15, (o.l ?? .85) * 1.3)}) ${o.f || ''};transform:translate(${x}%,${y}%) scale(${o.m ? -z : z},${z})"></div>`
    el.prepend(t); t.offsetWidth; t.classList.add('la')
  }
  const vignette = (n, cls = '') => { const v = VIGNETTES[n]; if (!v || MJ || LIVRET || !vu[v[0]]) return ''
    const [f, x, y, l, m] = v, h = l * 16 / 9, p = (c, t) => (c - t / 2) / (1 - t) * 100
    return `<div class="vignette ${cls}"><div style="background:url(images/${f}.jpg) ${p(x, l)}% ${p(y, h)}%/${100 / l}% auto${m ? ';transform:scaleX(-1)' : ''}"></div></div>` }
  const eclat = ([r, g, b], a) => { const e = el?.querySelector('.eclat'); if (e && document.body.classList.contains('peint')) { e.style.background = `rgb(${r * 255},${g * 255},${b * 255})`; e.animate([{ opacity: a * .6 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }) } }
  const init = e => { el = e; [...new Set([...Object.values(PEINTURES), ...Object.values(VIGNETTES)].map(p => p[0]))].forEach((f, i) => setTimeout(() => charger(f), 1500 + i * 120)) }
  return { init, go, eclat, vignette }
})()
