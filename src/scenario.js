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
  plan: { n: 'Plan d’Altdorf', ic: 'carte', d: 'Montre la ville entière (touche C)', carte: 1 },
  cadastre: { n: 'Carte du domaine', ic: 'carte', d: 'Montre tout Saint-Mouron (touche C)', carte: 1 },
  plans: { n: 'Plans de la pyramide', ic: 'carte', d: 'Montre toutes les salles (touche C)', carte: 1 },
}

const ACTS = [
  { n: 'Première nuit', t: 'La gueule de bois', d: 'Altdorf, capitale de l’Empire' },
  { n: 'Deuxième nuit', t: 'Les trois saints', d: 'Un village de Bretonnie' },
  { n: 'Troisième nuit', t: 'La reine sans nom', d: 'Beaucoup plus loin' },
]

const SCENES = [
  { id: 'titre', act: 0, type: 'title', bg: [0, 0], t: 'Même pas morts !', p: ['Une aventure dans le Monde de Warhammer'],
    notes: { min: 'Avant de commencer', but: 'Installer la table et l’ambiance.', faire: [
      'Baisse la lumière et mets le son : le jeu produit son ambiance tout seul.',
      'Les choix à l’écran sont des exemples. Décris d’abord, laisse-les proposer, et ne montre du doigt que s’ils sèchent.',
      'Une idée non prévue : carte « Votre idée ». Ils choisissent la caractéristique, et c’est toi qui racontes le résultat.',
      'Pour les sessions 2 et 3, entre par les portes en bas de l’écran titre : les personnages sont conservés.'],
      coince: 'Tu as un trou ? Fais arriver quelqu’un, de préférence en colère.' } },

  { id: 'monde', act: 0, type: 'text', bg: [0, 0], k: 'An 2522 du calendrier impérial', t: 'Le Vieux Monde', p: [
    'L’Empire est le plus grand royaume des hommes. On y prie Sigmar, un dieu qui fut d’abord un guerrier avec un marteau.',
    'Ses villes sentent la bière, la poudre et la fumée. Ses forêts sont pleines de choses qui ont des cornes.',
    'La magie existe. Elle rend fou, quand elle ne tue pas avant. Ceux qui la pratiquent sans permis finissent sur un bûcher.',
    'Et sous la terre, les morts dorment. En principe.'],
    notes: { min: '3 min', but: 'Donner juste assez de décor. Ils ne connaissent pas l’univers : c’est parfait, leurs personnages non plus.', faire: [
      'À l’écran, les joueurs n’ont que l’image et le titre : c’est toi qui racontes. La touche T affiche le texte si tu préfères.',
      'S’ils posent des questions : l’Empire ressemble à l’Allemagne de la Renaissance, en plus sale et avec des monstres.'],
      coince: 'Passe vite si vous connaissez déjà l’univers.' } },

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
    notes: { min: '5 min', but: 'Le choc d’ouverture. Dis « Vous êtes morts » puis laisse un vrai silence. Ils étaient vraiment morts ce matin. Ce soir ils sont vraiment vivants : ils respirent, saignent, ont faim et froid. Une seule chose a changé, le soleil dans leur paume.', dire: 'Le jeune homme est frère Anselm, novice de Morr, dieu des morts. Voix tremblante, très poli, il s’excuse tout le temps.', faire: [
      'Demande à chacun ce que dit son étiquette de pied. Laisse-les inventer.',
      'Puis : « Que faites-vous ? » et passe à la suite.',
      'Rends Anselm attachant. Il revient dans les trois histoires, et il faut qu’on tienne à lui.'],
      coince: 'S’ils veulent fuir tout de suite, la porte est ouverte, mais leurs vêtements sont dans un coffre derrière Anselm.' } },

  { id: 'anselm', act: 0, type: 'approach', bg: [2, 0], k: 'Temple de Morr', t: 'Le novice et les trois cadavres', p: [
    'Frère Anselm brandit une petite cuillère en argent. Il semble croire que c’est une arme.'],
    opts: [
      { t: 'Rassurer Anselm', s: 'P', d: 7, ok: 'Il baisse la cuillère. « On vous a trouvés sur les marches de la maison Kessel. Sans blessure. Et vous sentiez la chèvre. »', prix: 'Il parle, mais il a déjà sonné la cloche d’alarme. Il faut faire vite.', ko: 'Il vous jette de l’eau bénite, puis le seau.', dmg: 1 },
      { t: 'Fouiller vos affaires', s: 'A', d: 7, ok: 'Une ardoise du Griffon Borgne : « 14 pintes, 1 chèvre, à régler ». Et une pièce d’or très ancienne, à l’effigie d’un roi inconnu.', prix: 'Vous trouvez l’ardoise du Griffon Borgne, et une chaussure qui n’est à personne.', ko: 'Le coffre vous tombe sur le pied. À l’intérieur, une ardoise du Griffon Borgne.', dmg: 1 },
      { t: 'Examiner votre propre corps', s: 'S', d: 9, ok: 'Tout marche. Le cœur, les poumons, même le mal de dos. Mais dans votre paume, un soleil doré à trois rayons, sous la peau. Il bat, tout seul, une fois par minute.', prix: 'Vous êtes en pleine forme. Anselm trouve ça très vexant. Dans votre paume, un soleil doré à trois rayons. Il est chaud.', ko: 'Vous vous pincez. Aïe. Vous êtes donc vivants, et vous avez un bleu. Et un soleil doré à trois rayons dans la paume.' },
    ],
    notes: { min: '10 min', but: 'Premiers jets. Les trois approches sont des exemples, leurs idées valent autant.', faire: [
      'Clique l’approche, puis le personnage. Le joueur lance ses deux dés, tu tapes les deux chiffres au clavier.',
      'Autre idée ? Carte « Votre idée » : difficulté 8, avec la caractéristique de leur choix.',
      'Quel que soit le résultat, ils ont de quoi partir : l’auberge et la maison Kessel. Un échec coûte quelque chose, il ne bloque jamais.'],
      coince: 'Anselm finit par dire : « Demandez à Greta, au Griffon Borgne. C’est là que tout le monde finit. Enfin, avant de finir ici. »' } },

  { id: 'ville', act: 0, type: 'lieux', reseau: 1, plan: 0, carte: 'plan', bg: [0, 0], k: 'Altdorf, à la nuit tombée', t: 'La ville est à vous', p: [
    'Dehors, la neige, la fumée, et la plus grande ville du monde. Personne ne sait que vous êtes sortis. Où allez-vous ?'],
    lieux: [
      { id: 'griffon', va: 'auberge', revu: 'souvenirs', depart: 1, ic: 'fiole', n: 'Le Griffon Borgne', d: 'Une auberge. L’ardoise à votre nom vient de là.', x: 30, y: 62,
        p: ['Greta essuie le comptoir. Les conversations reprennent, un peu plus bas qu’avant. On vous laisse une table, loin des autres.'],
        q: ['Un contrat, une chèvre, un homme en noir. Vous suivez quoi ?'],
        gens: [['Greta', '« Vous traînez encore là ? Buvez ou cherchez. Les deux, c’est plus cher. »'], ['Le vieux Jurgen', '« J’ai connu un type mort, moi aussi. Il payait mieux. »']],
        vers: [['boutique', 'Pousser le tonneau du fond'], ['apothicaire', 'Votre bière d’hier avait un drôle de goût'], ['quais', 'Un batelier vous voit, et sort en courant'], ['marche', 'Suivre l’odeur de saucisse'], ['tournee', 'Rester boire. Tant pis pour l’enquête']] },
      { id: 'boutique', va: 'echoppe', si: 'auberge', ic: 'bourse', n: 'L’arrière-boutique', d: 'Greta vend ce que ses clients oublient.', non: 'La porte est fermée. Il faudrait d’abord parler à Greta.', x: 17, y: 76,
        p: ['Le tonneau se referme derrière vous. Trois issues : la salle, la ruelle, et une trappe qui sent très mauvais.'],
        q: ['Par où vous sortez ?'], gens: [['Greta, à travers le tonneau', '« Ni repris ni échangé ! »']],
        vers: [['griffon', 'Retourner au comptoir'], ['guet', 'La ruelle passe devant la caserne'], ['egouts', 'Soulever la trappe']] },
      { id: 'marches', depart: 1, ic: 'oeil', n: 'La maison Kessel', d: 'On vous a trouvés morts sur ses marches.', x: 76, y: 30,
        p: ['Une grande maison noire, au bout d’une rue vide. Sur les marches, dans la neige, vos trois silhouettes. Quelqu’un a posé une bougie à côté.'],
        q: ['Mettez-vous dans vos traces. Ça fait quoi ?', 'Dedans, pas un bruit. Vous êtes sûrs de vouloir entrer maintenant ?'],
        gens: [['Un voisin, à sa fenêtre', '« Le baron ne sort plus. Lundi, on lui a livré une caisse, il y avait du sable partout. Et hier, il a fait monter à boire pour cinq. »'], ['Un chien', 'Il vous renifle, réfléchit, puis commence à creuser un trou.']],
        opts: [
          { t: 'Examiner vos traces', s: 'S', d: 7, ok: 'On vous a déposés là, bien rangés, par ordre de taille. Vous n’êtes pas morts ici. Une seule paire de bottes repart, vers le fleuve.', prix: 'Vous n’êtes pas morts ici : on vous a posés. Le voisin vous a vus vous recoucher dans la neige.', ko: 'La neige est froide. C’est tout ce que vous apprenez.', puis: { ok: 'Par ordre de taille. Qui fait ça ? Quel genre de personne range des cadavres ?', prix: 'Il ferme ses volets. Très vite.', ko: 'Il y a des soirs comme ça.' } },
          { t: 'Regarder par la fenêtre', s: 'A', d: 8, atout: 'kessel', ok: 'Un homme assis, un verre à la main, parfaitement immobile. Derrière lui, une lumière bleue se promène. Si vous entrez, vous saurez où mettre les pieds.', prix: 'Vous voyez le salon, et une lumière bleue. La gouttière vous reste dans la main.', ko: 'La gouttière cède. Vous aussi.', dmg: 1, puis: { ok: 'Retenez bien la disposition : 1 de plus à tous vos jets, à l’intérieur.', prix: 'Ça vous servira à l’intérieur : 1 de plus. Et tu as une gouttière.', ko: 'Le chien recule d’un pas, pour te laisser la place dans le trou.' } }],
        vers: [['maison', 'Pousser la porte'], ['apothicaire', 'Un flacon vide dans la neige, avec une adresse'], ['guet', 'Une affiche, sur le mur, avec vos visages'], ['egouts', 'Une grille au pied du mur, et du sable']] },
      { id: 'temple', depart: 1, ic: 'marteau', n: 'Le temple de Sigmar', d: 'On y prépare un enterrement. Le vôtre.', x: 56, y: 22,
        p: ['Trois cercueils vides, trois bouquets modestes, et un prêtre qui répète son discours. « Ils étaient… comment dire… ponctuels ? »'],
        q: ['C’est votre enterrement. Vous êtes au fond de la salle. Que faites-vous ?', 'Qui est venu pleurer ton personnage ? Et qui n’est pas venu ?'],
        gens: [['Le prêtre', '« Vous connaissiez les défunts ? Il me manque une anecdote gentille. Une seule suffirait. »'], ['Une vieille dame qui pleure', '« Je ne les connaissais pas. Je viens pour le buffet. »']],
        opts: [
          { t: 'Corriger votre éloge', s: 'P', d: 8, fate: 1, ok: 'Le prêtre note tout. L’éloge est magnifique. La salle pleure, vous aussi. Vous gagnez un point de Destin.', prix: 'L’éloge est magnifique, mais il dure deux heures. Vous gagnez un point de Destin et une crampe.', ko: 'Le prêtre vous trouve bien informé. Il recule, un marteau à la main.', puis: { ok: 'Dis-nous la phrase qu’il a gardée pour la fin.', prix: 'Quelqu’un ronfle au premier rang. C’est ta famille.', ko: 'Tu sors à reculons, en chantant un cantique.' } },
          { t: 'Lire le registre des morts', s: 'S', d: 8, ok: 'Trois noms, les vôtres. Cause du décès : « poison, très cher ». Obsèques payées hier matin, par un homme en noir.', prix: 'Vos trois noms, et la cause : « poison ». Le prêtre vous a vus lire.', ko: 'Vous lisez la mauvaise page. Une certaine Hilda est morte d’un fromage.', puis: { ok: 'Hier matin. Vous êtes morts cette nuit. Ça vous inspire quoi ?', prix: 'Du poison. Mais versé par qui ?', ko: 'Pauvre Hilda. Mais ça ne vous avance pas.' } }],
        vers: [['cercueils', 'Trois cercueils vides. À votre taille'], ['apothicaire', 'Le prêtre parle de « poison »'], ['logis', 'Une couronne de fleurs, signée « votre logeuse »'], ['marche', 'Le buffet arrive du marché de nuit']] },
      { id: 'marche', ic: 'rat', n: 'Le marché de nuit', d: 'Soupes, lames et rumeurs, sous les lanternes.', x: 42, y: 42,
        p: ['Cent lanternes, mille odeurs. On vend des saucisses, des amulettes, et des saucisses-amulettes.'],
        q: ['Prenez votre temps. Qu’est-ce que chacun de vous a envie de faire, ici ?'],
        gens: [['Un marchand d’amulettes', '« Celle-ci protège de la mort ! » Il vous regarde mieux. « Vous l’avez déjà achetée ? »'], ['Une enfant', '« Maman, c’est les gens de l’affiche. Ceux qui sont morts. »']],
        opts: [
          { t: 'Acheter un plan de la ville', s: 'P', d: 7, it: ['plan'], ok: 'Un cartographe borgne vous cède son seul plan juste. « Les autres, je les ai dessinés de l’œil qui manque. »', prix: 'Vous avez le plan. Le cartographe a votre écharpe.', ko: 'Il vous vend un plan. C’est celui d’une autre ville.', puis: { ok: 'Regardez l’écran : vous voyez enfin toute la ville, même ce qu’on ne montre pas aux visiteurs.', prix: 'Tu as froid, mais tu sais où tu as froid.', ko: 'Elle est très jolie, cette ville. Quelqu’un d’autre vend des plans ? Les quais, peut-être.' } },
          { t: 'Jouer aux dés avec les bateliers', s: 'P', d: 8, or: 15, ok: 'Vous gagnez 15 couronnes et trois ennemis.', prix: 'Vous gagnez 15 couronnes. On vous demande très poliment de ne jamais revenir.', ko: 'Vous perdez vos lacets.', puis: { ok: 'Tu as triché ? Sois honnête, ils ne t’entendent pas.', prix: 'Ils ont souri en le disant. C’était le plus inquiétant.', ko: 'Tu marches un peu moins vite, maintenant.' } },
          { t: 'Écouter les rumeurs', s: 'S', d: 7, su: ['egouts'], ok: 'Un homme en noir a fait livrer une caisse immense chez Kessel. Trop lourde pour la rue : elle est passée par les égouts.', prix: 'On parle d’une caisse, des égouts, de la maison Kessel. On parle aussi de vous, maintenant.', ko: 'La rumeur du jour : trois cadavres se promènent. Vous préférez partir.', puis: { ok: 'Un nouveau lieu, donc : les égouts. Personne ne vous force.', prix: 'Un passage par les égouts. Et quelques regards insistants.', ko: 'On les décrit très bien, d’ailleurs.' } }],
        vers: [['quais', 'Les bateliers rentrent au port'], ['guet', 'On crie « Au voleur ! ». On vous montre du doigt'], ['egouts', 'Une bouche d’égout fume, et chuchote'], ['griffon', 'Une chope passe, avec des jambes dessous']] },
      { id: 'quais', ic: 'larme', n: 'Les quais du Reik', d: 'Des bateaux, du brouillard, des gens pressés.', x: 60, y: 66,
        p: ['Le fleuve fume. Un batelier décharge des tonneaux sans jamais lever les yeux. Sur le quai, une longue traînée de sable. En plein hiver.'],
        q: ['C’est calme, ici. Vous vous asseyez une minute ? De quoi parlez-vous ?'],
        gens: [['Le batelier', '« J’ai rien vu. Et ce que j’ai vu, c’était une caisse. Et la caisse, elle respirait. »'], ['Une passeuse', '« Hier, trois ivrognes ont voulu me payer en chèvre. » Elle plisse les yeux. « Attendez… »']],
        opts: [
          { t: 'Faire parler le batelier', s: 'P', d: 8, it: ['plan'], ok: 'Il parle d’une caisse venue du sud, très loin au sud. Et il vous donne son plan de la ville, pour que vous partiez.', prix: 'Il donne son plan de la ville, et garde votre ceinture.', ko: 'Il vous montre la rivière. De très près.', dmg: 1, puis: { ok: 'Du sable, une caisse, le sud. Et cet homme en noir qui paie tout.', prix: 'Tu tiens ton pantalon d’une main. Mais tu as un plan.', ko: 'L’eau est à deux degrés. Pas l’accueil.' } },
          { t: 'Repêcher un tonneau', s: 'F', d: 8, it: ['gnole'], ok: 'De l’eau-de-vie naine. Le fleuve a bon goût, pour une fois.', prix: 'Le tonneau est plein. Un poisson à l’intérieur a l’air très heureux.', ko: 'C’est le tonneau qui vous a repêché.', dmg: 1, puis: { ok: 'Les deux autres, vous l’avez aidé, ou vous avez commenté ?', prix: 'On garde le poisson ?', ko: 'Tu ressors avec une algue en moustache. Ça te va bien.' } }],
        vers: [['peniche', 'Monter sur une péniche noire, sans lanterne'], ['egouts', 'La traînée de sable entre sous terre'], ['marches', 'Des traces de bottes montent vers une grande maison'], ['griffon', 'La passeuse a soif, et elle est bavarde']] },
      { id: 'logis', depart: 1, ic: 'homme', n: 'Chez vous', d: 'La chambre que vous louez à trois, au-dessus d’un tanneur.', x: 14, y: 40,
        p: ['Votre logeuse ouvre, pousse un cri, puis se reprend. « Morts ou pas, le loyer, c’est le premier du mois. » Derrière elle, quelqu’un a déjà mis vos pantoufles.'],
        q: ['Une seule chambre pour trois. Qui dort où ? Et quel objet voulez-vous absolument récupérer ?'],
        gens: [['La logeuse', '« J’ai pleuré. Dix bonnes minutes. Après, j’ai passé l’annonce. »'], ['Le nouveau locataire', '« C’est douillet. Par contre, il y a un poulet. »']],
        opts: [
          { t: 'Récupérer vos économies', s: 'A', d: 7, or: 10, ok: 'Sous la troisième latte, 10 couronnes. Et un mot que vous n’avez pas écrit : « Merci pour hier soir. V. »', prix: '10 couronnes, et un mot signé « V. ». Le locataire garde les pantoufles.', ko: 'Le locataire dort sur la latte. Il a le sommeil léger et le poing lourd.', dmg: 1, puis: { ok: '« V. » Vous connaissez quelqu’un dont le nom commence par V ?', prix: '« V. » Ça ne te dit rien. Les pantoufles, elles, te manquent.', ko: 'Tu t’excuses. Dans ta propre chambre.' } },
          { t: 'Dire au revoir à quelqu’un', auto: 1, fate: 1, ok: 'Vous frappez à une porte, une seule, celle qui compte. Vous gagnez un point de Destin.', puis: { ok: 'Qui ouvre ? Et qu’est-ce que tu lui dis ?' } }],
        vers: [['griffon', 'Votre veste sent la bière et la chèvre'], ['temple', 'Un faire-part sur la porte : vos obsèques, ce soir'], ['marches', 'Dans la poche, une adresse : maison Kessel'], ['guet', 'La logeuse a prévenu la garde']] },
      { id: 'egouts', cache: 1, ic: 'serpent', n: 'Les égouts', d: 'Un passage, paraît-il, jusque sous la maison Kessel.', x: 84, y: 62,
        p: ['De l’eau noire jusqu’aux genoux. Une lueur verte, au loin. Et des voix, très rapides, qui se taisent quand vous approchez.'],
        q: ['Vous chuchotez, d’accord ? Qui passe devant ?'],
        gens: [['Une voix dans le noir', '« Pas-vu, pas-entendu ! Homme-rat n’existe pas, non-non ! »'], ['Si quelqu’un parle des hommes-rats', 'Officiellement, ils n’existent pas. L’Empire est formel. Celui-ci te fait coucou.']],
        opts: [
          { t: 'Suivre la lueur verte', s: 'A', d: 9, it: ['bombe'], ok: 'Une silhouette détale en laissant tomber une bombe de Nuln. Elle avait une queue. Vous n’en parlerez à personne.', prix: 'Vous avez la bombe. Et une morsure, petite, très nette.', ko: 'La lueur s’éteint. Quelque chose vous passe entre les jambes en ricanant.', dmg: 2, puis: { ok: 'Vous vous mettez d’accord : c’était un très gros rat.', prix: 'Ça va gonfler. C’est normal. Sûrement.', ko: 'Vous ressortez. Personne ne dit rien.' } },
          { t: 'Creuser sous la maison Kessel', s: 'F', d: 8, fx: ['squelettes', 2, -5], ok: 'Vous descellez une poutre. Au-dessus, quelque chose de lourd tombe, avec un bruit de bronze.', prix: 'La poutre cède, et vous recouvre de plâtre. Au-dessus, quelque chose est tombé.', ko: 'La poutre ne bouge pas. Votre dos, si.', dmg: 1, puis: { ok: 'Un garde vient d’y laisser des plumes. Ou des os. Ça vous servira.', prix: 'Tu as l’air d’une statue. Mais ça vous servira.', ko: 'Crac. Ce n’était pas la poutre.' } }],
        vers: [['cave', 'Une échelle. Au-dessus, une cave, et du sable'], ['quais', 'Suivre le courant'], ['guet', 'Une grille donne sur les cellules'], ['boutique', 'Une trappe sent la bière']] },
      { id: 'apothicaire', ic: 'larme', n: 'L’apothicaire', d: 'Il vend des remèdes, et leur contraire.', x: 31, y: 23,
        p: ['Une boutique étroite, mille bocaux. L’un d’eux vous suit du regard. Derrière le comptoir, un petit homme vous reconnaît, et devient très pâle.'],
        q: ['Qu’est-ce que tu touches, alors que c’est écrit « Ne pas toucher » ?'],
        gens: [['L’apothicaire', '« Satisfait ou remboursé. Personne n’est jamais revenu. » Un temps. « Jusqu’ici. »'], ['Le bocal', 'Il cligne. Une fois pour oui, deux fois pour non. Il s’ennuie beaucoup.']],
        opts: [
          { t: 'Demander qui a acheté du poison', s: 'P', d: 8, ok: '« Trois doses. Un homme maigre, tout en noir. Il a demandé si ça faisait mal. J’ai trouvé ça délicat. » La livraison : maison Kessel.', prix: '« Un homme en noir, livré maison Kessel. » Il vous facture le renseignement, et une dose de poison, que l’homme en noir a oublié de régler. Vous refusez.', ko: '« Secret professionnel. » Il montre un squelette dans un coin. « Mon dernier associé était bavard. »', puis: { ok: 'Un assassin qui s’inquiète pour vous. C’est presque gentil.', prix: 'Il veut que vous payiez votre propre poison. Réaction ?', ko: 'Le squelette a l’air d’accord.' } },
          { t: 'Vous faire ausculter', s: 'S', d: 8, it: ['gnole'], ok: 'Il sent votre haleine, et recule. « Mon poison. Une dose entière. Vous étiez morts, c’est garanti. Et là, vous êtes en pleine santé. Ce n’est pas un remède, ça. C’est quelqu’un. » Il vous offre une bouteille, pour se remettre.', prix: '« Vous étiez morts. Et vous ne l’êtes plus. Je ne vends rien qui fasse ça. » Il boit, puis vous laisse la bouteille.', ko: 'Il vous fait une prise de sang. Puis une autre. Il commence à y prendre goût.', dmg: 1, puis: { ok: 'Quelqu’un vous a fait revenir. Qui ? Vous n’en savez rien. Moi non plus.', prix: 'Vous étiez morts. Pour de bon. Dis-moi ce que ça te fait.', ko: 'Tu reprends ton bras. Poliment, mais fermement.' } }],
        vers: [['marches', 'L’adresse de livraison : maison Kessel'], ['quais', 'Le poison est arrivé par bateau'], ['temple', 'Il livre aussi des cierges. Pour ce soir. Pour vous'], ['marche', 'Le bocal regarde fixement vers le marché']] },
      { id: 'guet', ic: 'cuirasse', n: 'La caserne du guet', d: 'Des gardes, des cellules, et votre dossier.', x: 44, y: 85,
        p: ['Au mur, vos trois portraits, très ressemblants. En dessous : « RECHERCHÉS. VOL DE CHÈVRE. » Un sergent lève les yeux de son bouillon.'],
        q: ['Sous ton portrait, il y a une petite phrase. Qu’est-ce qui est écrit ?'],
        gens: [['Le sergent Brandt', '« Vous êtes morts ce matin, j’ai signé. Si vous êtes vivants, je dois tout recommencer. Soyez gentils. »'], ['Un prisonnier', '« Moi, c’est pour une oie. On devrait se regrouper. »']],
        opts: [
          { t: 'Lire le rapport de la nuit', s: 'S', d: 8, ok: '« Quatre heures. Un homme en noir dépose trois ivrognes sur les marches Kessel, et salue poliment. Rien à signaler. »', prix: 'Un homme en noir vous a déposés sur les marches Kessel. Le sergent vous fait signer le rapport. Comme témoins.', ko: 'Le rapport est en vers. Le sergent a des ambitions.', puis: { ok: '« Rien à signaler. » Trois corps. Comment tu réagis ?', prix: 'Vous êtes donc témoins de votre propre mort. Officiellement.', ko: 'Il attend un compliment. Il a l’air très sensible.' } },
          { t: 'Ouvrir l’armoire des objets saisis', s: 'A', d: 9, it: ['cuir'], ok: 'Une cuirasse, presque à votre taille. Elle a une étiquette : « Preuve ». Plus maintenant.', prix: 'Vous sortez avec une cuirasse sous le manteau. Vous marchez comme une armoire.', ko: 'L’armoire contient un garde. Il dormait.', dmg: 1, puis: { ok: 'Une preuve de quoi, d’après toi ?', prix: 'Le sergent te regarde passer. « Vous avez pris du poids ? »', ko: '« Cinq minutes ! » crie-t-il. « J’avais encore cinq minutes ! »' } }],
        vers: [['marches', 'Le rapport parle des marches Kessel'], ['temple', 'Une patrouille part à un enterrement'], ['egouts', 'Le prisonnier connaît une sortie, par en dessous'], ['griffon', 'Le sergent finit son service. Il a soif']] },
      // Les quatre fins. Hors de la carte : on y arrive par une piste, à partir de onze heures
      { id: 'maison', va: 'kessel', hors: 1, fin: 1, min: 3, ic: 'oeil', n: 'Entrer chez Kessel', d: 'Fin du feu. Combat, énigme, fuite. 50 min.' },
      { id: 'cave', va: 'coffre', hors: 1, fin: 1, min: 3, ic: 'serpent', n: 'La cave de Kessel', d: 'Fin du feu, par-dessous, sans le combat. 30 min.' },
      { id: 'peniche', va: 'peniche', hors: 1, fin: 1, min: 3, ic: 'larme', n: 'La péniche noire', d: 'Fin du fleuve. Combat, naufrage. 35 min.' },
      { id: 'cercueils', va: 'cercueils', hors: 1, fin: 1, min: 3, ic: 'marteau', n: 'Vos cercueils', d: 'Fin des obsèques. Faire le mort, choix, combat. 35 min.' },
      { id: 'tournee', va: 'tournee', hors: 1, fin: 1, min: 3, ic: 'fiole', n: 'La dernière tournée', d: 'Fin de la taverne. Pas de combat, une discussion. 25 min.' },
    ],
    notes: { min: '50 min', but: 'Ils vont où ils veulent. Chaque lieu ouvre des pistes vers d’autres lieux, et tout se recoupe. Il y a quatre fins possibles.', faire: [
      'Demande où ils vont et clique la piste. Tu peux aussi les envoyer n’importe où depuis ta carte.',
      'Chaque nouveau lieu fait avancer l’heure. À partir de onze heures (trois lieux visités), les quatre fins s’ouvrent. C’est eux qui choisissent laquelle, souvent sans le savoir.',
      'Les fins : entrer chez Kessel (ou par la cave), monter sur la péniche, s’allonger dans les cercueils, rester boire. Les boutons « Lancer une fin », sous ta carte, marchent à tout moment.',
      'L’enquête : qui les a tués, et pourquoi ? Presque chaque lieu donne un bout de réponse. Personne en ville ne sait pourquoi ils sont revenus.',
      'LA VÉRITÉ, pour toi seul. Hier, dix heures du soir : l’homme en noir leur paie à boire au Griffon et leur fait signer un contrat. Minuit : ils volent la chèvre et partent en chantant. Deux heures : dans la cave de Kessel, ils sortent quelque chose d’un petit sarcophage, puis il leur sert à boire dans une coupe en or. Quatre heures : ils meurent, il les pose sur les marches. Il empoisonne aussi le baron. Au matin : le guet, puis la morgue. Ce soir : ils se relèvent.',
      'Ce qu’ils peuvent trouver ce soir, toujours à trois endroits au moins : c’était du poison (temple, apothicaire, journal). Un homme en noir a tout payé (Greta, guet, apothicaire, temple). Tout passe par la maison Kessel (Anselm, quais, apothicaire, guet). Il part en Bretonnie (dans chaque fin).',
      'Ce qu’ils ne trouveront pas : ce qu’il y avait dans le sarcophage, et qui les a relevés. C’est pour les deux autres soirées. S’ils demandent : « Bonne question. »',
      'L’homme en noir a fini son travail et prépare son départ. Il passe chez Kessel effacer ses traces, aux quais charger la caisse, au temple vérifier les corps, au Griffon boire un dernier verre. C’est pour ça qu’on peut le croiser à chaque fin.',
      'Ils inventent un lieu ? Dis oui. « Ils vont ailleurs », sous ta carte, te donne quelqu’un et un problème.',
      'Compte une heure pour la fin, palmarès compris. S’il est tard, choisis la plus proche de là où ils sont.'],
      coince: 'Un homme en noir passe au bout de la rue. Il salue poliment, et tourne au coin. Il allait vers la fin la plus proche.' } },

  { id: 'auberge', fig: ['chevre', 0], act: 0, type: 'approach', bg: [0, 0], k: 'Rue des Tanneurs', t: 'Le Griffon Borgne', p: [
    'Le silence tombe à votre entrée. Derrière le comptoir, Greta, deux mètres de muscles et un tablier, pose lentement son torchon.',
    '« Vous. Vous avez un sacré culot. Où est ma chèvre ? »'],
    opts: [
      { t: 'Négocier avec Greta', s: 'P', d: 9, ok: '« Vous buviez avec un type maigre, tout en noir, sans nom. Il payait tout. Personne ne paie tout, sauf s’il veut quelque chose. »', prix: 'Elle parle, contre la promesse écrite de lui rapporter une chèvre.', ko: 'Elle parle, en vous tenant par le col au-dessus du sol.', dmg: 1 },
      { t: 'Interroger les ivrognes', s: 'S', d: 7, ok: 'Vous démêlez cinq récits incohérents : une signature, une chèvre, un escalier, une coupe en or, et le noir.', prix: 'Ils racontent tout, dans le désordre, en vous faisant payer la tournée.', ko: 'Le vieux Jurgen vous raconte sa guerre. Toute sa guerre. Puis cinq souvenirs, dans le désordre.' },
      { t: 'Fouiller votre table d’hier', s: 'A', d: 7, ok: 'Sous la table, un bout de contrat déchiré. Trois signatures : les vôtres.', prix: 'Un bout de contrat, collé sous la table avec quelque chose que vous refusez d’identifier.', ko: 'Une écharde, un rat, et un bout de contrat. Le rat n’était pas content.', dmg: 1 },
    ],
    notes: { min: '12 min', but: 'La scène de comédie. Ils découvrent qu’ils ont passé une nuit mémorable.', dire: 'Greta parle fort et n’a peur de rien. Elle les aime bien, au fond.', faire: [
      'Demande à chaque joueur : « Raconte-nous une chose honteuse que ton personnage a faite hier soir. » C’est souvent le meilleur moment de la soirée.',
      'La chèvre s’appelle Volkmar, comme le Grand Théogoniste, chef du culte de Sigmar. C’est presque un blasphème.'],
      coince: 'Greta lâche l’adresse : « Vous êtes partis en chantant vers la maison Kessel. »' } },

  { id: 'souvenirs', butin: { or: 10, it: [] }, act: 0, retour: 'ville', carrefour: 'griffon', type: 'puzzle', kind: 'seq', bg: [0, 0], k: 'Énigme à trois', t: 'Que s’est-il passé hier ?', p: ['Chacun ne se rappelle que d’un morceau de la nuit. Racontez-vous vos souvenirs, puis remettez-les dans l’ordre.'],
    vis: [[3, 0], [1, 2], [4]], flou: true,
    cards: [
      { t: 'La coupe', d: 'Vous trinquez dans une coupe en or, à la lumière de trois lanternes.' },
      { t: 'La chèvre', d: 'Vous courez dans la rue avec une chèvre. Vos doigts sont tachés d’encre.' },
      { t: 'Le noir', d: 'Une coupe roule sur le sol. Quatre heures sonnent. Vous tombez.' },
      { t: 'Le contrat', d: 'Un homme en noir vous tend une plume. L’encre coule sur vos doigts.' },
      { t: 'L’escalier', d: 'Vous descendez dans une cave, une lanterne chacun. Plus de chèvre. Elle a préféré rester dehors.' },
    ], sol: [3, 1, 4, 0, 2],
    win: 'Vous avez signé quelque chose, volé une chèvre, et bu dans une cave. Puis plus rien. Mais qui servait ?',
    hints: ['L’encre et la chèvre sont les deux fils à suivre.', 'On ne peut pas avoir les doigts tachés avant d’avoir signé.', 'Les lanternes servent dans l’escalier, avant d’éclairer la coupe.'],
    notes: { min: '10 min', but: 'Première énigme d’équipe : chaque joueur détient une pièce du puzzle.', faire: [
      'L’écran appelle un joueur. Les deux autres ferment les yeux. Il appuie lui-même sur Espace pour voir, puis pour cacher.',
      'Ensuite chacun raconte ce qu’il a vu, avec ses mots. Encourage-les à en rajouter.',
      'Solution : contrat, chèvre, escalier, coupe, noir. Une erreur remet tout à zéro, sans pénalité.'],
      coince: 'Un souvenir oublié ? Le personnage peut le revoir en buvant une gorgée de bière de Greta. Elle est infecte.' } },

  { id: 'echoppe', act: 0, retour: 'ville', carrefour: 'boutique', type: 'shop', fig: ['chevre', 0], bg: [0, 0], k: 'Boutique', t: 'L’arrière-boutique de Greta', p: [
    'Greta pousse un tonneau. Derrière, un mur entier d’objets oubliés par des clients morts, ou pressés.',
    '« Vous cherchez des ennuis ? Alors équipez-vous. Et rapportez ma chèvre. »'],
    stock: [['gnole', 10], ['bombe', 15], ['gants', 20], ['bottes', 20], ['cuir', 25]],
    notes: { min: '5 min', but: 'Une seule bourse pour trois : à eux de se mettre d’accord.', dire: 'Greta vante chaque objet en racontant la mort de son dernier propriétaire.', faire: [
      'Clique un objet, puis le héros qui le portera. L’effet est automatique ensuite.',
      'Un seul essai de marchandage par boutique : jet de Présence. Réussi, tout baisse de 5. Raté, tout monte de 2.',
      'Tu peux ajouter ou retirer des couronnes dans ton panneau, par exemple si quelqu’un met son objet en gage.'],
      coince: 'Donne-leur un sablier : « Je ferme dans deux minutes. »' } },

  { id: 'kessel', act: 0, type: 'approach', bg: [2, 1], k: 'Rue des Collectionneurs', t: 'La maison Kessel', p: [
    'La porte est entrouverte. Le baron Kessel, collectionneur d’antiquités, vous attend dans son salon.',
    'Il est assis, un verre à la main. Il est entièrement fait de sable.',
    'Au fond du couloir, une lumière bleue bouge entre les vitrines.'],
    opts: [
      { t: 'Avancer sans bruit', s: 'A', d: 9, ok: 'Vous voyez trois squelettes en armure de bronze. Eux ne vous ont pas vus.', prix: 'Vous avancez bien, jusqu’à la dernière latte du parquet.', ko: 'Vous éternuez. Le baron s’effondre en dune.', dmg: 1 },
      { t: 'Étudier le baron', s: 'S', d: 9, ok: 'Ce sable n’est pas d’ici. Il vient de l’intérieur du corps, et il est encore chaud.', prix: 'De la magie ancienne. Vous avez du sable sur les doigts, et il bouge.', ko: 'Vous touchez son nez. Vous avez maintenant son nez.' },
      { t: 'Forcer le cabinet privé', s: 'F', d: 9, ok: 'La porte cède. Un coffre de pierre, fermé par quatre sceaux, trône sur le bureau.', prix: 'La porte cède, avec le mur. Quelque chose a entendu.', ko: 'Votre épaule cède avant la porte.', dmg: 2 },
    ],
    notes: { min: '10 min', but: 'Changer de ton : on passe de la comédie à l’inquiétude. Baisse la voix.', faire: [
      'Décris les vitrines : masques, bijoux, momies de chats. Laisse-les toucher à tout.',
      'S’ils réussissent la discrétion, dis-leur qu’ils frapperont les premiers. C’est toujours le cas, mais ils seront contents.'],
      coince: 'Une vitrine explose et le combat commence.' } },

  { id: 'squelettes', butin: { or: 15, it: ['bronze'] }, act: 0, type: 'fight', bg: [2, 1], k: 'Combat', t: 'Les gardes de la vitrine', p: [],
    foes: [
      { n: 'Porte-hache', ic: 'crane', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Porte-bouclier', ic: 'crane', hp: 6, def: 8, dmg: 2, atk: 1 },
      { n: 'Gardien à la faux', ic: 'crane', v: 1, hp: 10, def: 8, dmg: 3, atk: 1 },
    ], win: 'Le dernier crâne roule jusqu’à vos pieds, claque des mâchoires, et s’éteint. Le bronze retombe en silence.',
    notes: { min: '15 min', but: 'Premier combat. Léger, pour prendre le rythme.', faire: [
      'Chaque héros agit une fois : clique un ennemi, puis « Attaquer ». Deux dés pour toucher, un dé pour les dégâts.',
      'Puis c’est le tour des ennemis : le joueur visé lance deux dés pour esquiver. Toi, tu ne lances jamais rien.',
      'Les ennemis râlent dans des bulles, une par tour. Lis-les avec une voix idiote, en restant très sérieux.',
      'Demande « à quoi ça ressemble ? » à chaque joueur qui achève un ennemi.',
      'Un héros à zéro est à terre. Il peut dépenser un point de Destin pour se relever.'],
      coince: 'Si ça traîne, fais tomber une armoire sur le dernier squelette et clique « Terminer le combat ».' } },

  { id: 'coffre', butin: { or: 20, it: ['gnole'] }, act: 0, type: 'puzzle', kind: 'seq', bg: [2, 1], k: 'Énigme', t: 'Le coffre aux quatre sceaux', p: [
    '« Le roi naît avec l’astre. Il grandit sous l’aile qui voit de haut. Il meurt de la bête sans pattes. Mais celui qui pousse le jour devant lui le ramène. »'],
    cards: [{ ic: 'serpent' }, { ic: 'ankh' }, { ic: 'soleil' }, { ic: 'scarabee' }, { ic: 'oeil' }, { ic: 'faucon' }], sol: [2, 5, 0, 3],
    win: 'Les quatre sceaux pivotent. Dans le coffre : le journal du baron, une coupe en or encore collante, et un creux en forme de cœur.',
    hints: ['Quatre symboles sur six. Une phrase, un symbole.', 'L’aile appartient à un oiseau. L’œil est un piège.', 'Un insecte du désert roule une boule devant lui, comme le soleil.'],
    notes: { min: '10 min', but: 'Énigme de symboles, à résoudre à voix haute.', faire: [
      'Solution : soleil, faucon, serpent, scarabée.',
      'Relis le poème une phrase à la fois s’ils le demandent.',
      'Le scarabée est l’étape difficile : les Égyptiens croyaient qu’il poussait le soleil.'],
      coince: 'Trois indices disponibles. Au-delà, laisse un joueur tenter un jet de Savoir (jet libre, difficulté 7) et donne la réponse.' } },

  { id: 'registre', act: 0, type: 'text', bg: [2, 0], k: 'Le journal du baron', t: 'Trois volontaires', p: [
    '« Lundi. Livré : un sarcophage, d’une taille ridicule. Il est froid. Monsieur V. veut qu’on l’ouvre. J’ai dit non. Il a souri. »',
    '« Mardi. Monsieur V. a trouvé trois volontaires au Griffon Borgne. Il dit qu’ils ne coûteront rien. Après. »',
    '« Mercredi. C’est fait. Ils ont bu dans la coupe. Ils sont morts. Monsieur V. part pour la Bretonnie. Il m’a servi un verre, pour fêter ça. Il y a du sable au fond. »',
    'La dernière ligne tremble. « Lui n’a pas bu. »'],
    notes: { min: '5 min', but: 'Ils savent maintenant qui les a tués, mais pas pourquoi ils sont revenus. Laisse-les sur cette question. Le baron a été tué par le même homme, le même soir.', faire: [
      'Fais lire le journal par un joueur.',
      'S’ils cherchent le sarcophage : il est au sous-sol, vide. Le creux dans le coffre a la forme d’un cœur.',
      'Monsieur V. est Valdemar Krohl. Ils n’apprendront son nom que plus tard. Ne le donne pas.'],
      coince: 'Une odeur de lampe à huile. Il y a quelqu’un dans le couloir.' } },

  { id: 'incendie', act: 0, type: 'chain', bg: [2, 1], k: 'L’homme en noir', t: 'Sortir de là', p: [
    'Il est maigre, très poli, tout en noir. « Morts ce matin, debout ce soir. Vous êtes épuisants. » Il lâche sa lampe.',
    'Les rideaux prennent feu. La porte claque. La clé tourne.'],
    opts: [
      { t: 'Trouver une sortie', s: 'S', d: 8, ok: 'La fumée file vers la bibliothèque. Derrière les livres, une fenêtre.', prix: 'Une fenêtre, derrière la bibliothèque. Il faut juste traverser les flammes.', ko: 'Vous ouvrez un placard. Il brûlait aussi.', dmg: 1 },
      { t: 'Tenir le plafond', s: 'F', d: 8, ok: 'Une poutre tombe. Vous l’attrapez au vol. « Passez ! »', prix: 'Vous tenez la poutre. Vos sourcils, non.', ko: 'La poutre vous accompagne jusqu’au sol.', dmg: 3 },
      { t: 'Sauter le premier', s: 'A', d: 8, ok: 'Vous crevez la vitre et atterrissez dans la neige. Les autres vous atterrissent dessus.', prix: 'Un rosier amortit la chute. Un grand rosier.', ko: 'Vous étiez à l’étage. Vous l’aviez oublié.', dmg: 2 },
    ],
    notes: { min: '8 min', but: 'Une fuite en relais, rapide. Chacun prend un rôle.', dire: 'L’homme en noir est poli, las, agacé. Il ne menace jamais. Il ne donne pas son nom.', faire: [
      'Parle vite, compte à voix haute, ne les laisse pas réfléchir trop longtemps.',
      'L’homme en noir est déjà parti. Même rattrapé, il disparaît dans la fumée.', 'Quoi qu’il arrive, ils sortent vivants. Pour l’instant.'],
      coince: 'Le plancher cède et les dépose dehors.' } },

  { id: 'fin1', act: 0, type: 'end', suite: 'reveil', issue: 1, bg: [0, 0], k: 'L’aube, fin 1 sur 4', t: 'Vous êtes morts. Encore.', p: [
    'La maison Kessel s’effondre en étincelles. Vous êtes dans la neige, noirs de suie, et vivants.',
    'Frère Anselm arrive en courant, écarlate, trois étiquettes à la main. « Vous les aviez… oubliées. »',
    'Le soleil se lève. Dans votre paume, l’un des trois rayons s’éteint. Vos genoux plient, tous les trois, en même temps.',
    'La dernière chose que vous entendez, c’est Anselm. « Oh non. Pas encore. »'], rays: 2,
    notes: { min: '5 min', but: 'Couper net, sans rien expliquer.', faire: [
      'Ils demanderont pourquoi. Réponds seulement : « Bonne question. »',
      'Un dernier appui sur → affiche le palmarès de la soirée. Lis-le comme une remise de médailles.',
      'Demande à chacun sa théorie : pourquoi sont-ils revenus ? Note les réponses, elles sont en or pour la suite.',
      'La partie se sauvegarde toute seule dans ce navigateur, sur cet ordinateur.'] } },

  // ── Fin du fleuve
  { id: 'peniche', act: 0, type: 'approach', bg: [0, 0], k: 'Les quais, dans le brouillard', t: 'La péniche noire', p: [
    'Une longue péniche, sans lanterne et sans nom. Les rameurs ne respirent pas. Ils rament quand même.',
    'À l’arrière, une caisse de pierre, ouverte et vide. À l’avant, un homme maigre, tout en noir, range des papiers.'],
    opts: [
      { t: 'Se glisser à bord', s: 'A', d: 8, ok: 'Trois ombres de plus. Personne ne compte les ombres.', prix: 'Vous êtes à bord. Votre botte, non.', ko: 'Plouf. On vous repêche à la gaffe, sans un mot.', dmg: 1 },
      { t: 'Se faire passer pour l’équipage', s: 'P', d: 8, ok: 'Vous prenez une rame et vous arrêtez de respirer. Vous êtes terriblement convaincants.', prix: 'On vous croit. On vous donne aussi la pire rame.', ko: 'Vous dites bonjour. Les vrais ne disent jamais bonjour.' },
      { t: 'Lire l’étiquette de la caisse', s: 'S', d: 8, ok: '« Contenu : royal. Fragile. Prochaine livraison : Saint-Mouron, Bretonnie. » Et une coupe en or, encore collante, dans la paille.', prix: '« Prochaine livraison : Bretonnie. » Le reste est taché de bière. La vôtre, sûrement.', ko: '« HAUT. BAS. » Quelqu’un a barré les deux.' },
    ],
    notes: { min: '10 min', but: 'Une scène d’infiltration, lente et froide. Ils approchent enfin l’homme en noir.', dire: 'L’homme en noir est poli, las, agacé. Il ne donne pas son nom.', faire: [
      'Chuchote. Fais craquer le bois. Laisse-les se faire des signes.',
      'La caisse est un petit sarcophage vide. Ne dis pas le mot, laisse-les deviner.'],
      coince: 'Un rameur tourne la tête. De très loin. Jusqu’au bout.' } },

  { id: 'equipage', butin: { or: 20, it: ['bottes'] }, act: 0, type: 'fight', bg: [0, 0], k: 'Combat', t: 'L’équipage des noyés', p: [],
    foes: [
      { n: 'Rameur noyé', ic: 'goule', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Rameuse noyée', ic: 'goule', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Le capitaine', ic: 'goule', hp: 10, def: 8, dmg: 3, atk: 1 },
    ], win: 'Le capitaine salue, se couche sur le pont, et redevient ce qu’il était : un noyé, très soulagé.',
    notes: { min: '15 min', but: 'Premier combat. Léger, pour prendre le rythme.', faire: [
      'Chaque héros agit une fois : clique un ennemi, puis « Attaquer ». Deux dés pour toucher, un dé pour les dégâts.',
      'Puis c’est le tour des ennemis : le joueur visé lance deux dés pour esquiver. Toi, tu ne lances jamais rien.',
      'Le pont est glissant : accorde 1 de plus à qui s’en sert, bouton +1.',
      'Un héros à zéro est à terre. Il peut dépenser un point de Destin pour se relever.'],
      coince: 'Une vague emporte le dernier. Clique « Terminer le combat ».' } },

  { id: 'naufrage', act: 0, type: 'chain', bg: [0, 0], k: 'L’homme en noir', t: 'Tout le monde coule', p: [
    '« Morts ce matin, debout ce soir. Vous êtes épuisants. » Il perce la coque d’un petit coup de canne, et devient du sable.',
    'L’eau monte. Elle est à deux degrés.'],
    opts: [
      { t: 'Boucher le trou', s: 'F', d: 8, ok: 'Vous arrachez une porte et vous la plaquez sur le trou. Ça tient, à peu près.', prix: 'Vous bouchez le trou. Avec vous.', ko: 'Le trou s’agrandit. Vous l’avez aidé.', dmg: 2 },
      { t: 'Barrer dans le brouillard', s: 'S', d: 8, ok: 'Une cloche, à gauche. Un chien, à droite. Vous visez le chien.', prix: 'Vous trouvez la rive. Elle est en pierre.', ko: 'Vous barrez très bien, en rond.', dmg: 1 },
      { t: 'Lancer l’amarre', s: 'A', d: 8, ok: 'La corde siffle et s’enroule sur un pilier. Un vrai batelier applaudirait.', prix: 'L’amarre tient. Votre poignet, moins.', ko: 'Vous lancez la corde. Toute la corde.', dmg: 2 },
    ],
    notes: { min: '8 min', but: 'Une fuite en relais, rapide. Chacun prend un rôle.', faire: [
      'Parle vite, compte à voix haute.',
      'L’homme en noir n’était que du sable. Il n’est jamais là en personne.', 'Quoi qu’il arrive, ils atteignent la rive vivants. Pour l’instant.'],
      coince: 'Un tonneau passe. On peut s’accrocher à un tonneau.' } },

  { id: 'fin1b', act: 0, type: 'end', suite: 'reveil', issue: 2, bg: [0, 0], k: 'L’aube, fin 2 sur 4', t: 'Au bord du fleuve', p: [
    'La péniche s’enfonce sans un bruit, comme si elle s’excusait. Vous êtes sur la berge, trempés, et vivants.',
    'Une barque arrive, en zigzag. Frère Anselm rame très mal. Entre ses dents, trois étiquettes. « Vous les aviez… oubliées. »',
    'Le soleil se lève sur l’eau. Dans votre paume, l’un des trois rayons s’éteint. Vos genoux plient, tous les trois, en même temps.',
    'La dernière chose que vous entendez, c’est Anselm. « Oh non. Pas encore. »'], rays: 2,
    notes: { min: '5 min', but: 'Couper net, sans rien expliquer.', faire: ['Ils demanderont pourquoi. Réponds seulement : « Bonne question. »',
      'Un dernier appui sur → affiche le palmarès de la soirée. Lis-le comme une remise de médailles.',
      'Dis-leur qu’il y avait trois autres fins. Ne dis pas lesquelles.',
      'Demande à chacun sa théorie : pourquoi sont-ils revenus ? Note les réponses, elles sont en or pour la suite.'] } },

  // ── Fin des obsèques
  { id: 'cercueils', act: 0, type: 'approach', bg: [2, 0], k: 'Vos obsèques', t: 'Faire le mort', p: [
    'Vous vous allongez. Les cercueils sont à votre taille, et plutôt confortables. On rabat les couvercles, à moitié.',
    'Des pas, lents. Un homme maigre, tout en noir, pose une fleur sur chacun de vous. Il n’a pas l’air triste. Il a l’air de vérifier.'],
    opts: [
      { t: 'Ne plus bouger du tout', s: 'F', d: 8, ok: 'Vous êtes un mort parfait. Vous avez de l’entraînement.', prix: 'Vous tenez. Une larme coule. C’est le pollen.', ko: 'Votre ventre gargouille. Longuement. En deux parties.' },
      { t: 'Lui faire les poches', s: 'A', d: 9, or: 15, ok: '15 couronnes, et un billet plié : « Trois corps, état neuf, à livrer en Bretonnie. »', prix: '15 couronnes. Il a baissé les yeux vers sa poche. Puis vers vous.', ko: 'Votre main rencontre la sienne. Elle est froide et sèche, comme du sable.' },
      { t: 'Écouter ce qu’il marmonne', s: 'S', d: 8, ok: '« Ils devraient sentir. Pourquoi est-ce qu’ils ne sentent pas ? » Il note quelque chose. « Intéressant. »', prix: '« Intéressant », dit-il. Et il vous arrache un cheveu.', ko: 'Il fredonne. C’est votre chanson d’hier soir.' },
    ],
    notes: { min: '10 min', but: 'Une scène où ils doivent se retenir de rire. Installe un vrai silence.', dire: 'L’homme en noir parle tout seul, à voix basse, comme un comptable.', faire: [
      'Fais-les s’allonger ou fermer les yeux, pour de vrai. Celui qui rit lance un dé de Présence, pour voir.',
      'Le prêtre continue son discours pendant ce temps. Il se trompe dans les noms.'],
      coince: 'Une mouche se pose sur un nez. Lequel ?' } },

  { id: 'miroir', act: 0, type: 'choice', bg: [2, 0], k: 'Un petit miroir', t: 'Il se penche sur vous', p: [
    'Il sort un petit miroir de poche et l’approche de vos lèvres, un par un. Il attend la buée.'],
    opts: [
      { t: 'Ne rien faire', d: 'Retenir votre souffle. Le plus longtemps possible.', fate: 1, r: ['Vous ne respirez plus. Le miroir reste net. Il compte à voix basse : vingt, trente, quarante. Vous devenez violets. Il vous regarde, vous.', '« Morts », dit-il. « Et pourtant, vous avez changé de chemise. » Il claque des doigts. Chacun gagne un point de Destin, pour son sang-froid.'] },
      { t: 'Lui attraper le poignet', d: 'Tous les trois, en même temps.', r: ['Trois mains se ferment sur sa manche. Dans la salle, quelqu’un s’évanouit sur le buffet.', 'Sa manche se vide. Du sable coule entre vos doigts. Sa voix vient d’ailleurs : « Bien. Alors on va refermer. »'] },
      { t: 'Crier « BOUH »', d: 'C’est votre enterrement, après tout.', r: ['Il ne sursaute pas. Il soupire. Derrière lui, quarante personnes quittent le temple par les fenêtres.', '« Très drôle. » Il range son miroir. « Vous autres. Terminez la cérémonie. »'] },
    ],
    notes: { min: '5 min', but: 'Un choix de groupe. Aucun n’est mauvais, chacun raconte autre chose.', faire: [
      'Laisse-les décider à voix basse, allongés.', 'Quel que soit leur choix, les porteurs de cercueils lâchent leurs capuches. Ce sont des squelettes.'],
      coince: 'Compte à rebours sur tes doigts : cinq, quatre, trois…' } },

  { id: 'porteurs', butin: { or: 15, it: ['anneau'] }, act: 0, type: 'fight', bg: [2, 0], k: 'Combat', t: 'Les porteurs de cercueils', p: [],
    foes: [
      { n: 'Porteur de gauche', ic: 'crane', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Porteur de droite', ic: 'crane', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Maître de cérémonie', ic: 'crane', v: 1, hp: 10, def: 8, dmg: 3, atk: 1 },
    ], win: 'Le maître de cérémonie tombe en morceaux, dans l’ordre, avec beaucoup de dignité.',
    notes: { min: '15 min', but: 'Premier combat. Léger, pour prendre le rythme.', faire: [
      'Chaque héros agit une fois : clique un ennemi, puis « Attaquer ». Deux dés pour toucher, un dé pour les dégâts.',
      'Puis c’est le tour des ennemis : le joueur visé lance deux dés pour esquiver. Toi, tu ne lances jamais rien.',
      'Tout sert d’arme : couronnes de fleurs, cierges, couvercle de cercueil.',
      'Un héros à zéro est à terre. Il peut dépenser un point de Destin pour se relever.'],
      coince: 'Le lustre tombe sur le dernier. Clique « Terminer le combat ».' } },

  { id: 'fin1c', act: 0, type: 'end', suite: 'reveil', issue: 3, bg: [2, 0], k: 'L’aube, fin 3 sur 4', t: 'Ponctuels, pour une fois', p: [
    'Le temple est vide, à part le prêtre. Il n’a pas cessé de lire. « Ils étaient… comment dire… remuants. »',
    'Frère Anselm arrive en courant, trois étiquettes à la main. « Vous les aviez… oubliées. »',
    'Le soleil traverse les vitraux. Dans votre paume, l’un des trois rayons s’éteint. Vos genoux plient, tous les trois, en même temps. Vous retombez dans vos cercueils.',
    'La dernière chose que vous entendez, c’est Anselm. « Oh non. Pas encore. » Et le prêtre, soulagé : « Amen. »'], rays: 2,
    notes: { min: '5 min', but: 'Couper net, sans rien expliquer.', faire: ['Ils demanderont pourquoi. Réponds seulement : « Bonne question. »',
      'Un dernier appui sur → affiche le palmarès de la soirée. Lis-le comme une remise de médailles.',
      'Dis-leur qu’il y avait trois autres fins. Ne dis pas lesquelles.',
      'Demande à chacun sa théorie : pourquoi sont-ils revenus ? Note les réponses, elles sont en or pour la suite.'] } },

  // ── Fin de la taverne
  { id: 'tournee', act: 0, type: 'chain', fig: ['chevre', 0], bg: [0, 0], k: 'Le Griffon Borgne, très tard', t: 'La dernière tournée', p: [
    'Tant pis pour l’enquête. Vous êtes debout, il fait chaud, et Greta offre la première.'],
    opts: [
      { t: 'Tenir la cadence', s: 'F', d: 8, ok: 'Trois nains s’endorment avant vous. L’un d’eux demande votre main.', prix: 'Vous gagnez le concours. Vous perdez l’usage du coude.', ko: 'Vous n’avez rien bu, explique-t-on. C’était la bassine.' },
      { t: 'Lancer une chanson', s: 'P', d: 8, fate: 1, ok: 'Toute la salle reprend le refrain. Même Jurgen pleure. Vous gagnez un point de Destin.', prix: 'Le refrain prend. Les voisins aussi, des cailloux. Vous gagnez un point de Destin.', ko: 'Un chat répond. Il chante mieux.' },
      { t: 'Danser sur la table', s: 'A', d: 8, or: 10, ok: 'On jette des pièces : 10 couronnes. Certaines sont vraies.', prix: '10 couronnes, et une table à rembourser.', ko: 'La table danse aussi. Pas dans le même sens.', dmg: 1 },
    ],
    notes: { min: '10 min', but: 'Un vrai moment de fête. C’est la fin la plus douce, et la plus étrange.', dire: 'Greta rit fort. Pour la première fois, elle s’assoit avec eux.', faire: [
      'Trinquez pour de vrai. Fais inventer le refrain par les joueurs.',
      'Demande à chacun : « Si c’était ta dernière soirée, tu dirais quoi aux deux autres ? » Ne dis pas pourquoi tu poses la question.'],
      coince: 'Un halfling propose un bras de fer. Il a des bras énormes.' } },

  { id: 'payeur', act: 0, type: 'approach', bg: [0, 0], k: 'Quatre heures du matin', t: 'L’homme qui paie tout', p: [
    'La salle est vide. Un homme maigre, tout en noir, s’assoit à votre table et pose quatre bières. « Morts ce matin, debout ce soir. Vous êtes épuisants. »',
    '« Posez vos questions. Une chacun. Après, j’ai une voiture pour la Bretonnie. »'],
    opts: [
      { t: 'Demander : pourquoi nous ?', s: 'P', d: 8, ok: '« Parce que vous avez signé sans lire. Vous n’imaginez pas comme c’est devenu rare. »', prix: '« Parce que vous étiez là. » Il a l’air sincère. C’est pire.', ko: '« C’est une question très triste », dit-il, et il passe à la suivante.' },
      { t: 'Goûter son verre', s: 'S', d: 9, ok: 'Amande, et métal. Le goût d’hier soir. Il avait échangé les verres. Vous les échangez encore. Il sourit : « Bien. »', prix: 'Le goût d’hier soir. Vous n’avez bu qu’une gorgée. Il a noté laquelle.', ko: 'C’est de la bière. Juste de la bière. C’est presque décevant.' },
      { t: 'Lui voler sa bourse', s: 'A', d: 9, or: 25, ok: '25 couronnes, et un reçu : « Trois corps, état neuf. Livraison : Bretonnie. » Livraison de quoi ?', prix: 'Vous avez la bourse : 25 couronnes. Il tend la main, et vous laisse un pourboire.', ko: 'Dans sa poche, il n’y a que du sable. Beaucoup trop, pour une poche.' },
    ],
    notes: { min: '10 min', but: 'La seule fin où ils parlent vraiment à leur assassin. Pas de combat : du calme, et un frisson.', dire: 'Poli, las, presque amical. Il ne donne pas son nom. Il ne ment pas, il répond à côté.', faire: [
      'S’ils demandent pourquoi ils sont revenus, il hausse les épaules : il ne sait pas, et ça l’agace beaucoup.',
      'S’ils l’attaquent, il devient du sable, et sa voix finit sa phrase.'],
      coince: 'Il regarde la fenêtre. « Il fait presque jour. Je suis curieux de voir ça. »' } },

  { id: 'fin1d', act: 0, type: 'end', suite: 'reveil', issue: 4, bg: [0, 0], k: 'L’aube, fin 4 sur 4', t: 'La maison offre', p: [
    'Il ne reste que du sable sur sa chaise. Greta empile les tabourets en fredonnant votre chanson.',
    'La porte s’ouvre. Frère Anselm, essoufflé, trois étiquettes à la main. « Vous les aviez… oubliées. »',
    'Le soleil entre par la fenêtre. Dans votre paume, l’un des trois rayons s’éteint. Vos trois têtes se posent sur la table, en même temps.',
    'Greta croit que vous dormez. Elle vous met une couverture. La dernière chose que vous entendez, c’est Anselm. « Oh non. Pas encore. »'], rays: 2,
    notes: { min: '5 min', but: 'Couper net, sans rien expliquer. Celle-ci se lit tout bas.', faire: ['Ils demanderont pourquoi. Réponds seulement : « Bonne question. »',
      'Un dernier appui sur → affiche le palmarès de la soirée. Lis-le comme une remise de médailles.',
      'Dis-leur qu’il y avait trois autres fins. Ne dis pas lesquelles.',
      'Demande à chacun sa théorie : pourquoi sont-ils revenus ? Note les réponses, elles sont en or pour la suite.'] } },

  // ───────────── Deuxième nuit : Bretonnie
  { id: 'reveil', act: 1, type: 'text', bg: [2, 0], k: 'Trois semaines plus tard, très loin', t: 'Encore ?', rest: true, p: [
    'Il fait noir. Cette fois, ça sent l’encens. Et quelqu’un chante. Faux.',
    'Vous êtes allongés sous une vitre, en robe blanche, des fleurs dans les cheveux. Deux cents paysans sont à genoux devant vous.',
    'Vous vous redressez. Le chant s’arrête. Une poule s’évanouit.',
    'Au premier rang, un vieil homme murmure : « Les saints… Les saints sont réveillés. »'],
    notes: { min: '6 min', but: 'Même début, autre histoire. Cette fois, on les vénère.', faire: [
      'Commence par leur faire raconter la dernière fois, et rappelle leurs théories.',
      'La Bretonnie est le royaume des chevaliers et de la Dame du Lac. Les nobles font la guerre, les paysans font le reste.',
      'Les Blessures sont soignées automatiquement en entrant ici.'],
      coince: 'Une vieille dame demande si elle peut toucher une robe. Elle a déjà les ciseaux.' } },

  { id: 'chapelle', act: 1, type: 'approach', bg: [2, 0], k: 'Chapelle de Saint-Mouron', t: 'Les trois saints', p: [
    'Une pancarte pend à votre cercueil : « LES TROIS SAINTS. NE POURRISSENT PAS. 2 sous la visite, 3 avec le doigt. »',
    'Derrière l’autel, frère Anselm, déguisé en pèlerin, vous fait de grands signes discrets.'],
    opts: [
      { t: 'Bénir la foule', s: 'P', d: 7, or: 10, ok: 'Vous levez une main. Deux cents personnes pleurent. Le panier de la quête déborde : 10 couronnes.', prix: 'Ils pleurent, ils paient 10 couronnes, et ils veulent un deuxième miracle avant midi.', ko: 'Vous avez béni une vache. Son propriétaire exige la même chose pour les autres.' },
      { t: 'Interroger Anselm', s: 'S', d: 7, ok: '« Je vous ai veillés trois semaines. Vous n’avez pas changé. Alors on vous a vendus. Un certain frère Valdemar, tout en noir. »', prix: '« On vous a vendus. » Il rougit. « J’ai peut-être signé le reçu. »', ko: 'Il est si soulagé qu’il ne dit rien d’utile pendant dix minutes.' },
      { t: 'Inspecter le cercueil', s: 'A', d: 7, ok: 'Une facture : « 3 saints, état neuf, 30 couronnes ». Au dos, un plan de la chapelle, avec une crypte sous l’autel.', prix: 'Une facture, et un plan de la chapelle. Il y a une crypte. Il y a aussi un verre cassé.', ko: 'Le couvercle vous retombe dessus. La foule crie au miracle.', dmg: 1 },
    ],
    notes: { min: '10 min', but: 'Comédie, puis le premier indice : l’homme en noir est passé par ici.', dire: 'Anselm est toujours aussi poli. Il a suivi les corps « pour remplir le formulaire de sortie ».', faire: [
      'Laisse-les jouer les saints autant qu’ils veulent.',
      'À la fin, une remarque d’Anselm lance l’enquête : « Il y a autre chose. Depuis trois semaines, ici, plus personne ne meurt. »'],
      coince: 'Anselm les entraîne dehors par la sacristie.' } },

  { id: 'village', act: 1, type: 'lieux', plan: 1, carte: 'cadastre', bg: [0, 2], k: 'Royaume de Bretonnie', t: 'Saint-Mouron', p: [
    'Du chaume, un moulin, un château. Ici, les chevaliers ont tous les droits, et les paysans ont des navets.',
    'Mais à l’étal du boucher, les saucisses bougent. Depuis trois semaines, plus rien n’arrive à mourir.'],
    lieux: [
      { id: 'chateau', va: 'chevalier', ic: 'cuirasse', n: 'Le château', d: 'Sire Enguerrand reçoit. Sa tête aussi.', x: 78, y: 22 },
      { id: 'tombes', va: 'cimetiere', ic: 'crane', n: 'Le cimetière', d: 'Ça frappe. De l’intérieur.', x: 30, y: 24 },
      { id: 'roulotte', va: 'yasmina', ic: 'fiole', n: 'La roulotte', d: 'Elle sent la menthe, et personne ne l’a vue arriver.', x: 62, y: 70 },
      { id: 'crypte0', va: 'crypte', si: 'chevalier', ic: 'oeil', n: 'La crypte', d: 'Sous l’autel de la chapelle. C’est de là que tout vient.', non: 'Une grille, sous l’autel. Sire Enguerrand, au château, porte la clé autour du cou. Enfin, autour de ce qu’il en reste.', fin: 1, x: 47, y: 44 },
      { id: 'cochon', ic: 'goule', n: 'Au Cochon Increvable', d: 'L’auberge. Le plat du jour se défend.', x: 24, y: 64,
        p: ['Le rôti grogne. L’aubergiste le remet dans l’assiette d’un coup de louche. « Il est cuit, hein. Il est juste pas d’accord. »'],
        q: ['On vous offre à manger, à vous, les saints. Ce serait impoli de refuser. Alors ?'],
        gens: [['L’aubergiste', '« Trois semaines que je sers le même cochon. Au début, les gens trouvaient ça pratique. »'], ['La doyenne, 112 ans', '« J’avais prévu de partir mardi. J’avais mis ma belle robe. »']],
        opts: [
          { t: 'Manger le plat du jour', s: 'F', d: 8, soin: 6, ok: 'Vous gagnez, au deuxième round. C’est délicieux. Vous récupérez 6 Blessures.', prix: 'Vous récupérez 6 Blessures. Il bouge encore un peu, à l’intérieur.', ko: 'Le rôti vous a mordu.', dmg: 1, puis: { ok: 'Il t’a regardé dans les yeux, à la fin. Avec respect.', prix: 'Ça passera. Ou ça ressortira.', ko: 'L’aubergiste soupire. « Tout le monde commence par la cuisse. »' } },
          { t: 'Jouer aux cartes avec un noyé', s: 'P', d: 8, or: 15, ok: 'Il est trempé, et très mauvais joueur. Vous gagnez 15 couronnes.', prix: '15 couronnes, mouillées. Il veut sa revanche, chaque nuit, pour toujours.', ko: 'Un noyé ne cligne jamais. Vous auriez dû y penser.', puis: { ok: 'Il paie en pièces et en petits poissons.', prix: 'Il note ton adresse.', ko: 'Il te prend aussi ton chapeau.' } },
          { t: 'Écouter la doyenne', s: 'S', d: 7, su: ['lavoir', 'foret'], ok: '« Ça a commencé la nuit où vous êtes arrivés, mes saints. Demandez à la fée du lavoir. Et méfiez-vous de la forêt, il y a une chèvre. »', prix: 'Elle vous parle du lavoir et de la forêt, puis de ses quatorze enfants. Dans l’ordre.', ko: 'Elle s’est endormie. Vous avez eu peur, et puis non.', puis: { ok: 'Une fée, et une chèvre. Vous, ça vous dit quelque chose, une chèvre ?', prix: 'Le onzième a très bien réussi, paraît-il.', ko: 'Elle ronfle. C’est plutôt bon signe, ici.' } }] },
      { id: 'ferme', ic: 'faucon', n: 'La ferme des Navet', d: 'Une poule sans tête y fait la loi.', x: 84, y: 54,
        p: ['Une poule sans tête poursuit un fermier. Deux voisins regardent, accoudés à la barrière. C’est visiblement la même chose tous les jours.'],
        q: ['Ils vous ont reconnus. « Les saints ! Faites quelque chose ! » Que faites-vous ?'],
        gens: [['Le père Navet', '« On doit neuf navets sur dix au seigneur. Le dixième, on le regarde. »'], ['La mère Navet', '« Un homme en noir nous a acheté du foin. Payé en or. Il a dit : gardez la monnaie, personne n’en aura besoin. »']],
        opts: [
          { t: 'Attraper la poule', s: 'A', d: 8, it: ['cadastre'], ok: 'Vous l’avez ! Pour vous remercier, le père Navet vous donne la carte des terres, avec ses annotations.', prix: 'Vous avez la poule, la carte des terres, et vingt-deux griffures.', ko: 'Elle vous attrape.', dmg: 1, puis: { ok: 'Regardez l’écran : vous voyez tout le domaine, même ce que le seigneur ne montre pas.', prix: 'Elle n’a pas de bec. Comment elle a fait ?', ko: 'Le voisin paie l’autre voisin. Ils avaient parié.' } },
          { t: 'Juger la dispute des voisins', s: 'P', d: 8, or: 10, ok: 'Le navet est coupé en deux. Votre sagesse sera chantée. On vous offre 10 couronnes.', prix: '10 couronnes, et vous êtes parrain d’un petit Navet.', ko: 'Ils se réconcilient. Contre vous.', dmg: 1, puis: { ok: 'Rends-nous ton jugement, avec la voix d’un saint.', prix: 'Comment s’appelle-t-il, ce petit ?', ko: 'Tu n’avais jamais reçu de navet à cette vitesse.' } }] },
      { id: 'lavoir', va: 'dame', cache: 1, ic: 'larme', n: 'Le lavoir', d: 'Une fée y habite. Elle déteste la lessive.', x: 12, y: 44 },
      { id: 'foret', cache: 1, ic: 'chacal', n: 'La forêt', d: 'Des hommes-bêtes s’y cachent. Ils ont un nouveau chef.', x: 50, y: 12,
        p: ['Un feu, des crânes, vingt hommes à tête de bouc. Ils sont prosternés devant leur chef. C’est une chèvre. Elle vous reconnaît.'],
        q: ['C’est Volkmar. La chèvre de Greta. Que faites-vous ?'],
        gens: [['Un homme-bête', '« Grand Chef a mangé la bannière de guerre. Grand Chef est très sage. »'], ['Volkmar', 'Bêêê. (Tout le monde se prosterne.)']],
        opts: [
          { t: 'Parlementer avec Volkmar', s: 'P', d: 9, atout: 'poursuite', ok: 'Elle réfléchit, mâche, puis hoche la tête. Elle viendra quand vous aurez besoin d’elle.', prix: 'Elle viendra. Elle a aussi mangé votre manche.', ko: 'Elle vous tourne le dos. Vingt haches se lèvent. Vous reculez.', dmg: 1, puis: { ok: 'Elle vous aidera plus tard. Ce sera 1 de plus, au bon moment.', prix: 'Vous l’avez de votre côté : 1 de plus, au bon moment.', ko: 'Même chez les monstres, elle a mieux réussi que vous.' } },
          { t: 'Voler le trésor du camp', s: 'A', d: 9, or: 20, ok: '20 couronnes, des cuillères, et le portrait d’une chèvre.', prix: '20 couronnes. Un bouc vous a vu. Il n’a rien dit. Il attend quelque chose.', ko: 'Le trésor était sous le plus gros.', dmg: 3, puis: { ok: 'Le portrait est ressemblant.', prix: 'Il te fait un clin d’œil. C’est long, un clin d’œil de bouc.', ko: 'Il ne dort plus. Courez.' } }] },
    ],
    notes: { min: '25 min', but: 'Un village entier à fouiller. La question de la soirée : pourquoi plus rien ne meurt, ici ?', faire: [
      'Clique le lieu sur ta carte. « → » les ramène au village.',
      'Le château donne la clé de la crypte. La crypte lance la fin de la soirée : garde environ 50 minutes.',
      'Le cimetière et le lavoir sont facultatifs. La roulotte vend de quoi se soigner.',
      'Ne donne pas la réponse : c’est un cœur, sous l’autel, qui empêche de mourir. Eux compris.'],
      coince: 'Anselm accourt : « Le seigneur vous demande. Les deux morceaux. »' } },

  { id: 'chevalier', act: 1, type: 'approach', bg: [2, 1], fig: ['crane', 1], retour: 'village', k: 'Le château', t: 'Sire Enguerrand de Mouron', p: [
    'Il vous reçoit debout, en armure. Sa tête est posée sur la table, entre le pain et le fromage.',
    '« Quinze duels perdus ce mois-ci », dit la tête. « QUINZE ! Et toujours vivant. C’est d’un ennui. »'],
    opts: [
      { t: 'Compatir', s: 'P', d: 8, fate: 1, ok: '« Enfin quelqu’un qui comprend. » La tête pleure. Le corps lui tend un mouchoir, et rate. Vous gagnez un point de Destin.', prix: 'Il vous raconte les quinze duels. Avec les gestes. Vous gagnez un point de Destin.', ko: 'Vous avez dit « garder la tête froide ». Long silence.' },
      { t: 'Examiner la coupure', s: 'S', d: 8, ok: 'Pas une goutte de sang, et le même froid que dans votre paume. Ce qui le retient vient d’en bas. De la chapelle.', prix: 'Même froid que dans votre paume. Vous avez éternué dedans. Il l’a senti.', ko: 'Vous reculez la tête pour mieux voir. Le corps vous gifle.', dmg: 1 },
      { t: 'Lui offrir un beau duel', s: 'F', d: 9, or: 20, ok: 'Vous gagnez en trois passes. Il rayonne. « MERVEILLEUX ! Seize ! » Il vous lance une bourse de 20 couronnes.', prix: 'Vous gagnez, et 20 couronnes. Il veut recommencer demain. Et après-demain.', ko: 'Il gagne. Il en est encore plus triste que vous.', dmg: 3 },
    ],
    notes: { min: '10 min', but: 'Le personnage le plus drôle de la soirée. La tête parle, le corps fait autre chose.', dire: 'Une voix de grand seigneur, très théâtrale. La tête se plaint, le corps s’excuse par gestes.', faire: [
      'Quoi qu’il arrive, il leur donne la clé de la crypte : « Descendez, trouvez ce qui m’empêche de mourir, et cassez-le. »',
      'Les chevaliers bretonniens ne combattent qu’au corps à corps : l’arc, c’est pour les paysans.'],
      coince: '« Prenez la clé. Et si vous passez par la cuisine, on a retrouvé mon bras ? »' } },

  { id: 'yasmina', butin: { or: 0, it: ['anneau'] }, fig: ['capuche', 1], act: 1, type: 'puzzle', kind: 'riddle', bg: [0, 2], k: 'Énigme', t: 'La marchande qui n’a pas d’ombre', p: [
    'Une théière fume. Une femme vous sert à boire : elle avait déjà sorti trois verres. La lanterne n’éclaire aucune ombre derrière elle.',
    '« Des saints qui marchent. C’est très mauvais pour le commerce des reliques. Je m’appelle Yasmina. Asseyez-vous. »',
    '« Répondez à ma devinette, et je vous dirai ce que je sais. »'],
    q: '« Plus je suis grande, moins on me voit. J’habite les tombes avant les morts. Un enfant me craint, une bougie me tue. »', a: 'L’obscurité',
    win: 'Yasmina sourit et vous tend un anneau d’os. « Ce n’est pas un miracle, c’est un objet. Et l’homme en noir vient le reprendre ce soir. » Elle hésite. « Si un jour vous croisez un roi, ne dites jamais “servir”. »',
    hints: ['Elle est dans cette roulotte, derrière vous.', 'On la chasse en allumant quelque chose.'],
    notes: { min: '8 min', but: 'Une respiration, et un indice qui servira devant Settra, à la troisième soirée.', dire: 'Yasmina est douce, amusée, un peu trop calme. Elle est morte depuis longtemps et ne s’en est peut-être pas aperçue.', faire: [
      'Réponse : l’obscurité (les ténèbres, le noir, la nuit : accepte).',
      'Une réponse poétique et bien défendue mérite de passer.',
      'Elle répond volontiers aux questions, une par personne, contre un souvenir du personnage.'],
      coince: 'Donne les deux indices, puis elle souffle la bougie.' } },

  { id: 'bazar', act: 1, retour: 'village', type: 'shop', fig: ['capuche', 1], bg: [0, 2], k: 'Boutique', t: 'Le bazar sans ombre', p: [
    'Yasmina déroule un tapis. Les objets y étaient déjà.',
    '« Tout a appartenu à quelqu’un qui a dit : je reviens tout de suite. »'],
    stock: [['gnole', 10], ['grimoire', 20], ['bottes', 20], ['cuir', 25], ['bombe', 15], ['cadastre', 10]],
    notes: { min: '5 min', but: 'Dépenser le butin avant la crypte.', dire: 'Yasmina ne vante rien. Elle dit seulement comment l’objet a échoué.', faire: [
      'Pousse-les à penser équipe : qui prend les coups ? qui soigne ?',
      'Ils sont à sec ? Yasmina échange 10 couronnes contre un vrai souvenir du personnage, raconté à voix haute. Ajoute-les dans ton panneau.'],
      coince: 'Le vent se lève, elle replie son tapis.' } },

  { id: 'cimetiere', butin: { or: 10, it: ['gnole'] }, act: 1, retour: 'village', type: 'fight', bg: [0, 2], k: 'Combat', t: 'Ceux qui frappent d’en dessous', p: [],
    foes: [
      { n: 'Défunt pressé', ic: 'goule', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Défunte bavarde', ic: 'goule', hp: 7, def: 7, dmg: 2, atk: 1 },
      { n: 'Le fossoyeur', ic: 'goule', hp: 14, def: 8, dmg: 3, atk: 1 },
    ], win: 'Ils se recouchent, vexés, et tirent la terre sur eux comme une couverture.',
    notes: { min: '12 min', but: 'Combat facultatif : des morts qui voudraient bien dormir, et qui le prennent mal.', faire: [
      'Ce ne sont pas des monstres. Ils sont réveillés depuis trois semaines, et de très mauvaise humeur.',
      'Ils portent tous la même plainte : « Ça a commencé quand vous êtes arrivés. »'],
      coince: 'Le coq chante. Ils se recouchent, par habitude.' } },

  { id: 'dame', butin: { or: 0, it: ['larme'] }, act: 1, type: 'puzzle', kind: 'seq', retour: 'village', bg: [0, 2], k: 'Énigme à trois', t: 'La fée du lavoir', p: ['Une femme faite d’eau pose un doigt mouillé sur chaque front. Chacun reçoit un tiers de son message. Interdiction de parler : mimez.'],
    vis: [[4, 5], [0, 2], [3, 1]], cards: [{ ic: 'serpent' }, { ic: 'ankh' }, { ic: 'soleil' }, { ic: 'scarabee' }, { ic: 'oeil' }, { ic: 'faucon' }], sol: [4, 0, 3, 5, 2, 1],
    win: 'L’eau dessine une image : une pyramide noire, et un soleil à trois rayons. Puis la fée vous éclabousse, et c’est fini.',
    hints: ['Chacun a vu deux symboles, avec leur numéro. Montrez d’abord le numéro avec les doigts.', 'Le premier symbole ne cligne jamais.', 'Le dernier est une croix à boucle.'],
    notes: { min: '8 min', but: 'Facultatif. Fou rire garanti : ils doivent mimer, sans un mot.', faire: [
      'Ensuite, plus un mot ni un son : seulement des gestes. Celui qui parle perd 1 Blessure (bouton − dans ton panneau).',
      'Solution : œil, serpent, scarabée, faucon, soleil, ankh (la croix à boucle).',
      'Personne en Bretonnie ne connaît ces symboles. C’est un indice pour la troisième soirée.'],
      coince: 'Autorise les bruits d’animaux.' } },

  { id: 'crypte', butin: { or: 0, it: ['larme'] }, act: 1, type: 'puzzle', kind: 'mirrors', bg: [2, 0], k: 'Énigme', t: 'Le rayon de lune', p: [
    'Sous l’autel, six vieux miroirs et un rayon de lune. Tournez les miroirs. La lumière doit traverser les trois gemmes et atteindre la porte.'],
    w: 7, h: 5, start: [0, 0], goal: [6, 3], gems: [[1, 2], [4, 1], [5, 2]],
    mirrors: [[3, 0, 0], [3, 3, 1], [1, 3, 0], [1, 1, 1], [5, 1, 1], [5, 3, 0]],
    win: 'La porte s’ouvre. Derrière, la pierre change. Ce n’est plus la Bretonnie. C’est bien plus vieux, et il y a du sable.',
    hints: ['Une touche fait pivoter un miroir. Commencez par suivre le rayon depuis la gauche.', 'Le rayon doit revenir en arrière, vers la gauche, avant d’aller à la porte.', 'La première gemme se traverse de bas en haut.'],
    notes: { min: '10 min', but: 'Énigme visuelle. Donne-leur le clavier : chacun a deux miroirs.', faire: [
      'Solution, miroirs de gauche à droite et de haut en bas : ligne 1 ╲ ; ligne 2 ╱ puis ╲ ; ligne 4 ╲ puis ╱ puis ╲.',
      'Le rayon fait une boucle vers la gauche avant de repartir vers la porte.'],
      coince: 'Le bouton « Résoudre » de ton panneau termine l’énigme.' } },

  { id: 'scorpion', butin: { or: 20, it: ['dard'] }, act: 1, type: 'fight', bg: [2, 0], k: 'Combat', t: 'Le reliquaire', p: [],
    foes: [
      { n: 'Scorpion de bronze', ic: 'scorpion', hp: 30, def: 9, dmg: 4, atk: 2 },
      { n: 'Nuée de scarabées', ic: 'scarabee', hp: 8, def: 7, dmg: 2, atk: 1 },
    ], win: 'Le scorpion s’effondre. Dans son ventre, un prêtre momifié vous regarde avec reproche. Il n’est vraiment pas d’ici.',
    notes: { min: '15 min', but: 'Le gros monstre de la session.', faire: [
      'Le grand reliquaire de bronze déplie ses pattes. Il n’y a pas de scorpions en Bretonnie : laisse-les s’en étonner.',
      'Le scorpion attaque deux fois par tour. Propose à un joueur de grimper dessus : jet libre d’Adresse à 9, et sa prochaine attaque touche.',
      'Le prêtre dans le ventre est un vrai détail du lore : ces machines servent aussi de sarcophages.'],
      coince: 'Trop dur ? Le scorpion ne vise plus les héros à terre, il s’enfonce et repart quand il ne lui reste que quelques points.' } },

  { id: 'coeur', fig: ['coeur', 0], act: 1, type: 'text', bg: [2, 0], k: 'Sous l’autel', t: 'Ce qui bat', p: [
    'Sur un coussin de velours, un cœur. Sans corps autour. Il bat une fois par minute.',
    'Posez la main sur votre poitrine, et attendez. C’est le même rythme.',
    'Une voix de femme, dans une langue inconnue. Pourtant, vous comprenez un mot. Un seul. « Garde. »',
    '« Merci pour la porte », dit quelqu’un dans l’escalier. Un homme maigre, tout en noir. « Je n’ai jamais été doué pour les miroirs. »'],
    notes: { min: '5 min', but: 'L’indice central. Ils savent que le cœur et eux sont liés, mais pas comment.', dire: 'L’homme en noir est sincèrement reconnaissant. C’est ça qui est agaçant.', faire: [
      'Après « le même rythme », tais-toi vraiment quelques secondes.',
      'Il attrape le cœur et s’enfuit. Ils ne peuvent pas l’en empêcher : un mur de sable tombe entre eux.'],
      coince: 'Dehors, un fouet claque. Une charrette démarre.' } },

  { id: 'poursuite', act: 1, type: 'chain', bg: [0, 2], k: 'La route du sud', t: 'Rattrapez cette charrette !', p: [
    'Une charrette noire file dans la nuit, tirée par deux chevaux sans peau. À l’arrière, ligoté, frère Anselm vous fait un petit signe.',
    'Derrière vous, le village se tait. Une à une, les saucisses cessent de bouger.'],
    opts: [
      { t: 'Trouver une monture', s: 'P', d: 8, ok: 'Trois vaches et une volonté de fer. Elles n’avaient jamais galopé. Elles adorent.', prix: 'Un âne pour trois. Il est d’accord, mais il tient à le faire remarquer.', ko: 'Le cheval vous regarde courir à côté de lui.', dmg: 1 },
      { t: 'Couper par les champs', s: 'A', d: 8, ok: 'Vous sautez une haie, un ruisseau, un paysan. La charrette est juste devant.', prix: 'La haie était plus haute que prévu. Le paysan aussi.', ko: 'Vous traversez un étang. Par le fond.', dmg: 2 },
      { t: 'Sauter sur la charrette', s: 'F', d: 9, ok: 'Vous y êtes ! Une bâche se déchire, et vous retombez avec une poignée de papiers. Le cœur et Anselm disparaissent dans la nuit.', prix: 'Vous vous accrochez, une minute. Puis la bâche cède. Il vous reste une poignée de papiers.', ko: 'Vous ratez la charrette, mais pas la sacoche de papiers qui en tombe.', dmg: 2 },
    ],
    notes: { min: '8 min', but: 'La poursuite finale. Rythme, mauvaise foi, vaches au galop.', faire: [
      'L’homme en noir s’échappe toujours. Mais ils récupèrent les papiers.',
      'Si Volkmar est leur alliée, elle arrive au premier jet. Le bonus est déjà compté.'],
      coince: 'Une roue saute, des papiers s’envolent, la charrette disparaît.' } },

  { id: 'fin2', act: 1, type: 'end', bg: [0, 2], k: 'Fin de la deuxième nuit', t: 'Décidément.', p: [
    'Au loin, Sire Enguerrand s’allonge dans l’herbe, sa tête sous le bras. « Ah », dit-il. Et il meurt, ravi.',
    'Dans vos mains, un contrat. Vous reconnaissez l’écriture. C’est la vôtre.',
    '« Nous, soussignés, avons ouvert le tombeau et remis le cœur à maître Krohl, contre trente couronnes et une tournée. »',
    'Un deuxième rayon s’éteint. Vous tombez, tous les trois. Il n’en reste qu’un.'], rays: 1,
    notes: { min: '5 min', but: 'Le retournement : ce sont eux, les voleurs. Et ils ne s’en souviennent pas.', faire: [
      'Lis le contrat avec leurs vrais noms de personnages.',
      'Quand le cœur s’éloigne, tout ce qui aurait dû mourir meurt. Eux aussi. Laisse-les le comprendre seuls.',
      'Demande à chacun sa nouvelle théorie, puis coupe, sans répondre.'] } },

  // ───────────── Troisième nuit : le désert, et la réponse
  { id: 'khemri', act: 2, type: 'text', bg: [1, 2], k: 'Beaucoup plus au sud', t: 'La troisième fois', rest: true, p: [
    'Il fait noir. Cette fois, c’est un sarcophage. Il est à votre taille. Votre visage est sculpté dessus.',
    'Vous poussez le couvercle. Un désert, au soleil couchant, et des centaines de pyramides. Khemri, la capitale des rois morts.',
    'Dix mille squelettes se tiennent au garde-à-vous. Ils tournent la tête, tous en même temps.',
    'Au premier rang, entre deux lanciers, une chèvre mâche un drapeau. Tout au bout, il y a un trône.'],
    notes: { min: '7 min', but: 'La grande image, et la dernière soirée. Ce soir, ils vont tout comprendre.', faire: [
      'Commence par leur faire raconter les deux premières soirées, et leurs théories.',
      'Nehekhara est le pays des Rois des Tombes : des rois momifiés, réveillés par une malédiction, et qui règnent toujours.',
      'C’est bien Volkmar. Ici, elle est capitaine.', 'Les Blessures sont soignées. Il reste un rayon : rappelle-le-leur.'],
      coince: 'S’ils veulent fuir, dix mille squelettes font un pas, un seul, à l’unisson.' } },

  { id: 'settra', fig: ['settra', 3], act: 2, type: 'approach', bg: [2, 1], k: 'Audience royale', t: 'Settra l’Impérissable', p: [
    'Le Roi des Rois se penche. Son masque d’or ne bouge pas quand il parle.',
    '« LA GARDE DE LA REINE. VOUS ÊTES EN RETARD. DE QUATRE MILLE ANS. »'],
    opts: [
      { t: 'Flatter le Roi des Rois', s: 'P', d: 9, fate: 1, ok: '« CONTINUEZ. » Il vous laisse énumérer onze de ses titres, et corrige le septième. Vous gagnez un point de Destin.', prix: '« VOUS AVEZ OUBLIÉ UN TITRE. » Il vous pardonne. Vous gagnez un point de Destin, et un garde note votre nom.', ko: 'Vous avez dit « servir ». Le silence dure très longtemps. Puis un sceptre vous frappe.', dmg: 3 },
      { t: 'Demander ce que vous êtes', s: 'S', d: 9, atout: 'rituel', ok: '« DES VOLEURS. PUIS DES MORTS. PUIS DES GARDES. EN UNE SEULE NUIT. C’EST PRESQUE IMPRESSIONNANT. »', prix: '« VOUS NE SAVEZ PAS ? » Un bruit d’os parcourt la foule. Dix mille squelettes ricanent.', ko: '« SETTRA N’EXPLIQUE PAS. SETTRA CONSTATE. » Le sol tremble.', dmg: 2 },
      { t: 'Le défier du regard', s: 'F', d: 11, atout: 'rituel', ok: 'Il soutient votre regard une minute entière. « CELUI-CI ME PLAÎT. »', prix: 'Vous tenez. Vos genoux, un peu moins.', ko: 'Vous vous réveillez trois mètres plus loin.', dmg: 3 },
    ],
    notes: { min: '12 min', but: 'La star de la soirée. Joue-le énorme, lent et vexé.', dire: 'Settra parle en majuscules. Il parle de lui à la troisième personne quand il est contrarié. Il ne sert personne : « Settra ne sert pas, Settra règne. »', faire: [
      'Demande aux joueurs de parler à la place de leur personnage, puis fais lancer.',
      'Settra est un vrai personnage majeur du lore, premier grand roi de Khemri.',
      'Quoi qu’il arrive, il finit par leur rendre leurs souvenirs. Sans douceur.'],
      coince: 'Il s’ennuie. « ASSEZ. SOUVENEZ-VOUS. »' } },

  { id: 'verite', act: 2, type: 'puzzle', kind: 'seq', bg: [2, 1], k: 'Énigme à trois', t: 'Pourquoi vous êtes revenus', p: ['Settra frappe le sol de son sceptre. Votre première mort vous revient, en morceaux. Remettez tout dans l’ordre.'],
    vis: [[2, 4], [0], [3, 1]], flou: true,
    cards: [
      { t: 'La coupe', d: 'Maître Krohl remplit une coupe en or, la coupe d’une reine, pour fêter ça. Lui ne boit pas.' },
      { t: 'La tournée', d: 'Un homme en noir paie à boire. Il cherche trois personnes que personne ne réclamera.' },
      { t: 'Le cœur', d: 'Vos mains dans un sarcophage ouvert. Vous en sortez un cœur, et vous le lui donnez.' },
      { t: 'Le noir', d: 'Poison. Quatre heures sonnent. On vous dépose sur les marches, comme des poubelles.' },
      { t: 'L’appel', d: 'Une voix de femme. « Ils ont bu à ma coupe. Ils sont à moi. Debout. »' },
    ], sol: [1, 2, 0, 3, 4],
    win: 'Il voulait trois voleurs jetables. Mais boire à cette coupe, c’est prêter serment à une reine. Et sa garde n’a pas le droit de mourir.',
    hints: ['Tout commence au Griffon Borgne.', 'On fête un travail une fois qu’il est fait.', 'On n’appelle que des gens déjà morts.'],
    notes: { min: '10 min', but: 'LA révélation. Laisse-les dire eux-mêmes ce qu’ils ont compris.', faire: [
      'Solution : tournée, cœur, coupe, noir, appel.',
      'Après la victoire, demande : « Alors, pourquoi êtes-vous revenus ? » et laisse-les raconter toute l’histoire.',
      'Les pièces qui s’emboîtent : le poison (Altdorf), le cœur qui empêche de mourir (Bretonnie), le contrat, le soleil à trois rayons.'],
      coince: 'Settra soupire, ce qui est rare chez un mort, et donne le premier.' } },

  { id: 'reine', fig: ['masque', 2], act: 2, type: 'text', bg: [2, 1], k: 'La chambre effacée', t: 'La Reine sans Nom', p: [
    'Elle est là, assise au bord d’un tombeau. Un masque d’or, et un trou à la place du cœur. « Ma garde. Vous m’avez volée, puis vous m’avez juré fidélité. Dans cet ordre. »',
    '« Trois rayons : trois fois, j’ai pu vous relever. Je n’ai plus la force d’une quatrième. Cette nuit, si vous mourez, vous mourrez. »',
    '« Il y a quatre mille ans, Nagash, le premier nécromancien, m’a pris mon nom. Krohl vient d’emporter mon cœur dans sa Pyramide noire. À l’aube, il le fera revenir. »',
    '« Mon nom est caché là-bas. Retrouvez-le, et je pourrai vous aider. Et si vous reprenez mon cœur, c’est vous qui choisirez ce qu’il devient. »'],
    notes: { min: '7 min', but: 'Tout est clair : la mission, l’enjeu, le choix à venir. Rends-la touchante.', dire: 'Elle est lasse et digne. Elle a de l’humour, un humour de quatre mille ans d’âge.', faire: [
      'Demande : « L’un de vous veut-il lui poser une question ? » Elle répond franchement, une fois à chacun.',
      'Nagash et sa Pyramide noire viennent du vrai lore. Krohl et la reine sont inventés pour cette histoire.'],
      coince: 'Deux objectifs : trouver son nom, reprendre son cœur. Et sauver Anselm, au passage.' } },

  { id: 'pyramide', act: 2, type: 'lieux', plan: 2, carte: 'plans', bg: [2, 2], k: 'Le tombeau de Nagash', t: 'La Pyramide noire', p: [
    'La porte s’ouvre parce que vous avez peur. Les couloirs descendent quand vous montez, et vos pas résonnent avant vous.',
    'Tout en haut, une voix très polie : « Ne vous pressez surtout pas pour moi ! » C’est Anselm.'],
    lieux: [
      { id: 'gorge', va: 'couloir', ic: 'goule', n: 'Le tunnel qui respire', d: 'Une voix, au bout, répète qu’un nom est gardé ici.', x: 30, y: 73 },
      { id: 'tribunal', va: 'pesee', ic: 'oeil', n: 'Le tribunal des morts', d: 'Une balance, haute comme une maison.', x: 65, y: 62 },
      { id: 'chantier', va: 'momies', ic: 'masque', n: 'Le chantier', d: 'On y travaille encore. Depuis quatre mille ans.', x: 46, y: 50 },
      { id: 'the', va: 'derniere', ic: 'fiole', n: 'Une odeur de menthe', d: 'Impossible. Et pourtant.', x: 76, y: 82 },
      { id: 'sommet', va: 'offre', si: 'jarres', ic: 'flamme', n: 'Le sommet', d: 'Krohl, le cœur, et Anselm.', non: 'Une porte sans poignée. Elle demande : « QUEL NOM ? » Vous n’en avez pas encore. Cherchez dans le tunnel.', fin: 1, x: 50, y: 22 },
      { id: 'dortoir', ic: 'homme', n: 'La salle des esclaves', d: 'Des milliers de noms, grattés à l’ongle.', x: 50, y: 82,
        p: ['Des rangées de lits de pierre. Sur les murs, des milliers de noms, grattés à l’ongle. Quelqu’un a ajouté, en dessous : « Ne nous oubliez pas. »'],
        q: ['C’est le dernier endroit calme avant la fin. Asseyez-vous. Si vous survivez, vous faites quoi, demain ?'],
        gens: [['Une voix dans le mur', '« Vous remontez ? Alors dites-lui qu’on n’a toujours pas été payés. »']],
        opts: [
          { t: 'Lire les noms à voix haute', auto: 1, fate: 1, ok: 'Cela prend du temps. Personne ne vous presse. À la fin, il fait un peu moins froid. Vous gagnez un point de Destin.', puis: { ok: 'Choisis un nom. Lis-le-nous.' } },
          { t: 'Appeler les esclaves à la révolte', s: 'P', d: 9, fx: ['boss', 0, -6], ok: 'Un coup, dans le mur. Puis mille. Tout en haut, quelqu’un crie : « QUI TAPE ?! » Krohl perd 6 Blessures.', prix: 'Ils cognent, sans rythme, mais avec cœur. Krohl perd 6 Blessures.', ko: 'Ils sont en grève. Même de révolte.', puis: { ok: 'Toute la pyramide est avec vous.', prix: 'C’est faux, mais c’est beau.', ko: 'On ne peut pas leur en vouloir.' } }] },
      { id: 'livres', cache: 1, ic: 'grimoire', n: 'La bibliothèque', d: 'Interdite. Le plan précise : « N’y allez pas. »', x: 24, y: 85,
        p: ['Des livres enchaînés, reliés dans une peau que vous préférez ne pas reconnaître. L’un d’eux tourne ses pages tout seul. Il cherche votre nom.'],
        q: ['Le savoir de Nagash est là. Il y a un prix. Qui s’approche ?'],
        gens: [['Le livre', '« Ooooh. Des lecteurs. Ça faisait longtemps. »']],
        opts: [
          { t: 'Lire le livre ouvert', s: 'S', d: 9, it: ['grimoire'], ok: 'Vous refermez le livre avant qu’il ne vous lise. Vous l’emportez, en grognant. C’est lui qui grogne.', prix: 'Vous l’emportez. Vous connaissez maintenant la date de mort de tous vos amis.', ko: 'Le livre vous lit, d’un trait, et vous trouve décevant.', dmg: 3, puis: { ok: 'Le savoir, c’est lourd. Et ça mord.', prix: 'Tu les regardes bizarrement. Ils l’ont remarqué.', ko: 'Une mauvaise critique, ça fait toujours mal.' } },
          { t: 'Brûler la bibliothèque', s: 'A', d: 8, fx: ['boss', 0, -6], ok: 'Les livres hurlent. En haut, Krohl aussi. Il perd 6 Blessures.', prix: 'Ça brûle très bien. Vous aussi, un peu. Krohl perd 6 Blessures.', ko: 'Le feu prend, mais pas au bon endroit.', dmg: 2, puis: { ok: 'Une vie de recherches. Il va être de très mauvaise humeur.', prix: 'Ça sent le cochon grillé. C’est toi.', ko: 'Quelqu’un a de l’eau ?' } }] },
    ],
    notes: { min: '10 min, plus les salles', but: 'Ils explorent la pyramide librement. Une seule salle est indispensable : le tunnel, qui mène au nom de la reine.', faire: [
      'Le sommet lance le final : garde environ une heure.', 'Le tribunal est le meilleur moment d’émotion, pousse-les à y passer.',
      'Le chantier et ses momies sont facultatifs. Le thé est la dernière boutique.', 'Parle plus bas que d’habitude. Ça marche toujours.'],
      coince: 'Anselm crie d’en haut : « Il a commencé à réciter ! Il récite très bien ! »' } },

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

  { id: 'jarres', butin: { or: 10, it: ['larme'] }, act: 2, retour: 'pyramide', type: 'puzzle', kind: 'seq', bg: [2, 2], k: 'Énigme', t: 'Les quatre gardiens', p: [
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

  { id: 'pesee', act: 2, retour: 'pyramide', type: 'approach', bg: [2, 2], k: 'Le tribunal des morts', t: 'La pesée', free: true, p: [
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

  { id: 'momies', butin: { or: 25, it: ['masque', 'plans'] }, act: 2, retour: 'pyramide', type: 'fight', bg: [2, 2], k: 'Combat', t: 'Les architectes emmurés', p: [],
    foes: [
      { n: 'Maître d’œuvre', ic: 'masque', v: 1, hp: 16, def: 8, dmg: 4, atk: 1 },
      { n: 'Contremaître', ic: 'masque', v: 1, hp: 14, def: 8, dmg: 3, atk: 1 },
    ], win: 'Les bandelettes retombent. Sous l’une d’elles, les plans de la pyramide. Avec des excuses en marge.',
    notes: { min: '12 min', but: 'Échauffement avant le final. Facultatif.', faire: [
      'Les momies sont lentes et désolées. Elles s’excusent en frappant.',
      'Si l’un des héros a obtenu un bel aveu à la pesée, une des momies peut s’incliner et le laisser passer.'],
      coince: 'S’il reste moins de 50 minutes, saute ce combat.' } },

  { id: 'derniere', act: 2, retour: 'pyramide', type: 'shop', fig: ['capuche', 1], bg: [2, 2], k: 'Boutique', t: 'La dernière échoppe', p: [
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

  { id: 'fin3', act: 2, type: 'end', bg: [1, 0], k: 'Fin', t: 'Même pas morts !', p: ['Vous avez survécu.', 'Pour l’instant.'], rays: 0,
    notes: { min: '', but: 'Applaudis-les. Puis laisse-les t’applaudir.', faire: ['Demande si quelqu’un veut une suite. Nagash connaît peut-être un nom.'] } },
]

// Phrase à dire pour passer d'une scène à la suivante
const VERS = {
  monde: 'Mais avant de parler des morts, parlons de vous.',
  heros: 'Voilà qui vous étiez hier soir. Maintenant… fermez les yeux.',
  morgue: 'Il recule contre le mur. Il tient quelque chose de brillant.',
  anselm: 'Quelque part au-dessus, une cloche se met à sonner. Anselm vous montre la porte de derrière.',
  auberge: 'Greta pose trois bières. À la première gorgée, quelque chose remonte.',
  souvenirs: 'Une cave, une coupe, et quelqu’un qui servait. Greta débarrasse. Vous suivez quelle piste ?',
  echoppe: 'Le tonneau se referme. Vous voilà un peu plus armés. Par où sortez-vous ?',
  kessel: 'La lumière bleue s’arrête. Puis elle se tourne vers vous.',
  squelettes: 'Dans le silence, un déclic. Le coffre du cabinet vous attend.',
  coffre: 'Le journal s’ouvre tout seul, à la dernière page écrite.',
  registre: '« Vous lisez le courrier des morts ? » Un homme se tient dans la porte, une lampe à la main.',
  peniche: 'Une lame du pont grince. Trente rames s’arrêtent en même temps.',
  equipage: 'Au bout du pont, quelqu’un applaudit, sans enthousiasme.',
  naufrage: 'Une main sur la pierre. Puis l’autre. Vous êtes à terre, et la péniche n’y est plus.',
  cercueils: 'Il fouille dans son manteau. Quelque chose brille.',
  miroir: 'Les porteurs posent leurs capuches. Il n’y a rien dessous. Enfin, si : des crânes.',
  porteurs: 'Le silence revient. Au pupitre, le prêtre tourne une page.',
  tournee: 'Les derniers clients sortent. Il reste une chaise vide à votre table. Plus maintenant.',
  payeur: 'Il finit son verre, repose sa chaise bien droite, et s’effrite.',
  incendie: 'Vous êtes dehors. Derrière vous, le toit s’ouvre en deux.',
  reveil: 'Deux cents têtes se relèvent. On attend visiblement quelque chose de vous.',
  chapelle: 'Anselm vous tire par la manche. « Il y a autre chose. Depuis trois semaines, ici, plus personne ne meurt. »',
  chevalier: 'Il vous tend la clé de la crypte. Du mauvais côté, puis du bon. Vous ressortez. Où allez-vous ?',
  yasmina: '« Et maintenant, les affaires. »',
  bazar: 'Vous sortez de la roulotte. Quand vous vous retournez, il n’y a plus que l’herbe, et trois verres.',
  cimetiere: 'Le silence revient. Enfin, presque : en voilà un qui ronfle. Et maintenant ?',
  dame: 'Vous êtes trempés, et personne ne vous croira. Où allez-vous ?',
  crypte: 'Au milieu de la salle, un grand reliquaire de bronze. Il vient de bouger une patte.',
  scorpion: 'Derrière lui, sur un coussin, quelque chose bat.',
  coeur: 'Un mur de sable tombe entre vous et lui. Quand il retombe, l’homme et le cœur ne sont plus là. Dehors, un fouet claque.',
  poursuite: 'La charrette n’est plus qu’un point noir. Autour de vous, tout devient très calme.',
  khemri: 'Le trône bouge. Non : c’est celui qui est assis dessus.',
  settra: '« ASSEZ. VOUS NE SAVEZ VRAIMENT RIEN. SOUVENEZ-VOUS. »',
  verite: 'Derrière le trône, un rideau de perles tinte. Quelqu’un vous attend.',
  reine: '« Je marcherai avec vous. Là-bas, je ne serai plus qu’une voix. » Devant vous, la Pyramide noire boit les étoiles.',
  couloir: 'De l’autre côté, quatre visages de pierre vous attendaient.',
  jarres: 'Néféret. Le nom résonne, et tout en haut, une porte s’entrouvre. Où allez-vous ?',
  pesee: 'Les plateaux s’immobilisent. Dans les murs, quelque chose applaudit. Et maintenant ?',
  momies: 'Ils se rangent contre le mur, et vous tiennent la porte. Où allez-vous ?',
  derniere: 'Vous vous retournez pour dire merci. Il ne reste qu’une théière, tiède.',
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
  equipage: [[2, 'Blub. (Il a l’air de donner un ordre.)'], [0, 'Trente ans que je rame. Je ne sais toujours pas où on va.'], [1, 'J’ai de l’eau dans les oreilles. Depuis mardi.'], [2, 'Pas de passagers sans billet !']],
  porteurs: [[2, 'Un peu de tenue. C’est un enterrement.'], [0, 'À gauche, toujours à gauche. J’ai le dos ruiné.'], [1, 'Moi, je remplace. D’habitude, je suis dans un mur.'], [2, 'La famille est priée de se recoucher !']],
  squelettes: [[2, 'Quatre mille ans de garde, et c’est tombé sur mon jour de repos.'], [0, 'On devait surveiller des vases. Des VASES.'], [1, 'Ce bouclier a quatre mille ans. Moi aussi. Un seul de nous deux se plaint.'], [2, 'Je le mettrai dans mon rapport !']],
  scorpion: [[1, 'Bzzz. (La nuée a l’air de rire.)'], [0, 'KLAK. (C’est du scorpion. Ce n’est pas un compliment.)'], [0, 'KLAK KLAK. (Il insiste.)']],
  cimetiere: [[0, 'Trois semaines que j’essaie de dormir. TROIS SEMAINES.'], [1, 'Et l’autre, à côté, qui ronfle alors qu’il ne respire pas.'], [2, 'Je les enterre le matin, ils ressortent le soir. J’en ai assez.'], [1, 'De mon vivant, j’étais plus calme. Demandez à mon mari. Là, à gauche.']],
  momies: [[0, 'Pardon. Vraiment. Ce n’est pas personnel.'], [1, 'Le chantier devait durer six mois. SIX MOIS.'], [0, 'Et on n’a jamais été payés.'], [1, 'Attention à la marche. On n’a pas eu le budget.']],
  boss: [[0, 'Vous êtes virés. Tous les trois.'], [1, 'Chef, on a droit à une pause ?'], [0, 'Savez-vous combien d’années d’études il faut pour faire ça ?'], [2, 'Moi, je remplace juste un collègue.'], [0, 'La tournée, je veux qu’on me la rembourse !']],
}

// Quand les joueurs vont là où rien n'est prévu : quelqu'un, ce qu'il veut, et le problème
const IMPRO = [
  { lieux: ['une boulangerie encore allumée', 'un tripot sous un pont', 'une tour de guet', 'la maison d’une voyante', 'un théâtre en répétition', 'un atelier d’horloger nain'],
    gens: ['Otto, boulanger insomniaque', 'Brunhilde, gardienne très susceptible', 'un étudiant en magie recalé', 'un halfling qui vend des tourtes suspectes', 'un nain qui note tout dans un carnet', 'une noble en fuite, mal déguisée'] },
  { lieux: ['une grange qui grince', 'un colombier', 'la cabane d’un braconnier', 'un vieux puits', 'une tente de ménestrel', 'un relais de poste'],
    gens: ['Jehan, paysan philosophe', 'Dame Hersende, chasseuse de dragons à la retraite', 'un écuyer qui a perdu son chevalier', 'un ménestrel sans public', 'une nonne qui joue aux dés', 'un braconnier décédé mardi, toujours au travail'] },
  { lieux: ['une salle inondée de sable', 'un couloir qui n’était pas là', 'une cuisine pour dix mille morts', 'un puits sans fond, mais pas sans voix', 'une salle de bains royale', 'un placard à balais maudit'],
    gens: ['un scribe momifié, débordé', 'un squelette en pause', 'un explorateur perdu depuis six ans', 'un chat momifié, très digne', 'une servante de la reine, translucide', 'un gardien qui a oublié le mot de passe'] },
]
const IMPRO_VEUT = ['veut qu’on goûte sa soupe', 'cherche son frère', 'veut vendre un secret', 'croit reconnaître l’un d’eux', 'a besoin d’un alibi', 'veut qu’on écoute son poème', 'a perdu une clé', 'propose un pari']
const IMPRO_MAIS = ['mais il ment, et il ment très mal.', 'mais quelqu’un écoute derrière la porte.', 'mais il y a un cadavre sous la table.', 'mais l’homme en noir est déjà passé.', 'mais il ne parle qu’en chuchotant.', 'mais il veut être payé d’avance.', 'mais il a très peur de l’un des héros.', 'mais il est persuadé de rêver.']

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
