// Tout le contenu du jeu : textes à lire, notes du MJ, énigmes, combats.
// Pour changer l'histoire, c'est le seul fichier à modifier (puis `./build.sh`).

const STATS = { F: 'Force', A: 'Adresse', S: 'Savoir', P: 'Présence' }

const SPECIES = [
  { n: 'Humain', d: 'Partout chez lui, nulle part à l’abri.', b: {}, fate: 3, note: '3 points de Destin' },
  { n: 'Nain', d: 'Deux cents ans de rancunes, toutes notées.', b: { F: 1 }, fate: 2, note: '+1 Force' },
  { n: 'Halfling', d: 'Six repas par jour, des doigts très agiles.', b: { A: 1 }, fate: 2, note: '+1 Adresse' },
  { n: 'Elfe', d: 'Plus vieux que votre auberge, et il le rappelle.', b: { S: 1 }, fate: 2, note: '+1 Savoir' },
]

// att : caractéristique d'attaque ; dmg : ajouté au dé de dégâts ; k : effet du talent
const CAREERS = [
  { n: 'Soldat', ic: 'epee', s: { F: 3, A: 1, S: 0, P: 1 }, att: 'F', arme: 'Hallebarde', dmg: 3, tal: 'Brise-ligne', td: 'Touche sans jet, dégâts doublés', k: 'hit' },
  { n: 'Chasseur de rats', ic: 'rat', s: { F: 1, A: 2, S: 1, P: 1 }, att: 'A', arme: 'Fronde et gourdin', dmg: 2, tal: 'Petit chien méchant', td: 'L’ennemi visé perd son prochain tour', k: 'stun' },
  { n: 'Apprenti sorcier', ic: 'flamme', s: { F: 0, A: 1, S: 3, P: 1 }, att: 'S', arme: 'Trait de feu', dmg: 2, tal: 'Vent d’Aqshy', td: 'Brûle tous les ennemis', k: 'all' },
  { n: 'Voleur', ic: 'dague', s: { F: 0, A: 3, S: 1, P: 1 }, att: 'A', arme: 'Deux dagues', dmg: 2, tal: 'Coup bas', td: 'Touche sans jet, dégâts doublés', k: 'hit' },
  { n: 'Prêtre de Sigmar', ic: 'marteau', s: { F: 2, A: 0, S: 1, P: 2 }, att: 'F', arme: 'Marteau de guerre', dmg: 2, tal: 'Prière ardente', td: 'Rend 6 Blessures au plus mal en point', k: 'heal' },
  { n: 'Barbier-chirurgien', ic: 'scie', s: { F: 1, A: 2, S: 2, P: 0 }, att: 'A', arme: 'Scie à os', dmg: 2, tal: 'Ça va piquer', td: 'Rend 6 Blessures au plus mal en point', k: 'heal' },
]

// Vocation : le métier voulu passe au dé. {m} : métier demandé, {n} : métier obtenu
// Sur un 1, on hérite du métier opposé dans la liste ; `att` renforce la caractéristique d'attaque
const VOCATIONS = [
  { d: 'Erreur de guichet. Vous aviez demandé {m}. On vous a formé comme {n}.', e: '+1 Destin', autre: 1, fate: 1 },
  { d: 'Renvoyé le premier jour. Vous avez gardé l’uniforme, et couru vite.', e: '+1 Adresse', s: { A: 1 } },
  { d: 'Votre mère raconte partout que vous êtes le meilleur {m} de l’Empire.', e: '+1 Présence', s: { P: 1 } },
  { d: 'Appris par correspondance. Il manquait les pages 40 à 60.', e: '+1 Savoir', s: { S: 1 } },
  { d: 'Employé du mois. Vous étiez le seul employé, et vous portiez les caisses.', e: '+1 Force', s: { F: 1 } },
  { d: 'Un vrai don. Personne ne s’y attendait, vous non plus.', e: '+1 pour attaquer', att: 1 },
]

const SECRETS = [
  'Je dois 200 couronnes à un homme qui collectionne les doigts.',
  'J’ai laissé mourir quelqu’un que je pouvais sauver.',
  'Mon diplôme, mon grade ou mon titre est un faux.',
  'J’ai déjà été marié. Trois fois. En même temps.',
  'J’ai vu un homme-rat dans les égouts. Personne ne me croit.',
  'J’entends parfois une voix de femme dans une langue inconnue.',
]
const TRINKETS = [
  'Une fiole d’eau-de-vie naine. Dissout aussi la rouille.',
  'Un œil de verre qui regarde toujours vers le nord.',
  'Une corde de pendu, réputée porter chance (pas au pendu).',
  'Un poulet vivant. Vous ignorez pourquoi.',
  'Un miroir de poche fêlé.',
  'La clé d’une porte que vous n’avez jamais trouvée.',
]

// Lien avec le joueur assis à gauche ; {x} devient son nom
const LINKS = [
  '{x} vous doit la vie. Vous le rappelez souvent.',
  'Vous avez volé quelque chose à {x}. {x} cherche encore.',
  'Vous avez promis à une mourante de veiller sur {x}.',
  '{x} connaît votre secret, et n’en a jamais parlé.',
  'Vous avez parié gros que {x} ne finirait pas l’année.',
  'Vous êtes de la même famille que {x}. Personne ne doit savoir.',
]

// Équipement. s : bonus de caractéristique · dmg : dégâts en plus · arm : dégâts encaissés en moins
// use : objet qui se consomme (soin, bombe, destin)
const ITEMS = {
  gnole: { n: 'Eau-de-vie naine', ic: 'fiole', d: 'À boire : rend 8 Blessures', use: 'soin', v: 8 },
  bombe: { n: 'Bombe de Nuln', ic: 'bombe', d: 'À lancer : 6 dégâts à tous les ennemis', use: 'bombe', v: 6 },
  gants: { n: 'Gants de lutteur', ic: 'gants', d: '+1 Force', s: { F: 1 } },
  bottes: { n: 'Bottes de contrebandier', ic: 'bottes', d: '+1 Adresse', s: { A: 1 } },
  grimoire: { n: 'Grimoire annoté', ic: 'grimoire', d: '+1 Savoir', s: { S: 1 } },
  anneau: { n: 'Anneau d’os', ic: 'anneau', d: '+1 Présence', s: { P: 1 } },
  bronze: { n: 'Lame de bronze', ic: 'dague', d: '+1 dégât', dmg: 1 },
  dard: { n: 'Dard du scorpion', ic: 'scorpion', d: '+2 dégâts', dmg: 2 },
  cuir: { n: 'Cuirasse cabossée', ic: 'cuirasse', d: 'Encaisse 1 dégât par coup', arm: 1 },
  larme: { n: 'Larme de Ptra', ic: 'larme', d: 'À briser : rend 1 point de Destin', use: 'destin', v: 1 },
  masque: { n: 'Masque de l’architecte', ic: 'masque', d: 'Encaisse 1 dégât, +1 Savoir', arm: 1, s: { S: 1 } },
}

const ACTS = [
  { n: 'Première nuit', t: 'La gueule de bois', d: 'Altdorf, capitale de l’Empire' },
  { n: 'Deuxième nuit', t: 'Le pays des morts', d: 'Les sables de Nehekhara' },
  { n: 'Troisième nuit', t: 'La Pyramide noire', d: 'Le tombeau de Nagash' },
]

