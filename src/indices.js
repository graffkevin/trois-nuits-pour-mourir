// Carnet d'enquête de la soirée 1 : ce que les joueurs ont vraiment appris, noté tout seul.
// par : ce qui donne l'indice. 'vu:scène' = scène atteinte, 'pz:scène' = énigme résolue, [scène, action, 'tout'] = action tentée ('tout' : même ratée)
// ou : rappel pour le MJ, l'endroit où le trouver
const INDICES = [
  { q: 'Qui ?', t: 'Un homme maigre, tout en noir, vous a payé à boire toute la soirée.', ou: 'Griffon Borgne, en parlant à Greta', par: [['auberge', 'Négocier avec Greta', 'tout']] },
  { q: 'Qui ?', t: 'L’homme en noir a acheté trois doses de poison.', ou: 'Apothicaire', par: [['ville', 'Demander qui a acheté du poison']] },
  { q: 'Qui ?', t: 'L’homme en noir a payé vos obsèques la veille de votre mort.', ou: 'Temple, registre des morts', par: [['ville', 'Lire le registre des morts', 'ok']] },
  { q: 'Qui ?', t: 'L’homme en noir vous a déposés sur les marches de la maison Kessel.', ou: 'Caserne du guet, rapport de la nuit', par: [['ville', 'Lire le rapport de la nuit']] },
  { q: 'Qui ?', t: 'Quelqu’un signe « V. ».', ou: 'Chez vous, ou journal du baron', par: [['ville', 'Récupérer vos économies'], 'vu:incendie'] },
  { q: 'Que s’est-il passé ?', t: 'Vous avez signé un contrat.', ou: 'Griffon Borgne', par: [['auberge', 'Interroger les ivrognes', 'tout'], ['auberge', 'Fouiller votre table d’hier', 'tout'], 'pz:souvenirs'] },
  { q: 'Que s’est-il passé ?', t: 'Vous avez volé une chèvre. Elle s’appelle Volkmar.', ou: 'Griffon Borgne', par: ['vu:souvenirs'] },
  { q: 'Que s’est-il passé ?', t: 'Vous avez bu dans une coupe en or, au fond d’une cave.', ou: 'Souvenirs remis dans l’ordre', par: ['pz:souvenirs'] },
  { q: 'Que s’est-il passé ?', t: 'Vous êtes morts empoisonnés.', ou: 'Temple, apothicaire, ou journal du baron', par: [['ville', 'Lire le registre des morts'], ['ville', 'Demander qui a acheté du poison'], ['ville', 'Vous faire ausculter'], 'vu:incendie'] },
  { q: 'Que s’est-il passé ?', t: 'Vous n’êtes pas morts sur les marches : on vous y a posés.', ou: 'Maison Kessel, vos traces dans la neige', par: [['ville', 'Examiner vos traces']] },
  { q: 'La maison Kessel', t: 'Une caisse est arrivée chez Kessel. Petite, très lourde, pleine de sable.', ou: 'Marché, rumeurs, ou quais, batelier', par: [['ville', 'Écouter les rumeurs'], ['ville', 'Faire parler le batelier', 'ok'], 'vu:incendie'] },
  { q: 'La maison Kessel', t: 'Le baron Kessel est mort. Il est entièrement en sable.', ou: 'Dans la maison Kessel', par: ['vu:squelettes', 'pz:coffre'] },
  { q: 'Et maintenant ?', t: 'Quelqu’un vous a fait revenir. Ce n’était pas un remède.', ou: 'Apothicaire, se faire ausculter', par: [['ville', 'Vous faire ausculter']] },
  { q: 'Et maintenant ?', t: 'L’homme en noir part pour la Bretonnie.', ou: 'Dans chacune des quatre fins', par: ['vu:incendie', 'vu:fin1b', 'vu:fin1c', 'vu:fin1d'] },
].map(x => ({ ...x, t: x.t.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') }))
