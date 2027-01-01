// Illustrations facultatives : scène → [fichier de images/, réglages]. Absentes, les décors dessinés restent.
// x, y : décalage en % ; z : zoom ; m : miroir ; l : luminosité ; seul : remplace aussi la figure en relief.
const PEINTURES = {
  titre: ['toits', { l: .85 }], monde: ['brume'], heros: ['taverne', { l: .45 }], morgue: ['couloir'], anselm: ['chapelle-morr', { l: .6 }],
  ville: ['ruelle', { l: .7 }], auberge: ['taverne', { l: .75 }], souvenirs: ['taverne', { l: .4 }], echoppe: ['place', { l: .6 }], kessel: ['bibliotheque'],
  squelettes: ['squelettes', { l: .6 }], coffre: ['bibliotheque', { l: .6 }], registre: ['bibliotheque'], incendie: ['incendie', { l: .7 }], fin1: ['brume', { l: .6 }],
  // lieux d'Altdorf
  griffon: ['taverne', { l: .7 }], boutique: ['place', { l: .5 }], marches: ['toits', { l: .6 }], temple: ['chapelle-morr', { l: .7 }], marche: ['place', { l: .75 }], quais: ['brume', { l: .75 }],
  logis: ['ruelle', { l: .5 }], egouts: ['rats', { l: .65 }], apothicaire: ['bibliotheque', { l: .8 }], guet: ['garde-ville', { l: .7 }],
  peniche: ['goule', { l: .6 }], equipage: ['goule', { l: .55 }], naufrage: ['goule', { l: .5 }], fin1b: ['brume', { l: .6 }], cercueils: ['chapelle-morr', { l: .65 }], miroir: ['chapelle-morr', { l: .5 }], porteurs: ['chapelle-morr', { l: .55 }], fin1c: ['chapelle-morr', { l: .55 }],
  tournee: ['taverne', { l: .75 }], payeur: ['taverne', { l: .6 }], fin1d: ['taverne', { l: .55 }],
  reveil: ['cathedrale', { l: .8 }], chapelle: ['cathedrale', { l: .6 }], village: ['hameau', { l: .65 }], chevalier: ['chateau', { l: .5 }], yasmina: ['bivouac', { l: .6 }], bazar: ['bivouac', { l: .7 }],
  cimetiere: ['goule', { l: .6, m: 1 }], dame: ['dame', { l: .6, m: 1, z: 1.3, x: 8, y: 14 }], crypte: ['couloir', { l: .6 }], scorpion: ['tombeau', { l: .55 }], coeur: ['sarcophage', { l: .8 }],
  poursuite: ['corbillard', { l: .7, z: 1.5, x: 22, y: 20 }], fin2: ['champs', { l: .5 }],
  khemri: ['khemri', { l: .68 }], settra: ['colosse', { l: .72, z: 1.3, x: 14, y: 8, seul: 1 }], verite: ['sphinx', { l: .5 }], reine: ['reine', { l: .68, m: 1, z: 1.3, x: 14, y: 12, seul: 1 }],
  pyramide: ['bassin', { l: .7 }], couloir: ['salle', { l: .55 }], jarres: ['sarcophage', { l: .5 }], pesee: ['sphinx', { l: .5 }], momies: ['garde', { l: .6 }], derniere: ['portail', { l: .6 }], offre: ['portail', { l: .6 }],
  rituel: ['rituel', { l: .6 }], boss: ['chaos', { l: .6 }], epilogue: ['taverne', { l: .75 }], fin3: ['khemri', { l: .5 }],
}

const Peinture = (() => {
  let el, n = 0
  const vu = {} // fichier → image chargée, ou false si elle manque
  const charger = f => new Promise(r => { if (f in vu) return r(vu[f]); const i = new Image(); i.onload = () => r(vu[f] = i); i.onerror = () => r(vu[f] = false); i.src = `images/${f}.jpg` })
  const vider = () => [...el.querySelectorAll('.toile')].forEach(t => { t.classList.remove('la'); setTimeout(() => t.remove(), 1400) })
  const go = async id => {
    const moi = ++n, [f, o = {}] = PEINTURES[id] || []
    const ok = f && await charger(f); if (moi !== n) return
    vider(); document.body.classList.toggle('peint', !!ok); document.body.classList.add('pret'); document.body.classList.toggle('sansfig', !!(ok && o.seul)); if (!ok) return
    const t = document.createElement('div'); t.className = 'toile'
    t.innerHTML = `<div style="background-image:url(images/${f}.jpg);filter:brightness(${Math.min(1.15, (o.l ?? .85) * 1.3)});transform:translate(${o.x || 0}%,${o.y || 0}%) scale(${(o.m ? -1 : 1) * (o.z || 1)},${o.z || 1})"></div>`
    el.prepend(t); t.offsetWidth; t.classList.add('la')
  }
  const eclat = ([r, g, b], a) => { const e = el?.querySelector('.eclat'); if (e && document.body.classList.contains('peint')) { e.style.background = `rgb(${r * 255},${g * 255},${b * 255})`; e.animate([{ opacity: a * .6 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }) } }
  const init = e => { el = e; [...new Set(Object.values(PEINTURES).map(p => p[0]))].forEach((f, i) => setTimeout(() => charger(f), 1500 + i * 120)) }
  return { init, go, eclat }
})()
