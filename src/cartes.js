// Cartes dessinées à l'encre sur parchemin, une par histoire. Les lieux sont posés dessus en pourcentage.
const PLANS = (() => {
  let g = 7; const al = (a = 0, b = 1) => { g = (g * 16807) % 2147483647; return a + (b - a) * (g / 2147483647) }
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
  const maison = (x, y, s) => { const w = s * al(.8, 1.3), h = s * al(.5, .8), t = s * al(.5, .9), c = ['#b9603f', '#a5523a', '#8f4a3a', '#7c5a48'][Math.floor(al(0, 4))]
    return `<path fill="#ead6a6" d="M${x - w / 2} ${y}v${-h}h${w}v${h}Z"/><path fill="${c}" d="M${x - w / 2 - 2} ${y - h}L${x} ${y - h - t}L${x + w / 2 + 2} ${y - h}Z"/>` }
  const arbre = (x, y, s) => `<path fill="none" d="M${x} ${y}v${-s * .5}"/><path fill="#7f8b52" d="M${x} ${y - s * 1.7}q${s * .9} ${s * .5} ${s * .55} ${s * 1.1}q${-s * .55} ${s * .35} ${-s * 1.1} 0q${-s * .35} ${-s * .6} ${s * .55} ${-s * 1.1}Z"/>`
  const sapin = (x, y, s) => `<path fill="#66774a" d="M${x} ${y - s * 2}l${s * .7} ${s * 1.1}h${-s * .3}l${s * .45} ${s * .7}h${-s * 1.7}l${s * .45} ${-s * .7}h${-s * .3}Z"/>`
  const titre = (x, y, l, t, s) => `<g transform="translate(${x} ${y})"><path fill="#e8cf97" d="M${-l} -22H${l}l14 22-14 22H${-l}l-14-22Z"/><text y="9" text-anchor="middle" font-family="Pirata One" font-size="32" stroke="none" fill="#5a1a10">${t}</text><text y="44" text-anchor="middle" font-family="Alegreya" font-style="italic" font-size="17" stroke="#e0c78f" stroke-width="7" paint-order="stroke" fill="#4a2a14">${s}</text></g>`
  const rose = (x, y) => `<g transform="translate(${x} ${y})"><circle r="30" fill="none"/><circle r="25" fill="none" stroke-dasharray="2 4"/>${[0, 90, 180, 270].map(a => `<path transform="rotate(${a})" fill="#5a2413" d="M0-42L6-7 0 0Z"/><path transform="rotate(${a})" fill="#ead6a6" d="M0-42L-6-7 0 0Z"/>`).join('')}<text y="-46" text-anchor="middle" font-family="Pirata One" font-size="18" stroke="none" fill="#5a1a10">N</text></g>`
  // Un bord déchiré, une teinte par époque, et l'encre qui tremble un peu
  const feuille = (k, papier, dessin) => { let d = ''; const B = [[0, 0, 1, 0, 25], [1, 0, 0, 1, 16], [1, 1, -1, 0, 25], [0, 1, 0, -1, 16]]
    B.forEach(([x, y, dx, dy, n]) => { for (let i = 0; i < n; i++) { const e = al(4, 17), px = 1000 * (x + dx * i / n), py = 640 * (y + dy * i / n); d += `${d ? 'L' : 'M'}${(Math.abs(dy) ? (x ? 1000 - e : e) : Math.min(990, Math.max(10, px))).toFixed(1)} ${(Math.abs(dx) ? (y ? 640 - e : e) : Math.min(630, Math.max(10, py))).toFixed(1)}` } })
    return `<svg viewBox="0 0 1000 640" aria-hidden="true"><defs><filter id="encre${k}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${k + 3}"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>
    <filter id="grain${k}"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="5" seed="${k + 8}"/><feColorMatrix values="0 0 0 0 .36 0 0 0 0 .2 0 0 0 0 .07 0 0 0 1.5 -.55"/></filter>
    <radialGradient id="vieux${k}" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#6b3a14" stop-opacity="0"/><stop offset="1" stop-color="#4a230a" stop-opacity=".72"/></radialGradient><clipPath id="bord${k}"><path d="${d}Z"/></clipPath></defs>
    <g clip-path="url(#bord${k})"><rect width="1000" height="640" fill="${papier}"/><rect width="1000" height="640" filter="url(#grain${k})" opacity=".75"/><g filter="url(#encre${k})" stroke="#4a2a14" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${dessin}</g><rect width="1000" height="640" fill="url(#vieux${k})"/><path d="M333 0V640M667 0V640M0 320H1000" stroke="#5a3212" stroke-opacity=".2" stroke-width="3" fill="none"/></g></svg>` }

  // Altdorf : le fleuve, l'enceinte, les toits
  const reik = t => [430 + 250 * t + 70 * Math.sin(t * 5), 640 * t], loin = (x, y, m) => { for (let t = 0; t <= 1; t += .02) { const [a, b] = reik(t); if (Math.hypot(a - x, b - y) < m) return false } return true }
  const berge = d => seq(26, i => { const [x, y] = reik(i / 25); return `${i ? 'L' : 'M'}${(x + d).toFixed(0)} ${y.toFixed(0)}` })
  const mur = seq(40, i => { const a = i / 40 * 6.283; return `${i ? 'L' : 'M'}${(500 + 462 * Math.cos(a)).toFixed(0)} ${(325 + 285 * Math.sin(a)).toFixed(0)}` }) + 'Z'
  const villes = Array.from({ length: 520 }, () => [al(55, 945), al(70, 610)]).filter(([x, y]) => Math.hypot((x - 500) / 440, (y - 325) / 262) < 1 && loin(x, y, 52)).sort((a, b) => a[1] - b[1])
  const ville = feuille(0, '#dcc08a', `<path d="${berge(-28)}" fill="none" stroke="#5d8590" stroke-width="58" stroke-opacity=".55"/><path d="${berge(-57)}" fill="none"/><path d="${berge(1)}" fill="none"/>${seq(16, i => { const [x, y] = reik(i / 16 + .03); return `<path fill="none" stroke="#3f6672" d="M${x - 40} ${y}q7-6 14 0t14 0"/>` })}
    <path d="${mur}" fill="none" stroke-width="9" stroke="#6b4526"/><path d="${mur}" fill="none" stroke-width="3" stroke="#e2c68e" stroke-dasharray="7 6"/>${seq(14, i => { const a = i / 14 * 6.283 + .1, x = 500 + 462 * Math.cos(a), y = 325 + 285 * Math.sin(a); return `<path fill="#c9a870" d="M${x - 10} ${y + 10}v-26h20v26Z"/><path fill="#8f3c2a" d="M${x - 13} ${y - 16}L${x} ${y - 38}L${x + 13} ${y - 16}Z"/>` })}
    ${villes.map(([x, y]) => maison(x, y, 19)).join('')}${[[.3, 1], [.62, 1]].map(([t]) => { const [x, y] = reik(t); return `<path fill="#c9a870" d="M${x - 74} ${y - 9}q46-15 92 0v18q-46-15-92 0Z"/><path fill="none" d="M${x - 50} ${y + 2}v9M${x - 28} ${y}v9M${x - 6} ${y + 2}v9"/>` }).join('')}
    ${titre(185, 60, 128, 'Altdorf', 'quartier des Tanneurs et alentours')}${rose(925, 74)}`)

  // Saint-Mouron : champs, bois, chemins, et le château sur sa butte
  const champs = [[690, 470, 120, 70, 8], [820, 420, 110, 60, -12], [170, 520, 120, 66, -6], [330, 560, 130, 60, 5], [560, 560, 120, 62, -4], [180, 190, 100, 54, 10], [660, 250, 90, 50, -10], [930, 300, 80, 56, 6]]
  const pres = Array.from({ length: 74 }, () => [al(330, 700), al(36, 148)]).sort((a, b) => a[1] - b[1]), epars = Array.from({ length: 34 }, () => [al(40, 960), al(190, 615)]).sort((a, b) => a[1] - b[1])
  const village = feuille(1, '#dfc992', `${champs.map(([x, y, w, h, r], i) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${i % 2 ? '#c9b25c' : '#a9ab63'}" fill-opacity=".75"/>${seq(7, k => `<path fill="none" stroke-opacity=".5" d="M${-w / 2 + 4} ${-h / 2 + 7 + k * h / 7.5}h${w - 8}"/>`)}</g>`).join('')}
    <path d="M0 330Q70 250 130 300T270 410T420 470T640 620" fill="none" stroke="#5d8590" stroke-width="17" stroke-opacity=".7"/><path d="M470 300Q400 360 250 400M470 300Q600 220 770 170M470 300Q390 210 300 170M470 300Q560 400 620 450M620 450Q740 400 840 350M470 300Q490 200 500 110M620 450Q700 560 760 640" fill="none" stroke="#8b6238" stroke-width="7" stroke-opacity=".75" stroke-dasharray="1 9"/>
    <path fill="#c4b06f" d="M640 190Q700 120 780 100Q870 112 920 190Q790 218 640 190Z"/><path fill="none" stroke-opacity=".5" d="M670 184q20-30 50-46M890 182q-16-30-44-46M700 192q14-20 30-30"/>
    ${pres.map(([x, y]) => sapin(x, y, al(13, 19))).join('')}${epars.map(([x, y]) => arbre(x, y, al(9, 13))).join('')}${seq(16, i => { const a = i / 16 * 6.283, d = al(70, 112); return maison(470 + Math.cos(a) * d * 1.35, 330 + Math.sin(a) * d * .7, 21) })}
    <path fill="#ead6a6" d="M905 560v-40h26v40Z"/>${seq(18, i => `<path fill="none" d="M${262 + (i % 6) * 17} ${196 + Math.floor(i / 6) * 15}v-9M${258 + (i % 6) * 17} ${191 + Math.floor(i / 6) * 15}h8"/>`)}
    <g transform="translate(170 500)"><path fill="#d8bd84" d="M-14 30L-9-16H9L14 30Z"/><path fill="#8f4a3a" d="M-12-16L0-34L12-16Z"/>${[20, 110, 200, 290].map(a => `<path transform="translate(0 -18) rotate(${a})" fill="#ead6a6" d="M0 0H44V9H8Z"/>`).join('')}</g>
    ${titre(160, 60, 124, 'Saint-Mouron', 'duché sans importance')}${rose(925, 74)}`)

  // La Pyramide noire, en coupe
  const salle = (x, y, w, h) => `<path fill="#e5cd95" d="M${x - w / 2} ${y + h / 2}v${-h}h${w}v${h}Z"/><path fill="none" stroke-opacity=".5" d="M${x - w / 2 + 6} ${y + h / 2}v${-h + 6}M${x + w / 2 - 6} ${y + h / 2}v${-h + 6}"/>`
  const voie = d => `<path d="${d}" fill="none" stroke="#4a2a14" stroke-width="23"/><path d="${d}" fill="none" stroke="#e5cd95" stroke-width="18"/>`
  const pyramide = feuille(2, '#cdb27c', `<path fill="#b8995e" d="M0 585q250-22 500-6t500-4V640H0Z"/><path fill="#3a3436" d="M500 34L955 590H45Z"/>${seq(20, i => { const y = 62 + i * 27, w = (y - 34) * .8185; return `<path fill="none" stroke="#6d6265" stroke-width="1" d="M${500 - w} ${y}H${500 + w}"/>${seq(Math.floor(w / 26), k => `<path fill="none" stroke="#6d6265" stroke-width="1" d="M${500 - w + k * 52 + (i % 2) * 24 + 12} ${y}v27"/>`)}` })}
    ${voie('M300 575V470H460V330H500V150')}${voie('M500 520V470H650V400')}${voie('M650 470H760V525')}${voie('M300 560H240')}
    ${salle(300, 470, 130, 82)}${salle(650, 398, 140, 88)}${salle(460, 322, 130, 78)}${salle(760, 526, 110, 72)}${salle(500, 526, 130, 76)}${salle(240, 560, 110, 62)}<path fill="#e5cd95" d="M500 74L572 184H428Z"/>
    <path fill="none" stroke="#3f8a55" stroke-width="2.4" d="M500 30V6M478 32L462 14M522 32L538 14M462 48L440 36M538 48L560 36"/>${seq(7, i => `<path fill="none" stroke="#5a2413" d="M${60 + i * 24} 196q6-12 12 0t12 0"/>`)}
    ${titre(160, 84, 118, 'La Pyramide noire', 'vue en coupe, excusez les taches')}${rose(915, 100)}`)
  return [ville, village, pyramide]
})()