const SCENES = [
  { id: 'titre', act: 0, type: 'title', bg: [1, 0], t: 'Trois nuits pour mourir', p: ['Une aventure dans le Monde de Warhammer'],
    notes: { min: 'Avant de commencer', but: 'Installer la table et l’ambiance.', faire: [
      'Baisse la lumière et mets le son : le jeu produit son ambiance tout seul.',
      'Explique la règle en une phrase : « Vous dites ce que vous faites. Si c’est risqué, vous lancez deux dés, vous ajoutez votre caractéristique, et on regarde. »',
      'Ton métier de MJ tient en trois verbes : décrire, demander « que faites-vous ? », et dire oui le plus souvent possible.',
      'Pour les sessions 2 et 3, entre par les portes en bas de l’écran titre : les personnages sont conservés.'],
      coince: 'Tu as un trou ? Fais arriver quelqu’un, de préférence en colère.' } },

  { id: 'monde', act: 0, type: 'text', bg: [0, 0], k: 'An 2522 du calendrier impérial', t: 'Le Vieux Monde', p: [
    'L’Empire est le plus grand royaume des hommes. On y prie Sigmar, un dieu qui fut d’abord un guerrier avec un marteau.',
    'Ses villes sentent la bière, la poudre et la fumée. Ses forêts sont pleines de choses qui ont des cornes.',
    'La magie existe. Elle rend fou, quand elle ne tue pas avant. Ceux qui la pratiquent sans permis finissent sur un bûcher.',
    'Et sous la terre, les morts dorment. En principe.'],
    notes: { min: '3 min', but: 'Donner juste assez de décor. Ils ne connaissent pas l’univers : c’est parfait, leurs personnages non plus.', faire: [
      'Lis lentement. Chaque appui sur → fait apparaître un paragraphe.',
      'S’ils posent des questions : l’Empire ressemble à l’Allemagne de la Renaissance, en plus sale et avec des monstres.'],
      coince: 'Inutile d’en dire plus. Le reste se découvre en jouant.' } },

  { id: 'heros', act: 0, type: 'heroes', bg: [2, 0], k: 'Création des personnages', t: 'Qui étiez-vous, avant de mourir ?', p: [],
    notes: { min: '20 min', but: 'Chaque joueur choisit un peuple et un métier, puis lance cinq fois un dé.', faire: [
      'Commence par le métier : c’est lui qui donne envie. Les flèches ◂ ▸ font défiler les choix.',
      'Commence par la Vocation : le dé dit comment ce choix de métier s’est vraiment passé. Ne préviens pas que le 1 change le métier, garde la surprise.',
      'Changer de métier après coup efface la Vocation : il faut relancer. Accorde-le une fois, en soupirant.',
      'Un dé pour chaque autre case : Blessures, Secret, Objet, Lien. Clique la case, puis tape le chiffre.',
      'Le Lien relie chacun à son voisin de gauche. Demande aux deux : « Comment c’est arrivé ? » C’est là que le groupe naît.',
      'Demande à chacun : « Comment tu t’appelles, et à quoi on te reconnaît dans une taverne ? »',
      'Les secrets sont connus des joueurs mais pas des autres personnages. Ils resservent en session 3, note ce qu’ils en disent.',
      'Rappelle la règle d’équipe : on peut aider un ami sur un jet (+1), mais si ça rate, on souffre avec lui.'],
      coince: 'Nom en panne ? Greta, Otto, Klaus, Ilse, Grimnir, Bodo, Élandir.' } },

  { id: 'morgue', act: 0, type: 'text', bg: [2, 0], k: 'Quelque part, dans le froid', t: 'Vous êtes morts.', p: [
    'Il fait noir. Quelque chose de rêche vous couvre le visage. Un drap.',
    'Vous êtes allongés sur de la pierre, pieds nus. Une étiquette est attachée à votre gros orteil.',
    'À côté, quelqu’un fredonne en aiguisant un outil. Vous vous redressez. Une lanterne se brise. Un jeune homme en robe noire vous fixe, blanc comme un cierge.',
    '« Vous… vous étiez morts. Tous les trois. Depuis ce matin. J’ai vérifié. »'],
    notes: { min: '5 min', but: 'Le choc d’ouverture. Dis « Vous êtes morts » puis laisse un vrai silence.', dire: 'Le jeune homme est frère Anselm, novice de Morr, dieu des morts. Voix tremblante, très poli, il s’excuse tout le temps.', faire: [
      'Demande à chacun ce que dit son étiquette de pied. Laisse-les inventer.',
      'Puis : « Que faites-vous ? » et passe à la suite.',
      'Rends Anselm attachant. Il revient en session 3, et il faut qu’on tienne à lui.'],
      coince: 'S’ils veulent fuir tout de suite, la porte est ouverte, mais leurs vêtements sont dans un coffre derrière Anselm.' } },

  { id: 'anselm', act: 0, type: 'approach', bg: [2, 0], k: 'Temple de Morr', t: 'Le novice et les trois cadavres', p: [
    'Frère Anselm brandit une petite cuillère en argent. Il semble croire que c’est une arme.'],
    opts: [
      { t: 'Rassurer Anselm', s: 'P', d: 7, ok: 'Il baisse la cuillère. « On vous a trouvés sur les marches de la maison Kessel. Sans blessure. Et vous sentiez la chèvre. »', prix: 'Il parle, mais il a déjà sonné la cloche d’alarme. Il faut faire vite.', ko: 'Il vous jette de l’eau bénite, puis le seau.', dmg: 1 },
      { t: 'Fouiller vos affaires', s: 'A', d: 7, ok: 'Une ardoise du Griffon Borgne : « 14 pintes, 1 chèvre, à régler ». Et une pièce d’or très ancienne, à l’effigie d’un roi inconnu.', prix: 'Vous trouvez l’ardoise du Griffon Borgne, et une chaussure qui n’est à personne.', ko: 'Le coffre vous tombe sur le pied. À l’intérieur, une ardoise du Griffon Borgne.', dmg: 1 },
      { t: 'Examiner votre propre corps', s: 'S', d: 9, ok: 'Votre cœur bat une fois par minute. Votre paume porte un soleil doré à trois rayons, tatoué sous la peau.', prix: 'Un soleil doré à trois rayons est gravé dans votre paume. Il est chaud.', ko: 'Vous ne trouvez pas votre pouls. Vous préférez ne pas insister. Un soleil doré brille dans votre paume.' },
    ],
    notes: { min: '10 min', but: 'Premiers jets. Trois joueurs, trois approches : chacun en prend une.', faire: [
      'Clique l’approche, puis le personnage. Le joueur lance ses deux dés, tu tapes les deux chiffres au clavier.',
      'Si un joueur a une autre idée, dis oui et utilise « Jet libre » dans ton panneau.',
      'Quel que soit le résultat, ils obtiennent l’adresse de l’auberge. Un échec coûte quelque chose, il ne bloque jamais.'],
      coince: 'Anselm finit par dire : « Demandez à Greta, au Griffon Borgne. C’est là que tout le monde finit. Enfin, avant de finir ici. »' } },

  { id: 'marque', fig: ['masque', 2], act: 0, type: 'text', bg: [1, 0], k: 'Les douze coups de minuit', t: 'Trois rayons', p: [
    'Au premier coup de minuit, vos trois paumes s’embrasent.',
    'Vous ne voyez plus la morgue. Vous voyez un désert, un soleil noir, et une femme au masque d’or. Il y a un trou à la place de sa poitrine.',
    '« Vous avez bu à ma coupe. Vous êtes ma garde, maintenant. »',
    '« On m’a volé mon cœur. Trois nuits, et vos cendres rejoindront les miennes. Rapportez-le-moi. »'],
    notes: { min: '4 min', but: 'Poser l’enjeu et le compte à rebours. C’est la phrase à retenir : trois nuits, un cœur.', dire: 'La reine parle lentement, sans colère. Elle donne des ordres depuis quatre mille ans.', faire: [
      'Regarde chaque joueur dans les yeux pendant la réplique.',
      'Le soleil dans leur paume a trois rayons. Un rayon s’éteindra à la fin de chaque session.'],
      coince: 'Ils demandent où aller ? L’ardoise mène au Griffon Borgne.' } },

  { id: 'auberge', fig: ['chevre', 0], act: 0, type: 'approach', bg: [0, 0], k: 'Rue des Tanneurs', t: 'Le Griffon Borgne', p: [
    'Le silence tombe à votre entrée. Derrière le comptoir, Greta, deux mètres de muscles et un tablier, pose lentement son torchon.',
    '« Vous. Vous avez un sacré culot. Où est ma chèvre ? »'],
    opts: [
      { t: 'Négocier avec Greta', s: 'P', d: 9, ok: '« Vous buviez avec un type maigre, tout en noir. Krohl. Il payait tout. Personne ne paie tout, sauf s’il veut quelque chose. »', prix: 'Elle parle, contre la promesse écrite de lui rapporter une chèvre.', ko: 'Elle parle, en vous tenant par le col au-dessus du sol.', dmg: 1 },
      { t: 'Interroger les ivrognes', s: 'S', d: 7, ok: 'Vous démêlez cinq récits incohérents : une signature, une chèvre, une coupe en or, un sarcophage, et le noir.', prix: 'Ils racontent tout, dans le désordre, en vous faisant payer la tournée.', ko: 'Le vieux Jurgen vous raconte sa guerre. Toute sa guerre. Puis cinq souvenirs, dans le désordre.' },
      { t: 'Fouiller votre table d’hier', s: 'A', d: 7, ok: 'Sous la table, un bout de contrat déchiré. Trois signatures : les vôtres.', prix: 'Un bout de contrat, collé sous la table avec quelque chose que vous refusez d’identifier.', ko: 'Une écharde, un rat, et un bout de contrat. Le rat n’était pas content.', dmg: 1 },
    ],
    notes: { min: '12 min', but: 'La scène de comédie. Ils découvrent qu’ils ont passé une nuit mémorable.', dire: 'Greta parle fort et n’a peur de rien. Elle les aime bien, au fond.', faire: [
      'Demande à chaque joueur : « Raconte-nous une chose honteuse que ton personnage a faite hier soir. » C’est souvent le meilleur moment de la soirée.',
      'La chèvre s’appelle Volkmar, comme le Grand Théogoniste, chef du culte de Sigmar. C’est presque un blasphème.'],
      coince: 'Greta lâche l’adresse : « Vous êtes partis en chantant vers la maison Kessel. »' } },

  { id: 'souvenirs', butin: { or: 10, it: [] }, act: 0, type: 'puzzle', kind: 'seq', bg: [0, 0], k: 'Énigme à trois', t: 'Que s’est-il passé hier ?', p: ['Chacun ne se rappelle que d’un morceau de la nuit. Racontez-vous vos souvenirs, puis remettez-les dans l’ordre.'],
    vis: [[3, 0], [1, 2], [4]], flou: true,
    cards: [
      { t: 'La coupe', d: 'Vous buvez dans une coupe en or, assis sur le couvercle d’un sarcophage.' },
      { t: 'La chèvre', d: 'Vous courez dans la rue avec une chèvre. Vos doigts sont tachés d’encre.' },
      { t: 'Le noir', d: 'Une coupe roule sur le sol. Quatre heures sonnent. Vous tombez.' },
      { t: 'Le contrat', d: 'Un homme en noir vous tend une plume. L’encre coule sur vos doigts.' },
      { t: 'Le sarcophage', d: 'Trois pieds-de-biche. Le couvercle glisse. La chèvre mange un parchemin.' },
    ], sol: [3, 1, 4, 0, 2],
    win: 'Vous avez signé, vous avez volé une chèvre, et vous avez ouvert le sarcophage. La coupe était dedans.',
    hints: ['L’encre et la chèvre sont les deux fils à suivre.', 'On ne peut pas avoir les doigts tachés avant d’avoir signé.', 'Pour s’asseoir sur un couvercle, il faut l’avoir retiré.'],
    notes: { min: '10 min', but: 'Première énigme d’équipe : chaque joueur détient une pièce du puzzle.', faire: [
      'L’écran appelle un joueur. Les deux autres ferment les yeux. Clique « Montrer », laisse-lui dix secondes, puis « Cacher ».',
      'Ensuite chacun raconte ce qu’il a vu, avec ses mots. Encourage-les à en rajouter.',
      'Solution : contrat, chèvre, sarcophage, coupe, noir. Une erreur remet tout à zéro, sans pénalité.'],
      coince: 'Un souvenir oublié ? Le personnage peut le revoir en buvant une gorgée de bière de Greta. Elle est infecte.' } },

  { id: 'kessel', act: 0, type: 'approach', bg: [2, 1], k: 'Deux heures du matin', t: 'La maison Kessel', p: [
    'La porte est entrouverte. Le baron Kessel, collectionneur d’antiquités, vous attend dans son salon.',
    'Il est assis, un verre à la main. Il est entièrement fait de sable.',
    'Au fond du couloir, une lumière bleue bouge entre les vitrines.'],
    opts: [
      { t: 'Avancer sans bruit', s: 'A', d: 9, ok: 'Vous voyez trois squelettes en armure de bronze. Eux ne vous ont pas vus.', prix: 'Vous avancez bien, jusqu’à la dernière latte du parquet.', ko: 'Vous éternuez. Le baron s’effondre en dune.', dmg: 1 },
      { t: 'Étudier le baron', s: 'S', d: 9, ok: 'Un sort de Nehekhara, le royaume des Rois des Tombes. Le sable vient de l’intérieur du corps.', prix: 'De la magie ancienne. Vous avez du sable sur les doigts, et il bouge.', ko: 'Vous touchez son nez. Vous avez maintenant son nez.' },
      { t: 'Forcer le cabinet privé', s: 'F', d: 9, ok: 'La porte cède. Un coffre de pierre, fermé par quatre sceaux, trône sur le bureau.', prix: 'La porte cède, avec le mur. Quelque chose a entendu.', ko: 'Votre épaule cède avant la porte.', dmg: 2 },
    ],
    notes: { min: '10 min', but: 'Changer de ton : on passe de la comédie à l’inquiétude. Baisse la voix.', faire: [
      'Décris les vitrines : masques, bijoux, momies de chats. Laisse-les toucher à tout.',
      'S’ils réussissent la discrétion, dis-leur qu’ils frapperont les premiers. C’est toujours le cas, mais ils seront contents.'],
      coince: 'Une vitrine explose et le combat commence.' } },

  { id: 'squelettes', butin: { or: 15, it: ['bronze'] }, act: 0, type: 'fight', bg: [2, 1], k: 'Combat', t: 'Les gardes de la vitrine', p: [],
    foes: [
      { n: 'Porte-lance', ic: 'crane', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Archer sans yeux', ic: 'crane', hp: 6, def: 8, dmg: 2, atk: 1 },
      { n: 'Capitaine de bronze', ic: 'crane', v: 1, hp: 10, def: 8, dmg: 3, atk: 1 },
    ], win: 'Le dernier crâne roule jusqu’à vos pieds, claque des mâchoires, et s’éteint. Le bronze retombe en silence.',
    notes: { min: '15 min', but: 'Premier combat, il sert de tutoriel.', faire: [
      'Chaque héros agit une fois : clique un ennemi, puis « Attaquer ». Deux dés pour toucher, un dé pour les dégâts.',
      'Puis c’est le tour des ennemis : le joueur visé lance deux dés pour esquiver. Toi, tu ne lances jamais rien.',
      'Les ennemis râlent dans des bulles, une par tour. Lis-les avec une voix idiote, en restant très sérieux.',
      'Demande « à quoi ça ressemble ? » à chaque joueur qui achève un ennemi.',
      'Un héros à zéro est à terre. Il peut dépenser un point de Destin pour se relever.'],
      coince: 'Si ça traîne, fais tomber une armoire sur le dernier squelette et clique « Terminer le combat ».' } },

  { id: 'coffre', butin: { or: 20, it: ['gnole'] }, act: 0, type: 'puzzle', kind: 'seq', bg: [2, 1], k: 'Énigme', t: 'Le coffre aux quatre sceaux', p: [
    '« Le roi naît avec l’astre. Il grandit sous l’aile qui voit de haut. Il meurt de la bête sans pattes. Mais celui qui pousse le jour devant lui le ramène. »'],
    cards: [{ ic: 'serpent' }, { ic: 'ankh' }, { ic: 'soleil' }, { ic: 'scarabee' }, { ic: 'oeil' }, { ic: 'faucon' }], sol: [2, 5, 0, 3],
    win: 'Les quatre sceaux pivotent. Dans le coffre : des lettres, un plan d’Altdorf, et l’empreinte vide d’un cœur.',
    hints: ['Quatre symboles sur six. Une phrase, un symbole.', 'L’aile appartient à un oiseau. L’œil est un piège.', 'Un insecte du désert roule une boule devant lui, comme le soleil.'],
    notes: { min: '10 min', but: 'Énigme de symboles, à résoudre à voix haute.', faire: [
      'Solution : soleil, faucon, serpent, scarabée.',
      'Relis le poème une phrase à la fois s’ils le demandent.',
      'Le scarabée est l’étape difficile : les Égyptiens croyaient qu’il poussait le soleil.'],
      coince: 'Trois indices disponibles. Au-delà, laisse un joueur tenter un jet de Savoir (jet libre, difficulté 7) et donne la réponse.' } },

  { id: 'lettres', fig: ['crane', 2], act: 0, type: 'text', bg: [1, 3], k: 'Les lettres de Krohl', t: 'Celui qu’on ne nomme pas', p: [
    '« Il y a quatre mille ans, un prêtre refusa de mourir. Il s’appelait Nagash. Il inventa la nécromancie. »',
    '« Il fit bâtir une pyramide de pierre noire, plus haute que toutes les autres, pour y boire la mort elle-même. »',
    '« Une seule reine lui dit non. Il lui arracha le cœur, puis il effaça son nom de tous les murs. »',
    '« Avec ce cœur, dans cette pyramide, à la troisième nuit, je le ferai revenir. » Signé : Valdemar Krohl.'],
    notes: { min: '5 min', but: 'Révéler le méchant et le plan. C’est le cœur du lore.', faire: [
      'Laisse un joueur lire les lettres à voix haute, il fera Krohl.',
      'Krohl a une nuit d’avance. Son plan d’Altdorf montre un bâtiment qui n’existe pas : une pyramide, en plein centre-ville.',
      'Nagash, sa Pyramide noire et Khemri viennent du vrai lore de Warhammer. Krohl et la Reine sans Nom sont inventés pour ce scénario.'],
      coince: 'Le plan indique le Collège de Lumière, l’école des mages. Il faut y aller avant l’aube.' } },

  { id: 'echoppe', act: 0, type: 'shop', fig: ['chevre', 0], bg: [0, 0], k: 'Boutique', t: 'L’arrière-boutique de Greta', p: [
    'Greta pousse un tonneau. Derrière, un mur entier d’objets oubliés par des clients morts, ou pressés.',
    '« Vous partez au casse-pipe ? Alors équipez-vous. Et rapportez ma chèvre. »'],
    stock: [['gnole', 10], ['bombe', 15], ['gants', 20], ['bottes', 20], ['cuir', 25]],
    notes: { min: '5 min', but: 'Une seule bourse pour trois : à eux de se mettre d’accord.', dire: 'Greta vante chaque objet en racontant la mort de son dernier propriétaire.', faire: [
      'Clique un objet, puis le héros qui le portera. L’effet est automatique ensuite.',
      'Un seul essai de marchandage par boutique : jet de Présence. Réussi, tout baisse de 5. Raté, tout monte de 2.',
      'Tu peux ajouter ou retirer des couronnes dans ton panneau, par exemple si quelqu’un met son objet en gage.'],
      coince: 'Donne-leur un sablier : « Je ferme dans deux minutes. »' } },

  { id: 'college', act: 0, type: 'chain', bg: [0, 1], k: 'Le Collège de Lumière', t: 'La pyramide invisible', p: [
    'Une place vide. Les passants la contournent sans savoir pourquoi. Vos paumes brûlent, et vous la voyez : une pyramide de lumière, en plein cœur d’Altdorf.',
    'Dans ses caves dort une porte que les mages ont juré de ne jamais ouvrir. Krohl l’a ouverte hier. Il vous faut un plan, et trois complices.'],
    opts: [
      { t: 'Occuper les gardes', s: 'P', d: 8, ok: 'Les gardes pleurent de rire. L’un d’eux vous raconte son mariage.', prix: 'Ils écoutent, mais commencent à se demander où sont les deux autres.', ko: 'Ils veulent voir vos papiers. Vous sortez une étiquette de morgue.', dmg: 1 },
      { t: 'Grimper sur la lumière', s: 'A', d: 8, ok: 'La lumière porte votre poids, si vous n’y pensez pas. Vous lancez une corde aux autres.', prix: 'Vous y pensez à trois mètres du sol. La corde tient, vous un peu moins.', ko: 'Vous y pensez à six mètres du sol.', dmg: 2 },
      { t: 'Réciter la formule', s: 'S', d: 8, ok: 'Les murs s’écartent comme un rideau. Vous passez tous les trois, sans un bruit.', prix: 'Les murs s’ouvrent. Vos ombres, elles, restent dehors quelques minutes.', ko: 'Mauvaise syllabe. Les murs s’ouvrent en hurlant. Vous courez, un peu roussis.', dmg: 2 },
    ],
    notes: { min: '10 min', but: 'Le casse. Une épreuve en relais, à préparer ensemble.', faire: [
      'Laisse-leur deux minutes pour se répartir les rôles. Chacun en prend un seul.',
      'L’élan se transmet : si le premier réussit largement, le suivant a un bonus. S’il rate, un malus. Fais-leur raconter le passage de relais.',
      'Même un échec à la fin les fait entrer, plus bruyamment.',
      'Le Collège de Lumière d’Altdorf est réellement une pyramide cachée dans le lore.'],
      coince: 'S’il est tard, raconte leur entrée en deux phrases et passe à la suite.' } },

  { id: 'fin1', act: 0, type: 'end', bg: [1, 1], k: 'Fin de la première nuit', t: 'La porte des dunes', p: [
    'Sous la pyramide, une arche de pierre donne sur du sable chaud. De l’autre côté, il fait jour, et le ciel est immense.',
    'Derrière vous, quelqu’un arrive en courant. Frère Anselm, écarlate, vous tend trois paires de chaussures. « Vous les aviez… oubliées. »',
    'Dans votre paume, un rayon s’éteint.', 'Il en reste deux.'], rays: 2,
    notes: { min: '5 min', but: 'Couper net, sur l’image du désert.', faire: [
      'Demande : « Qui passe le premier ? » Attends la réponse, puis dis « On s’arrête là. »',
      'Anselm part avec eux. C’est important : Krohl va l’enlever à la session suivante.',
      'Un dernier appui sur → affiche le palmarès de la soirée. Lis-le comme une remise de médailles.',
      'Demande à chacun son moment préféré. C’est le meilleur moyen de préparer la suite.',
      'La partie se sauvegarde toute seule dans ce navigateur, sur cet ordinateur.'] } },

  // ───────────── Deuxième nuit
  { id: 'desert', act: 1, type: 'text', bg: [1, 1], k: 'Deuxième nuit', t: 'Nehekhara', rest: true, p: [
    'La porte se referme derrière vous dans un soupir. « Ah », dit Anselm. Il n’y a plus que du sable, jusqu’au bord du monde.',
    'Ici s’élevait la première civilisation des hommes. Ses rois dépensaient plus pour leur tombeau que pour leur palais.',
    'Puis Nagash lança son grand rituel. Tout ce qui vivait mourut en une nuit. Et tout ce qui était mort se releva.',
    'Les rois se sont réveillés dans leurs tombes, momies furieuses, dans un royaume de poussière. Ils règnent encore.'],
    notes: { min: '8 min', but: 'Relancer la partie et situer les Rois des Tombes.', faire: [
      'Commence par : « Qui me raconte ce qui s’est passé la dernière fois ? » Laisse-les faire le résumé.',
      'Les Blessures sont soignées automatiquement en entrant ici.',
      'Le contraste à souligner : ces morts-vivants ont leur fierté, ils détestent Nagash plus que tout.'],
      coince: 'Une question sur le lore ? « Votre personnage n’en sait rien » est toujours une bonne réponse.' } },

  { id: 'marche', butin: { or: 15, it: [] }, act: 1, type: 'chain', bg: [1, 1], k: 'Le désert', t: 'Encordés', p: [
    'Une ligne noire barre l’horizon : la Pyramide. Entre elle et vous, une journée de marche, et un mur de sable qui avance.',
    'Une seule corde, quatre voyageurs. Anselm se met au bout, « pour ne pas gêner ».'],
    opts: [
      { t: 'Trouver le cap', s: 'S', d: 8, ok: 'Les étoiles d’ici portent les noms d’anciens rois. L’une d’elles pointe droit vers Khemri.', prix: 'La bonne direction, après deux heures dans la mauvaise.', ko: 'Vous suivez une étoile. C’était un feu follet.', dmg: 1 },
      { t: 'Ouvrir la voie', s: 'A', d: 8, ok: 'Une pointe de bronze dépasse du sable. Puis dix, puis mille. Vous guidez les autres au milieu d’une armée endormie.', prix: 'Vous évitez les lances. Une main s’est quand même refermée sur votre botte. Elle l’a gardée.', ko: 'Vous mettez le pied sur une lance. Son propriétaire grogne.', dmg: 2 },
      { t: 'Tenir la corde', s: 'F', d: 8, ok: 'La tempête frappe. Vous tenez, seul, pour tout le monde. Quand le sable retombe, la corde est coupée net au bout. Anselm a disparu.', prix: 'Vous tenez, les mains en sang. Quand le sable retombe, il n’y a plus personne au bout de la corde. Anselm a disparu.', ko: 'La tempête vous roule tous sur cent pas. Vous vous comptez. Il manque Anselm.', dmg: 3 },
    ],
    notes: { min: '12 min', but: 'Un relais : le cap, le chemin, la corde. Et la disparition d’Anselm.', faire: [
      'L’ordre est imposé, mais ils choisissent qui fait quoi. L’élan passe de l’un à l’autre.',
      'Pendant la marche, demande à deux joueurs : « De quoi parlez-vous pour ne pas penser à la soif ? »',
      'La corde est coupée, pas rompue. Laisse-les le remarquer.'],
      coince: 'Une lueur au loin : la tente de Yasmina.' } },

  { id: 'yasmina', butin: { or: 0, it: ['anneau'] }, fig: ['capuche', 1], act: 1, type: 'puzzle', kind: 'riddle', bg: [1, 2], k: 'Énigme', t: 'La marchande qui n’a pas d’ombre', p: [
    'Une tente, un feu, une théière. Yasmina vous sert à boire. Le feu n’éclaire aucune ombre derrière elle.',
    '« Votre ami à la cuillère ? Un homme en noir l’a emmené vers la Pyramide. J’ai mille marchandises, et ce renseignement était gratuit. »',
    '« Le prochain ne l’est pas. Répondez à ma devinette, et je vous donnerai de quoi parler à un roi. »'],
    q: '« Plus je suis grande, moins on me voit. J’habite les tombes avant les morts. Un enfant me craint, une bougie me tue. »', a: 'L’obscurité',
    win: 'Yasmina sourit et vous tend un anneau d’os. « Devant Settra, ne dites jamais “servir”. Il ne supporte ce mot que dans une phrase : Settra ne sert pas. »',
    hints: ['Elle est dans cette tente, derrière vous.', 'On la chasse en allumant quelque chose.'],
    notes: { min: '8 min', but: 'Une respiration, et un indice capital pour la scène du roi.', dire: 'Yasmina est douce, amusée, un peu trop calme. Elle est morte depuis longtemps et ne s’en est peut-être pas aperçue.', faire: [
      'Réponse : l’obscurité (les ténèbres, le noir, la nuit : accepte).',
      'Une réponse poétique et bien défendue mérite de passer.',
      'Elle répond volontiers aux questions, une par personne, contre un souvenir du personnage.'],
      coince: 'Donne les deux indices, puis elle souffle la bougie.' } },

  { id: 'bazar', act: 1, type: 'shop', fig: ['capuche', 1], bg: [1, 2], k: 'Boutique', t: 'Le bazar sans ombre', p: [
    'Yasmina déroule un tapis. Les objets y étaient déjà.',
    '« Tout a appartenu à quelqu’un qui a dit : je reviens tout de suite. »'],
    stock: [['gnole', 10], ['grimoire', 20], ['bottes', 20], ['cuir', 25], ['bombe', 15], ['larme', 30]],
    notes: { min: '5 min', but: 'Dépenser le butin avant le scorpion.', dire: 'Yasmina ne vante rien. Elle dit seulement comment l’objet a échoué.', faire: [
      'Pousse-les à penser équipe : qui prend les coups ? qui soigne ?',
      'Ils sont à sec ? Yasmina échange 10 couronnes contre un vrai souvenir du personnage, raconté à voix haute. Ajoute-les dans ton panneau.'],
      coince: 'Le vent se lève, elle replie son tapis.' } },

  { id: 'scorpion', butin: { or: 20, it: ['dard'] }, act: 1, type: 'fight', bg: [1, 2], k: 'Combat', t: 'Ce qui dort sous le sable', p: [],
    foes: [
      { n: 'Scorpion des tombes', ic: 'scorpion', hp: 30, def: 9, dmg: 4, atk: 2 },
      { n: 'Nuée de scarabées', ic: 'scarabee', hp: 8, def: 7, dmg: 2, atk: 1 },
    ], win: 'Le scorpion s’effondre. Dans son ventre de pierre, un prêtre momifié vous regarde avec reproche.',
    notes: { min: '15 min', but: 'Le gros monstre de la session.', faire: [
      'Annonce-le par le sol qui vibre et la théière qui tremble. Yasmina a déjà disparu.',
      'Le scorpion attaque deux fois par tour. Propose à un joueur de grimper dessus : jet libre d’Adresse à 9, et sa prochaine attaque touche.',
      'Le prêtre dans le ventre est un vrai détail du lore : ces machines servent aussi de sarcophages.'],
      coince: 'Trop dur ? Le scorpion ne vise plus les héros à terre, il s’enfonce et repart quand il ne lui reste que quelques points.' } },

  { id: 'khemri', act: 1, type: 'text', bg: [1, 2], k: 'La cité des rois', t: 'Khemri', p: [
    'Des centaines de pyramides sous la lune. Des avenues larges comme des fleuves. Et pas un souffle.',
    'Le long de la voie royale, dix mille squelettes se tiennent au garde-à-vous. Ils tournent la tête, tous en même temps.',
    'Au premier rang, entre deux lanciers, il y a une chèvre. Vivante. Elle mâche un morceau de drapeau.',
    'Un héraut sans mâchoire vous désigne d’un doigt d’os. La foule s’ouvre. Tout au bout, il y a un trône.'],
    notes: { min: '4 min', but: 'La grande image de la campagne. Prends ton temps.', faire: [
      'Fais une pause après « tous en même temps », puis une plus longue après la chèvre.',
      'C’est bien Volkmar, la chèvre de Greta. Elle a suivi Krohl par la porte. Ici, elle a été nommée capitaine.', 'Personne ne les attaque. C’est plus inquiétant.'],
      coince: 'S’ils veulent fuir, dix mille squelettes font un pas, un seul, à l’unisson.' } },

  { id: 'settra', fig: ['masque', 0], act: 1, type: 'approach', bg: [2, 1], k: 'Audience royale', t: 'Settra l’Impérissable', p: [
    'Le Roi des Rois se penche. Son masque d’or ne bouge pas quand il parle.',
    '« DES VIVANTS. EXPLIQUEZ CETTE FAUTE DE GOÛT. »'],
    opts: [
      { t: 'Flatter le Roi des Rois', s: 'P', d: 9, ok: '« CONTINUEZ. » Il vous laisse énumérer onze de ses titres, corrige le septième, et paraît satisfait.', prix: '« VOUS AVEZ OUBLIÉ UN TITRE. » Il vous pardonne. Un garde note votre nom.', ko: 'Vous avez dit « servir ». Le silence dure très longtemps. Puis un sceptre vous frappe.', dmg: 3 },
      { t: 'Révéler le plan de Krohl', s: 'S', d: 9, ok: 'Au nom de Nagash, dix mille squelettes grondent. « LE VOLEUR DE ROYAUMES NE REVIENDRA PAS. »', prix: 'Il vous croit, mais exige une preuve de votre valeur.', ko: '« VOUS PRONONCEZ CE NOM DEVANT MOI. » Le sol tremble sous vos pieds.', dmg: 2 },
      { t: 'Le défier du regard', s: 'F', d: 11, ok: 'Il soutient votre regard une minute entière. « CELUI-CI ME PLAÎT. »', prix: 'Vous tenez. Vos genoux, un peu moins.', ko: 'Vous vous réveillez trois mètres plus loin.', dmg: 3 },
    ],
    notes: { min: '12 min', but: 'La star de la session. Joue-le énorme, lent et vexé.', dire: 'Settra parle en majuscules. Il parle de lui à la troisième personne quand il est contrarié. Il ne sert personne : « Settra ne sert pas, Settra règne. »', faire: [
      'Demande aux joueurs de parler à la place de leur personnage, puis fais lancer.',
      'S’ils utilisent le conseil de Yasmina, baisse la difficulté de 2.',
      'Settra est un vrai personnage majeur du lore, premier grand roi de Khemri.',
      'Quoi qu’il arrive, il leur impose l’épreuve du soleil.'],
      coince: 'Il s’ennuie et ordonne l’épreuve.' } },

  { id: 'miroirs', butin: { or: 0, it: ['larme'] }, act: 1, type: 'puzzle', kind: 'mirrors', bg: [2, 1], k: 'Énigme', t: 'L’épreuve de Ptra', p: [
    '« PTRA EST LE SOLEIL. FAITES-LE ENTRER DANS MA MAISON. » Tournez les miroirs. Le rayon doit traverser les trois gemmes et atteindre la porte.'],
    w: 7, h: 5, start: [0, 0], goal: [6, 3], gems: [[1, 2], [4, 1], [5, 2]],
    mirrors: [[3, 0, 0], [3, 3, 1], [1, 3, 0], [1, 1, 1], [5, 1, 1], [5, 3, 0]],
    win: 'La lumière frappe la porte. Pour la première fois depuis quatre mille ans, il fait jour chez Settra. Il ne dit rien. C’est un compliment.',
    hints: ['Un clic fait pivoter un miroir. Commencez par suivre le rayon depuis la gauche.', 'Le rayon doit revenir en arrière, vers la gauche, avant d’aller à la porte.', 'La première gemme se traverse de bas en haut.'],
    notes: { min: '10 min', but: 'Énigme visuelle. Fais-les venir devant l’écran et montrer du doigt.', faire: [
      'Solution, miroirs de gauche à droite et de haut en bas : ligne 1 ╲ ; ligne 2 ╱ puis ╲ ; ligne 4 ╲ puis ╱ puis ╲.',
      'Le rayon fait une boucle vers la gauche avant de repartir vers la porte.'],
      coince: 'Le bouton « Résoudre » de ton panneau termine l’énigme.' } },

  { id: 'reine', fig: ['masque', 2], act: 1, type: 'text', bg: [2, 1], k: 'La chambre effacée', t: 'La Reine sans Nom', p: [
    'Derrière la porte, un tombeau. Sur chaque mur, un nom a été martelé, des milliers de fois.',
    'Elle est là, assise au bord du sarcophage. « Il a pris mon cœur pour s’en servir. Il a pris mon nom pour que personne ne me pleure. »',
    '« Mon nom est caché dans la Pyramide noire. Avec lui, je peux briser le rituel. Sans lui, je ne suis que votre malédiction. »',
    '« Je marcherai avec vous. Là-bas, je ne serai plus qu’une voix. Et si nous reprenons mon cœur, c’est vous qui choisirez ce qu’il devient. »'],
    notes: { min: '6 min', but: 'Rendre la reine touchante, et annoncer le choix final.', dire: 'Elle est lasse et digne. Elle a de l’humour, un humour de quatre mille ans d’âge.', faire: [
      'Demande : « L’un de vous veut-il lui poser une question ? » Elle répond franchement, une fois à chacun.',
      'Elle ignore qui a ouvert son sarcophage à Altdorf. Regarde s’ils osent le lui avouer.'],
      coince: 'Deux objectifs pour la session 3 : trouver son nom, reprendre son cœur.' } },

  { id: 'chemin', act: 1, type: 'puzzle', kind: 'seq', bg: [2, 1], k: 'Énigme à trois', t: 'Le chemin des étoiles', p: ['La reine pose un doigt sur chaque front. Chacun reçoit un tiers du chemin. Interdiction de parler : mimez.'],
    vis: [[4, 5], [0, 2], [3, 1]], cards: [{ ic: 'serpent' }, { ic: 'ankh' }, { ic: 'soleil' }, { ic: 'scarabee' }, { ic: 'oeil' }, { ic: 'faucon' }], sol: [4, 0, 3, 5, 2, 1],
    win: 'Six étoiles s’allument au plafond et glissent vers le sud. Un passage s’ouvre, droit vers la Pyramide noire.',
    hints: ['Chacun a vu deux symboles, avec leur numéro. Montrez d’abord le numéro avec les doigts.', 'Le premier symbole ne cligne jamais.', 'Le dernier est une croix à boucle.'],
    notes: { min: '8 min', but: 'Fou rire garanti : ils doivent mimer, sans un mot.', faire: [
      'Un joueur regarde, les deux autres ferment les yeux. Clique « Montrer », puis « Cacher ».',
      'Ensuite, plus un mot ni un son : seulement des gestes. Celui qui parle perd 1 Blessure (bouton − dans ton panneau).',
      'Solution : œil, serpent, scarabée, faucon, soleil, ankh (la croix à boucle).'],
      coince: 'Autorise les bruits d’animaux.' } },

  { id: 'goules', butin: { or: 10, it: ['gnole'] }, act: 1, type: 'fight', bg: [1, 3], k: 'Combat', t: 'La chaussée des affamés', p: [],
    foes: [
      { n: 'Goule', ic: 'goule', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Goule bavarde', ic: 'goule', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Mère des goules', ic: 'goule', hp: 14, def: 8, dmg: 3, atk: 1 },
    ], win: 'La goule bavarde s’enfuit en criant que vous manquez de savoir-vivre. Devant vous, la pyramide boit la lumière des étoiles.',
    notes: { min: '12 min', but: 'Combat facultatif. Passe-le (→) s’il est tard.', faire: [
      'La goule bavarde commente les héros comme un menu. Fais-la parler à chaque tour.',
      'Settra n’envoie pas de renforts : aucun de ses soldats n’approche de cette pierre.'],
      coince: 'À moins de 25 minutes de la fin, saute ce combat.' } },

  { id: 'fin2', act: 1, type: 'end', bg: [1, 3], k: 'Fin de la deuxième nuit', t: 'Le contrat', p: [
    'Au pied de la Pyramide noire, un parchemin est cloué à la porte. Vous reconnaissez l’écriture. C’est la vôtre.',
    '« Nous, soussignés, avons ouvert le tombeau et remis le cœur à maître Krohl, contre trente couronnes et une tournée. »',
    'Derrière la porte, une voix familière appelle au secours. Frère Anselm.', 'Il reste un rayon.'], rays: 1,
    notes: { min: '5 min', but: 'Le retournement : ce sont eux, les voleurs.', faire: [
      'Lis le contrat avec leurs vrais noms de personnages.',
      'Krohl a enlevé Anselm : il lui faut un serviteur de Morr pour le rituel.',
      'Coupe ici, sans répondre aux questions.'] } },

  // ───────────── Troisième nuit
  { id: 'dedans', act: 2, type: 'text', bg: [2, 2], k: 'Troisième nuit', t: 'La Pyramide noire', rest: true, p: [
    'La porte n’a pas de poignée. Elle s’ouvre parce que vous avez peur.',
    'À l’intérieur, les couloirs descendent alors que vous montez. Vos pas résonnent avant que vous posiez le pied.',
    'Des milliers d’esclaves sont morts pour bâtir ces murs. Si vous approchez l’oreille, ils travaillent encore.',
    'Dans votre paume, le dernier rayon vacille.'],
    notes: { min: '8 min', but: 'Résumé par les joueurs, puis la peur.', faire: [
      'Demande un résumé, puis : « Qui a signé le premier, à votre avis ? »',
      'Les Blessures sont soignées. Rappelle les points de Destin restants : c’est ce soir qu’il faut les dépenser.'],
      coince: 'Parle plus bas que d’habitude. Ça marche toujours.' } },

  { id: 'couloir', act: 2, type: 'chain', bg: [2, 2], k: 'Le tunnel', t: 'Le tunnel qui respire', p: [
    'Le couloir se contracte, comme une gorge. Des lames sortent des murs, au rythme d’une respiration.',
    'Seul, personne ne passe. À trois, peut-être.'],
    opts: [
      { t: 'Bloquer la mâchoire', s: 'F', d: 8, ok: 'Vous coincez la pierre sur votre dos. Elle gémit, comme quelqu’un. « Allez-y ! »', prix: 'Vous tenez assez longtemps pour les autres. Votre arme est tordue.', ko: 'La pierre pousse plus fort que vous.', dmg: 3 },
      { t: 'Courir entre deux souffles', s: 'A', d: 9, ok: 'Vous passez à l’instant exact et tirez le levier, de l’autre côté.', prix: 'Vous passez. Pas votre manteau. Le levier résiste, puis cède.', ko: 'Vous avez compté trop vite.', dmg: 4 },
      { t: 'Calmer les morts', s: 'P', d: 9, ok: 'Vous demandez pardon aux esclaves emmurés. Les lames s’arrêtent. Une voix murmure : « Un seul des quatre dit vrai. »', prix: 'Les lames ralentissent. On vous écoute.', ko: 'Ils répondent. Tous à la fois. Vous sortez de là en rampant.', dmg: 2 },
    ],
    notes: { min: '10 min', but: 'Le piège à trois. Chacun tient la vie des autres.', faire: [
      'Demande au premier : « Combien de temps peux-tu tenir ? » et regarde les deux autres paniquer.',
      'Laisse-les proposer des idées folles avec leurs objets. Le poulet peut être très utile.',
      'La voix annonce la règle de l’énigme suivante.'],
      coince: 'La reine peut retenir les murs quelques secondes, contre un sourire las.' } },

  { id: 'jarres', butin: { or: 10, it: ['larme'] }, act: 2, type: 'puzzle', kind: 'seq', bg: [2, 2], k: 'Énigme', t: 'Les quatre gardiens', p: [
    'Quatre jarres à tête sculptée parlent à tour de rôle. Une seule dit la vérité. Dans laquelle se cache le nom de la reine ?'],
    cards: [
      { ic: 'faucon', t: 'Le Faucon', d: '« Le nom est chez le Chacal. »' },
      { ic: 'chacal', t: 'Le Chacal', d: '« Le nom n’est pas en moi. »' },
      { ic: 'babouin', t: 'Le Babouin', d: '« Le nom n’est pas en moi. »' },
      { ic: 'homme', t: 'L’Homme', d: '« Le nom est chez le Faucon. »' },
    ], sol: [2], win: 'La jarre se fend. Un souffle en sort, et vous le savez tous les trois : elle s’appelait Néféret.', bad: 'La jarre explose en éclats noirs. Chacun perd 1 Blessure.', hurt: 1,
    hints: ['Supposez que le nom est dans une jarre, puis comptez combien de gardiens disent vrai.', 'S’il était chez le Chacal, le Faucon et le Babouin diraient vrai. C’est un de trop.', 'Le Chacal est le seul à dire la vérité.'],
    notes: { min: '10 min', but: 'La vraie énigme de logique. Donne-leur du papier.', faire: [
      'Solution : le Babouin.',
      'Pourquoi : s’il est chez le Babouin, seul le Chacal dit vrai. Dans les trois autres cas, au moins deux gardiens disent vrai.',
      'Une mauvaise jarre coûte 1 Blessure à chacun.'],
      coince: 'Trois indices. Le dernier donne presque la réponse.' } },

  { id: 'pesee', act: 2, type: 'approach', bg: [2, 2], k: 'Le tribunal des morts', t: 'La pesée', free: true, p: [
    'Une balance haute comme une maison. Dans un plateau, une plume. L’autre attend.',
    '« Déposez ce que vous cachez », dit la pierre. Le secret de chacun pèse sur sa poitrine.'],
    opts: [
      { t: 'Avouer son secret', auto: 1, ok: 'Le plateau remonte. Vous vous sentez plus léger, et vous récupérez un point de Destin.', fate: 1 },
      { t: 'Mentir à la balance', s: 'P', d: 11, ok: 'La plume tremble, hésite, et vous croit. Même les dieux aiment les bons menteurs.', prix: 'Elle vous croit, presque. Un morceau de votre ombre reste sur le plateau.', ko: 'La balance bascule. Quelque chose vous mord le cœur.', dmg: 5 },
      { t: 'Se taire', auto: 1, ok: 'La balance se sert elle-même.', dmg: 3 },
    ],
    notes: { min: '12 min', but: 'Le moment d’émotion. Chaque joueur passe, un par un.', faire: [
      'Rappelle à chacun son secret (il est sur sa fiche) et demande-lui de l’avouer aux autres, en parlant comme son personnage.',
      'Laisse les autres réagir. N’interviens pas.',
      'Celui qui avoue regagne un point de Destin. Annonce-le après, pas avant.'],
      coince: 'Un joueur mal à l’aise peut se taire : c’est un choix prévu.' } },

  { id: 'momies', butin: { or: 25, it: ['masque'] }, act: 2, type: 'fight', bg: [2, 2], k: 'Combat', t: 'Les architectes emmurés', p: [],
    foes: [
      { n: 'Maître d’œuvre', ic: 'masque', v: 1, hp: 16, def: 8, dmg: 4, atk: 1 },
      { n: 'Contremaître', ic: 'masque', v: 1, hp: 14, def: 8, dmg: 3, atk: 1 },
    ], win: 'Les bandelettes retombent. Sous l’une d’elles, un plan : la salle du rituel est juste au-dessus.',
    notes: { min: '12 min', but: 'Échauffement avant le final. Facultatif.', faire: [
      'Les momies sont lentes et désolées. Elles s’excusent en frappant.',
      'Si l’un des héros a obtenu un bel aveu à la pesée, une des momies peut s’incliner et le laisser passer.'],
      coince: 'S’il reste moins de 50 minutes, saute ce combat.' } },

  { id: 'derniere', act: 2, type: 'shop', fig: ['capuche', 1], bg: [2, 2], k: 'Boutique', t: 'La dernière échoppe', p: [
    'Au détour d’un couloir, une théière fume. Yasmina vous attend, assise au milieu de nulle part.',
    '« Dernière boutique avant la fin du monde. Je ne reprends pas les invendus. »'],
    stock: [['gnole', 10], ['bombe', 15], ['larme', 20], ['gants', 20], ['cuir', 25]],
    notes: { min: '4 min', but: 'Tout dépenser avant le final.', faire: [
      'Préviens-les : après, l’or ne servira plus à rien.',
      'Laisse-les redistribuer leurs objets : le bouton « Donner » de ton panneau les fait passer d’un héros à l’autre.'],
      coince: 'Quand ils se retournent, il n’y a plus qu’une théière, tiède.' } },

  { id: 'offre', act: 2, type: 'vote', bg: [2, 2], fig: ['capuche', 0], k: 'La voix de Krohl', t: 'Un seul d’entre vous', p: [
    '« Je n’ai besoin que d’un complice. Livrez-moi les deux autres, et la marque quittera votre paume. Vous vivrez. Riche. Seul. »',
    'Fermez tous les yeux. Au signal, main ouverte pour trahir, poing fermé pour rester.'],
    opts: [
      { t: 'Trois poings', d: 'Personne ne trahit.', fate: 1, r: ['Le silence dure. Puis la voix de Krohl se fissure. « Vous êtes… tous les trois… idiots. »', 'Vos trois marques brillent ensemble. Pour la première fois, la reine rit. Chacun regagne un point de Destin.'] },
      { t: 'Une main', d: 'Quelqu’un a accepté.', dmg: 2, fx: ['boss', 0, 5], r: ['Une marque s’éteint. Une seconde de soulagement, une seule. Puis elle se rallume, plus brûlante. Krohl ment toujours.', '« Merci », dit la voix. « C’était l’un de vous. Je vous laisse deviner lequel. » Chacun perd 2 Blessures, et Krohl se renforce.'] },
      { t: 'Deux mains ou plus', d: 'La confiance est morte.', dmg: 3, fx: ['boss', 0, 8], r: ['Krohl rit si fort que la pyramide tremble. « Deux ! Et on dit que c’est moi, le monstre. »', 'Les marques vous brûlent jusqu’à l’os. Chacun perd 3 Blessures, et Krohl se renforce.'] },
    ],
    notes: { min: '8 min', but: 'Le grand moment de confiance entre joueurs.', faire: [
      'Baisse la voix. Laisse-les discuter une minute AVANT de fermer les yeux, pas après.',
      'Compte jusqu’à trois, regarde les mains, fais-les refermer, puis seulement ouvrir les yeux.',
      'Ne révèle jamais qui a trahi. S’il y a un traître, savoure le silence.',
      'Clique le résultat, puis → pour la suite.'],
      coince: 'S’ils rient, attends. Le deuxième « fermez les yeux » sera sérieux.' } },

  { id: 'rituel', fig: ['coeur', 1], act: 2, type: 'approach', bg: [1, 3], k: 'Le sommet', t: 'Le rituel', p: [
    'Le cœur de la reine flotte dans un feu vert. Frère Anselm est enchaîné dessous. Il vous voit et tente de sourire. « Bonsoir. Pardon pour le dérangement. »',
    'Krohl ne se retourne même pas. « Ah. Mes employés. Vous venez pour la tournée ? »'],
    opts: [
      { t: 'Libérer Anselm', s: 'A', d: 9, ok: 'Les chaînes tombent. Anselm sort sa cuillère en argent et la plante dans la main de Krohl.', prix: 'Anselm est libre, mais Krohl vous a vus.', ko: 'Les chaînes sont brûlantes.', dmg: 3, fx: ['boss', 0, -6] },
      { t: 'Semer le doute chez Krohl', s: 'P', d: 11, ok: '« Il me fera roi… » Sa voix tremble. « Il me l’a promis. » Il n’y croit plus.', prix: 'Il hésite une seconde. C’est toujours ça.', ko: 'Il rit. Le feu vert aussi.', dmg: 2, fx: ['boss', 0, -6] },
      { t: 'Crier le nom de la reine', s: 'S', d: 9, ok: '« NÉFÉRET ! » Le feu vert se tord. Une main de lumière saisit Krohl à la gorge.', prix: 'Le nom résonne. Le feu vacille.', ko: 'La pyramide avale votre voix. Et un peu de votre souffle.', dmg: 2, fx: ['boss', 0, -8] },
    ],
    notes: { min: '10 min', but: 'Préparer le combat final. Chaque réussite affaiblit Krohl.', dire: 'Krohl est poli, cultivé, méprisant. Il croit sincèrement être le héros de l’histoire.', faire: [
      'Chaque réussite, même « à un prix », lui retire des Blessures avant le combat.',
      'Laisse-les lui parler. Il adore s’expliquer.'],
      coince: 'Minuit sonne, le rituel commence, combat.' } },

  { id: 'boss', act: 2, type: 'fight', bg: [1, 3], k: 'Combat final', t: 'Valdemar Krohl', p: [],
    foes: [
      { n: 'Valdemar Krohl', ic: 'capuche', hp: 50, def: 9, dmg: 4, atk: 2 },
      { n: 'Garde noir', ic: 'crane', v: 2, hp: 9, def: 8, dmg: 3, atk: 1 },
      { n: 'Garde noir', ic: 'crane', v: 2, hp: 9, def: 8, dmg: 3, atk: 1 },
    ], win: 'Krohl tend la main vers une ombre immense, derrière lui. L’ombre le regarde. Puis elle le prend, lui, et se referme.',
    notes: { min: '20 min', but: 'Le grand final.', faire: [
      'Quand Krohl passe sous la moitié de ses Blessures, dis : « Derrière lui, une ombre à la couronne immense tourne la tête vers vous. » C’est Nagash. Il ne fait que regarder.',
      'Si Anselm est libre, il peut soigner 3 Blessures à quelqu’un, une fois (bouton + dans ton panneau).',
      'Récompense les actions spectaculaires avec le bouton +1.'],
      coince: 'Tout le monde à terre ? La reine se relève et rend 5 Blessures à chacun. Une fois.' } },

  { id: 'choix', fig: ['coeur', 0], act: 2, type: 'choice', bg: [1, 0], k: 'Le dernier choix', t: 'Un cœur dans vos mains', p: [
    'Le cœur bat, tiède, dans vos mains. La reine vous regarde. Elle ne demande rien.'],
    opts: [
      { t: 'Le lui rendre', d: 'Elle redeviendra ce qu’elle était.', r: ['Elle le pose dans sa poitrine, et respire. Une fois, une seule, comme on goûte un vin.', '« Néféret », dit-elle. « J’avais oublié comme c’était joli. »', 'Au matin, un vent chaud traverse Khemri. Settra, sur son trône, incline la tête d’un millimètre. Dix mille soldats en parlent encore.', 'Le soleil s’efface de vos paumes. Vous êtes vivants.'] },
      { t: 'Le garder', d: 'La mort ne voudrait plus de vous.', r: ['Le cœur se glisse sous vos côtes comme s’il rentrait chez lui. Vous n’avez plus froid. Vous n’avez plus faim.', 'La reine sourit tristement. « Il a dit la même chose. Le premier soir. »', 'Vous ne vieillirez pas. Vous enterrerez vos amis, puis leurs enfants, puis l’Empire.', 'Loin sous la terre, quelque chose à couronne noire apprend votre nom.'] },
      { t: 'Le briser', d: 'Plus personne ne s’en servira.', r: ['Il se brise sans bruit. Toutes les pyramides de Khemri s’éteignent, l’une après l’autre.', 'La reine se défait en sable, en commençant par les mains. « Merci », dit-elle. Vous ne saurez jamais si elle le pensait.', 'Le rituel de Nagash ne pourra plus jamais avoir lieu ainsi. Le monde ignore ce qu’il vous doit.', 'Vos paumes portent une cicatrice en forme de soleil. Elle vous réchauffe, les nuits d’hiver.'] },
    ],
    notes: { min: '10 min', but: 'Le choix appartient aux joueurs. Aucune réponse n’est la bonne.', faire: [
      'Donne-leur trois minutes pour débattre. Puis vote à main levée, yeux fermés.',
      'Clique le choix, puis fais apparaître la fin paragraphe par paragraphe avec →.',
      'En cas de désaccord, laisse celui qui tient le cœur décider.'],
      coince: 'Demande à chacun : « Et ton personnage, il voudrait quoi ? »' } },

  { id: 'epilogue', fig: ['chevre', 1], act: 2, type: 'text', bg: [0, 0], k: 'Trois semaines plus tard', t: 'Le Griffon Borgne', p: [
    'Il pleut sur Altdorf. Greta pose quatre pintes sur la table. La quatrième est pour Anselm, qui n’a jamais bu de sa vie.',
    'Sur le mur, une ardoise encadrée : « 14 pintes, 1 chèvre ».',
    'La porte s’ouvre. Une chèvre entre, seule, très digne. Elle porte autour du cou un anneau d’or au sceau de Settra.',
    'Personne ne pose de question.'],
    notes: { min: '8 min', but: 'Redescendre en douceur, et offrir une fin à chacun.', faire: [
      'Demande à chaque joueur : « Que devient ton personnage ? » Fais lancer un dé : plus c’est haut, mieux ça se passe.',
      'Si le cœur a été gardé, son porteur ne finit pas sa bière. Il n’a plus soif.'],
      coince: 'Termine toi-même par : « Et la chèvre ? » Laisse-les répondre.' } },

  { id: 'fin3', act: 2, type: 'end', bg: [1, 0], k: 'Fin', t: 'Trois nuits pour mourir', p: ['Vous avez survécu.', 'Pour l’instant.'], rays: 0,
    notes: { min: '', but: 'Applaudis-les. Puis laisse-les t’applaudir.', faire: ['Demande si quelqu’un veut une suite. Nagash connaît peut-être un nom.'] } },
]

// Phrase à dire pour passer d'une scène à la suivante
const VERS = {
  monde: 'Mais avant de parler des morts, parlons de vous.',
  heros: 'Voilà qui vous étiez hier soir. Maintenant… fermez les yeux.',
  morgue: 'Il recule contre le mur. Il tient quelque chose de brillant.',
  anselm: 'Quelque part au-dessus, une cloche se met à sonner.',
  marque: 'La vision s’efface. Il vous reste une ardoise, et une adresse.',
  auberge: 'Greta pose trois bières. À la première gorgée, quelque chose remonte.',
  souvenirs: 'Le sarcophage. La maison Kessel. C’est à deux rues.',
  kessel: 'La lumière bleue s’arrête. Puis elle se tourne vers vous.',
  squelettes: 'Dans le silence, un déclic. Le coffre du cabinet vous attend.',
  coffre: 'L’écriture des lettres est belle, régulière. C’est celle d’un homme très calme.',
  lettres: 'Sur le plan, une pyramide, là où il n’y a qu’une place vide. Il va falloir de l’équipement.',
  college: 'Vous descendez. Cent marches. L’air devient chaud, et sec.',
  desert: 'Au loin, l’horizon se lève. Ce n’est pas une montagne, c’est une tempête.',
  marche: 'La nuit tombe d’un coup. Une seule lumière, une tente.',
  yasmina: '« Et maintenant, les affaires. »',
  scorpion: 'Derrière la dune, la lune se lève sur une ville.',
  khemri: 'Le trône bouge. Non : c’est celui qui est assis dessus.',
  settra: '« ASSEZ PARLÉ. PROUVEZ-LE. »',
  miroirs: 'Dans la lumière, une porte que personne n’avait vue depuis quarante siècles.',
  reine: '« Approchez. Tous les trois. Et taisez-vous. »',
  chemin: 'Le passage débouche sur une chaussée de dalles noires. Quelqu’un y mange. Bruyamment.',
  goules: 'Il n’y a plus rien entre vous et la porte.',
  dedans: 'Le couloir se resserre. Puis il se desserre. Il respire.',
  couloir: 'De l’autre côté, quatre visages de pierre vous attendaient.',
  jarres: 'Néféret. Le nom résonne, et le sol s’ouvre sur une salle immense.',
  pesee: 'Les plateaux s’immobilisent. Dans les murs, quelque chose applaudit.',
  momies: 'Dans le couloir suivant, une odeur de thé à la menthe.',
  derniere: 'Vous montez. Une voix très polie vous parle à l’oreille.',
  echoppe: 'Équipés, vous suivez le plan jusqu’à la place vide.',
  bazar: 'La théière se met à trembler. Quand vous relevez la tête, Yasmina n’est plus là.',
  offre: 'La dernière porte est ouverte. Une lumière verte en sort.',
  rituel: 'Krohl referme son livre. « Bien. Nous avons essayé d’être civilisés. »',
  boss: 'Le feu vert s’éteint. Le cœur tombe. L’un de vous le rattrape.',
  choix: 'Le soleil se lève. Quelque part, très loin, une taverne ouvre.',
  epilogue: 'Dehors, la pluie s’arrête.',
}

// Double 1 et double 6 : un commentaire au hasard, sans effet de jeu
const BOURDES = [
  'Même la chèvre détourne le regard.',
  'Quelque part, un barde prend des notes. En riant.',
  'Votre ancien maître vient de sentir une grande tristesse, sans savoir pourquoi.',
  'Techniquement, vous avez bien touché quelque chose. C’était vous.',
  'Sigmar vous a vu. Il a demandé à changer de paroisse.',
  'On en reparlera à votre enterrement. Le prochain.',
]
const EXPLOITS = [
  'Vous faites semblant de l’avoir fait exprès.',
  'Un silence admiratif. Puis quelqu’un dit : « Refais-le, pour voir. »',
  'Les dieux regardaient. Ils ont même posé leur verre.',
  'Dommage, personne ne vous croira à la taverne.',
]

// Répliques des ennemis, une par tour : [ennemi, texte]
const REPLIQUES = {
  squelettes: [[2, 'Quatre mille ans de garde, et c’est tombé sur mon jour de repos.'], [0, 'On devait surveiller des vases. Des VASES.'], [1, 'Je vise mieux d’habitude. J’avais des yeux.'], [2, 'Je le mettrai dans mon rapport !']],
  scorpion: [[1, 'Bzzz. (La nuée a l’air de rire.)'], [0, 'KLAK. (C’est du scorpion. Ce n’est pas un compliment.)'], [0, 'KLAK KLAK. (Il insiste.)']],
  goules: [[1, 'Le grand, en sauce. Le petit, en apéritif.'], [2, 'Tiens-toi droit, on a des invités à dîner !'], [1, 'Des invités À dîner. Elle est bonne, maman.'], [0, 'Moi, je suis plutôt végétarien, en ce moment.']],
  momies: [[0, 'Pardon. Vraiment. Ce n’est pas personnel.'], [1, 'Le chantier devait durer six mois. SIX MOIS.'], [0, 'Et on n’a jamais été payés.'], [1, 'Attention à la marche. On n’a pas eu le budget.']],
  boss: [[0, 'Vous êtes virés. Tous les trois.'], [1, 'Chef, on a droit à une pause ?'], [0, 'Savez-vous combien d’années d’études il faut pour faire ça ?'], [2, 'Moi, je remplace juste un collègue.'], [0, 'La tournée, je veux qu’on me la rembourse !']],
}

// Palmarès de fin de soirée, calculé depuis le journal ; un titre par héros
const PALMARES = [
  { t: 'Catastrophe ambulante', d: n => `${n} double${n > 1 ? 's' : ''} 1. Les assurances ne répondent plus.` },
  { t: 'Bouclier humain', d: n => `A aidé ou protégé ${n} fois. Personne ne l’avait demandé.` },
  { t: 'Chouchou des dieux', d: n => `${n} double${n > 1 ? 's' : ''} 6. Une enquête est ouverte.` },
  { t: 'Terreur des cimetières', d: n => `${n} coup${n > 1 ? 's' : ''} au but. Les morts déposent plainte.` },
  { t: 'Abonné à l’échec', d: n => `${n} raté${n > 1 ? 's' : ''}. La constance est une qualité.` },
  { t: 'Client préféré', d: n => `${n} achat${n > 1 ? 's' : ''}. Avec l’argent des autres.` },
]
const PALMARES_VIDE = { t: 'Figurant émérite', d: 'A survécu, à la surprise générale. Surtout la sienne.' }
